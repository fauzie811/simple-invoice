// Pure invoice logic. Runs in Apps Script (globals) and Node (module.exports) for tests.

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function assert_(cond, msg) {
  if (!cond) throw new Error(msg);
}

/**
 * Validates lines, discounts and tax; returns server-authoritative totals (whole rupiah).
 * Line Discount (%) -> Subtotal -> Invoice Discount (Rp) -> tax on the Taxable Amount. Blank discounts = 0.
 */
function computeTotals(items, taxPct, discount) {
  assert_(Array.isArray(items) && items.length > 0, 'Invoice needs at least one line item.');
  taxPct = Number(taxPct);
  assert_(Number.isFinite(taxPct) && taxPct >= 0 && taxPct <= 100, 'Tax % must be between 0 and 100.');
  const lines = items.map((it, i) => {
    const description = String(it.description || '').trim();
    const qty = Number(it.qty);
    const unitPrice = Number(it.unitPrice);
    const discountPct = Number(it.discountPct || 0);
    assert_(description, `Line ${i + 1}: description is required.`);
    assert_(Number.isFinite(qty) && qty > 0, `Line ${i + 1}: quantity must be greater than 0.`);
    assert_(Number.isInteger(unitPrice) && unitPrice >= 0, `Line ${i + 1}: unit price must be a whole rupiah amount.`);
    assert_(Number.isFinite(discountPct) && discountPct >= 0 && discountPct <= 100, `Line ${i + 1}: discount must be between 0 and 100%.`);
    // Net amount, rounded once. (100 - pct) / 100 keeps whole-percent cases exact in floating point.
    return { description, qty, unitPrice, discountPct, amount: Math.round((qty * unitPrice * (100 - discountPct)) / 100) };
  });
  const subtotal = lines.reduce((s, l) => s + l.amount, 0);
  discount = Number(discount || 0);
  assert_(Number.isInteger(discount) && discount >= 0, 'Invoice discount must be a whole rupiah amount.');
  assert_(discount <= subtotal, 'Invoice discount cannot exceed subtotal.');
  const taxable = subtotal - discount;
  const tax = Math.round((taxable * taxPct) / 100);
  return { lines, taxPct, subtotal, discount, tax, total: taxable + tax };
}

/** Next number for the year, e.g. INV-2026-0001. Yearly reset. */
function nextInvoiceNumber(existingNumbers, year) {
  const prefix = `INV-${year}-`;
  const max = existingNumbers
    .filter((n) => String(n).startsWith(prefix))
    .reduce((m, n) => Math.max(m, parseInt(String(n).slice(prefix.length), 10) || 0), 0);
  return prefix + String(max + 1).padStart(4, '0');
}

/**
 * The Invoice Number a Draft should have for its issue date (CONTEXT.md: Invoice Number).
 * Keeps the current number while the year matches; otherwise the next number of the new year,
 * unless a PDF was ever made, since the client may have seen the old number.
 */
function draftNumber(current, issueDate, hadPdf, existingNumbers) {
  const year = String(issueDate).slice(0, 4);
  if (current && String(current).startsWith(`INV-${year}-`)) return current;
  assert_(!current || !hadPdf,
    `${current} already has a PDF the client may have seen, so its year can't change. Void it and duplicate it instead.`);
  return nextInvoiceNumber(existingNumbers, year);
}

/** Overdue is derived, never stored. Dates are yyyy-MM-dd strings. */
function effectiveStatus(status, dueDate, today) {
  return status === 'Sent' && dueDate && dueDate < today ? 'Overdue' : status;
}

/** "1 day" / "12 days" between two yyyy-MM-dd dates, for the {{daysLate}} placeholder. */
function daysLate(dueDate, today) {
  const n = Math.round((Date.parse(today) - Date.parse(dueDate)) / 864e5);
  return `${n} day${n === 1 ? '' : 's'}`;
}

function addDays(dateStr, days) {
  assert_(DATE_RE.test(dateStr), 'Date must be yyyy-MM-dd.');
  const d = new Date(dateStr + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + Number(days));
  return d.toISOString().slice(0, 10);
}

function validateDates(issueDate, dueDate) {
  assert_(DATE_RE.test(issueDate), 'Issue date must be yyyy-MM-dd.');
  assert_(DATE_RE.test(dueDate), 'Due date must be yyyy-MM-dd.');
  assert_(dueDate >= issueDate, 'Due date cannot be before issue date.');
}

function formatIDR(n) {
  const s = String(Math.round(Number(n) || 0));
  const neg = s.startsWith('-');
  return 'Rp ' + (neg ? '-' : '') + s.replace('-', '').replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

function fillTemplate(tpl, vars) {
  return String(tpl || '').replace(/\{\{(\w+)\}\}/g, (m, k) => (k in vars ? vars[k] : m));
}

// ---------- settings ----------

const PLACEHOLDERS = ['number', 'total', 'due', 'customer', 'company'];
const REMINDER_PLACEHOLDERS = PLACEHOLDERS.concat('daysLate');
const EMAIL_RE = /^[^\s@,]+@[^\s@,]+\.[^\s@,]+$/;
const PHONE_RE = /^[0-9+\-() ]{6,20}$/;
const HEX_RE = /^#[0-9a-f]{6}$/i;
const DEFAULT_ACCENT = '#5b47e0';

/** Names inside {{...}} that fillTemplate would leave unfilled (and so send to the client literally). */
function unknownPlaceholders(tpl, allowed = PLACEHOLDERS) {
  return [...String(tpl || '').matchAll(/\{\{([^}]*)\}\}/g)].map((m) => m[1]).filter((k) => !allowed.includes(k));
}

