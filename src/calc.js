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

/** Overdue is derived, never stored. Dates are yyyy-MM-dd strings. */
function effectiveStatus(status, dueDate, today) {
  return status === 'Sent' && dueDate && dueDate < today ? 'Overdue' : status;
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

if (typeof module !== 'undefined') {
  module.exports = { computeTotals, nextInvoiceNumber, effectiveStatus, addDays, validateDates, formatIDR, fillTemplate };
}