/** Validates the editable Settings (logo aside); returns cleaned values or throws on the first problem. */
function validateSettings(p) {
  const text = (k) => String(p[k] == null ? '' : p[k]).trim();
  const s = {
    companyName: text('companyName'),
    companyAddress: text('companyAddress'),
    companyEmail: text('companyEmail'),
    companyPhone: text('companyPhone'),
    bankDetails: text('bankDetails'),
    taxPct: Number(text('taxPct')),
    termDays: Number(text('termDays')),
    emailSubject: text('emailSubject'),
    emailBody: text('emailBody'),
    reminderSubject: text('reminderSubject'),
    reminderBody: text('reminderBody'),
    emailCc: text('emailCc').split(',').map((x) => x.trim()).filter(Boolean).join(', '),
    accentColor: text('accentColor').toLowerCase(),
  };
  assert_(s.companyName, 'Business name is required.');
  assert_(s.bankDetails, 'Bank details are required.');
  assert_(text('taxPct') !== '' && s.taxPct >= 0 && s.taxPct <= 100, 'Tax % must be between 0 and 100.');
  assert_(text('termDays') !== '' && Number.isInteger(s.termDays) && s.termDays >= 0 && s.termDays <= 365,
    'Payment terms must be a whole number of days from 0 to 365.');
  assert_(!s.companyEmail || EMAIL_RE.test(s.companyEmail), 'Business email is not a valid address.');
  assert_(!s.companyPhone || PHONE_RE.test(s.companyPhone), 'Phone may only use digits, spaces, + - and brackets (6 to 20 characters).');
  assert_(HEX_RE.test(s.accentColor), 'Accent colour must be a hex colour like #5b47e0.');
  assert_(!s.emailCc || s.emailCc.split(', ').every((x) => EMAIL_RE.test(x)), 'CC must be valid email addresses, separated by commas.');
  assert_(s.emailSubject, 'Email subject is required.');
  assert_(s.emailBody, 'Email body is required.');
  assert_(s.reminderSubject, 'Reminder subject is required.');
  assert_(s.reminderBody, 'Reminder message is required.');
  [
    ['emailSubject', 'email subject', PLACEHOLDERS],
    ['emailBody', 'email body', PLACEHOLDERS],
    ['reminderSubject', 'reminder subject', REMINDER_PLACEHOLDERS],
    ['reminderBody', 'reminder message', REMINDER_PLACEHOLDERS],
  ].forEach(([k, name, allowed]) => {
    const bad = unknownPlaceholders(s[k], allowed);
    assert_(!bad.length, `Unknown placeholder {{${bad[0]}}} in ${name}.`);
  });
  return s;
}

const INK = '#16161d';

/** WCAG relative luminance of #rrggbb. */
function luminance_(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast_(a, b) {
  const [x, y] = [luminance_(a), luminance_(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
}

/**
 * Colours for the invoice PDF from the Accent Colour setting. A missing or malformed value (older sheets)
 * falls back to violet.
 *   accent: fill for bands, table header and total bar
 *   text:   text on that fill: white or ink, whichever contrasts more
 *   ink:    accent-coloured text on white (headings), or ink when the accent is too pale to read (< 4.5:1, small text)
 *   onDark: accent-coloured text on the dark header, or white when the accent is too dark to read
 */
function accentColors(hex) {
  const accent = HEX_RE.test(String(hex || '')) ? String(hex).toLowerCase() : DEFAULT_ACCENT;
  return {
    accent,
    text: contrast_(accent, '#ffffff') >= contrast_(accent, INK) ? '#ffffff' : INK,
    ink: contrast_(accent, '#ffffff') >= 4.5 ? accent : INK,
    onDark: contrast_(accent, INK) >= 4.5 ? accent : '#ffffff',
  };
}

/** Accepts a PNG or JPG of at most 1 MB, judged by its first bytes rather than its claimed type. */
function checkLogo(type, bytes) {
  const magic = type === 'image/png' ? [0x89, 0x50, 0x4e, 0x47] : type === 'image/jpeg' ? [0xff, 0xd8, 0xff] : null;
  assert_(magic && magic.every((b, i) => (bytes[i] & 0xff) === b), 'Logo must be a PNG or JPG image.');
  assert_(bytes.length <= 1024 * 1024, 'Logo must be 1 MB or smaller.');
}

if (typeof module !== 'undefined') {
  module.exports = { computeTotals, nextInvoiceNumber, draftNumber, daysLate, effectiveStatus, addDays, validateDates, formatIDR, fillTemplate,
    unknownPlaceholders, validateSettings, checkLogo, accentColors };
}
