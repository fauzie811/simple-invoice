// Server side: web app entry, sheet storage, invoice actions.
// Depends on calc.js (computeTotals, draftNumber, daysLate, effectiveStatus, addDays, validateDates, formatIDR, fillTemplate,
// validateSettings, checkLogo, accentColors) and PdfDoc.js (renderInvoicePdf_).

const SHEETS = {
  Settings: ['key', 'value'],
  Customers: ['id', 'name', 'email', 'address'],
  Invoices: [
    'number', 'customerId', 'customerName', 'customerEmail', 'customerAddress',
    'issueDate', 'dueDate', 'taxPct', 'subtotal', 'tax', 'total', 'status', 'notes',
    'sentAt', 'lastSentAt', 'paidDate', 'pdfFileId', 'createdAt', 'discount',
  ],
  InvoiceItems: ['invoiceNumber', 'description', 'qty', 'unitPrice', 'amount', 'discountPct'],
};
// Columns are positional: only ever append, never insert or reorder (docs/adr/0001).

// Columns kept as plain text so Sheets doesn't turn them into Date objects.
const TEXT_COLS = {
  Invoices: ['number', 'issueDate', 'dueDate', 'sentAt', 'lastSentAt', 'paidDate', 'createdAt'],
  InvoiceItems: ['invoiceNumber'],
  Customers: ['id'],
};

const DEFAULT_SETTINGS = [
  ['companyName', 'Your Company'],
  ['companyAddress', 'Street, City'],
  ['companyEmail', ''],
  ['bankDetails', 'Bank XYZ 1234567890 a.n. Your Company'],
  ['logoFileId', ''],
  ['taxPct', 11],
  ['termDays', 14],
  ['emailSubject', 'Invoice {{number}} from {{company}}'],
  ['emailBody', 'Hi {{customer}},\n\nPlease find attached invoice {{number}} for {{total}}, due {{due}}.\n\nThank you,\n{{company}}'],
  ['emailCc', ''],
  ['companyPhone', ''],
  ['accentColor', '#5b47e0'],
  ['reminderSubject', 'Reminder: invoice {{number}} is overdue'],
  ['reminderBody', 'Hi {{customer}},\n\nA reminder that invoice {{number}} for {{total}} was due {{due}} and is now {{daysLate}} overdue. The invoice is attached again.\n\nThank you,\n{{company}}'],
];

// ---------- web app ----------

function doGet() {
  setup();
  return HtmlService.createTemplateFromFile('Index')
    .evaluate()
    .setTitle('Invoices')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

/** Idempotent: creates missing sheets, headers and default settings. */
function setup() {
  const ss = SpreadsheetApp.getActive();
  Object.keys(SHEETS).forEach((name) => {
    const headers = SHEETS[name];
    const existing = ss.getSheetByName(name);
    if (existing) return labelNewColumns_(existing, headers);
    const sh = ss.insertSheet(name);
    sh.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold');
    sh.setFrozenRows(1);
    (TEXT_COLS[name] || []).forEach((col) => sh.getRange(1, headers.indexOf(col) + 1, sh.getMaxRows()).setNumberFormat('@'));
    if (name === 'Settings') sh.getRange(2, 1, DEFAULT_SETTINGS.length, 2).setValues(DEFAULT_SETTINGS);
  });
  const blank = ss.getSheetByName('Sheet1');
  if (blank && ss.getSheets().length > 1 && blank.getLastRow() === 0) ss.deleteSheet(blank);
}

/** Labels appended columns on an existing sheet; old rows stay blank (= zero). */
function labelNewColumns_(sh, headers) {
  const missingCols = headers.length - sh.getMaxColumns();
  if (missingCols > 0) sh.insertColumnsAfter(sh.getMaxColumns(), missingCols);
  const have = sh.getRange(1, 1, 1, headers.length).getValues()[0];
  headers.forEach((h, j) => {
    if (have[j] === '') sh.getRange(1, j + 1).setValue(h).setFontWeight('bold');
  });
}

// ---------- storage helpers ----------

function sheet_(name) {
  return SpreadsheetApp.getActive().getSheetByName(name);
}

// ponytail: full-sheet reads on every call; fine for a few thousand invoices, add caching/indexing beyond that.
function readAll_(name) {
  const headers = SHEETS[name];
  const sh = sheet_(name);
  const last = sh.getLastRow();
  if (last < 2) return [];
  const tz = Session.getScriptTimeZone();
  return sh.getRange(2, 1, last - 1, headers.length).getValues().map((row, i) => {
    const o = { _row: i + 2 };
    headers.forEach((h, j) => {
      const v = row[j];
      o[h] = v instanceof Date ? Utilities.formatDate(v, tz, 'yyyy-MM-dd') : v;
    });
    return o;
  });
}

function toRow_(name, obj) {
  return SHEETS[name].map((h) => (obj[h] === undefined || obj[h] === null ? '' : obj[h]));
}

function writeRow_(name, obj) {
  const sh = sheet_(name);
  const row = obj._row || nextRows_(sh, 1);
  sh.getRange(row, 1, 1, SHEETS[name].length).setValues([toRow_(name, obj)]);
  obj._row = row;
}

/** First free row with room for n rows; grows the sheet (new rows inherit column formats). */
function nextRows_(sh, n) {
  const start = sh.getLastRow() + 1;
  const missing = start + n - 1 - sh.getMaxRows();
  if (missing > 0) sh.insertRowsAfter(sh.getMaxRows(), missing);
  return start;
}

function withLock_(fn) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    return fn();
  } finally {
    lock.releaseLock();
  }
}

function today_() {
  return Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd');
}

function now_() {
  return Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm');
}

/** Settings rows over the defaults, so keys added after install (e.g. reminderBody) still have a value. */
function settings_() {
  const s = Object.fromEntries(DEFAULT_SETTINGS);
  readAll_('Settings').forEach((r) => (s[r.key] = r.value));
  return s;
}

function findInvoice_(number) {
  const inv = readAll_('Invoices').find((r) => String(r.number) === String(number));
  if (!inv) throw new Error('Invoice not found: ' + number);
  return inv;
}

function findCustomer_(id) {
  const c = readAll_('Customers').find((r) => String(r.id) === String(id));
  if (!c) throw new Error('Customer not found.');
  return c;
}

function itemsOf_(number) {
  return readAll_('InvoiceItems').filter((r) => String(r.invoiceNumber) === String(number));
}

/** Customer details are live while Draft, frozen once the invoice leaves Draft. */
function snapshotCustomer_(inv) {
  const c = findCustomer_(inv.customerId);
  inv.customerName = c.name;
  inv.customerEmail = c.email;
  inv.customerAddress = c.address;
}

function publicInvoice_(inv) {
  const out = Object.assign({}, inv);
  delete out._row;
  out.displayStatus = effectiveStatus(inv.status, inv.dueDate, today_());
  return out;
}

// ---------- API: called from the client via google.script.run ----------

function getBootstrap() {
  const s = settings_();
  return {
    today: today_(),
    taxPct: Number(s.taxPct) || 0,
    termDays: Number(s.termDays) || 0,
    companyName: String(s.companyName || ''),
    needsSetup: needsSetup_(s),
    spreadsheetUrl: SpreadsheetApp.getActive().getUrl(),
    customers: listCustomers(),
  };
}

/** True while Business Details still hold the install placeholders; Send is blocked until then. */
function needsSetup_(s) {
  const defaults = Object.fromEntries(DEFAULT_SETTINGS);
  return ['companyName', 'bankDetails'].some((k) => !String(s[k] || '').trim() || String(s[k]) === String(defaults[k]));
}

// ---------- settings ----------

function getSettings() {
  const s = settings_();
  const out = {};
  DEFAULT_SETTINGS.forEach(([k]) => (out[k] = String(s[k])));
  delete out.logoFileId;
  try {
    out.logo = logoDataUri_(s.logoFileId);
  } catch (e) {
    out.logo = ''; // logo file deleted or unreadable: show none
  }
  return out;
}

/**
 * p: the editable settings, plus logoAction 'keep' | 'remove' | 'replace' and, for replace, logo = { type, base64 }.
 * Everything is checked before anything is written. Returns a fresh bootstrap.
 */
function saveSettings(p) {
  const values = validateSettings(p);
  let blob = null;
  if (p.logoAction === 'replace') {
    const type = String(p.logo && p.logo.type);
    const bytes = Utilities.base64Decode(String((p.logo && p.logo.base64) || ''));
    checkLogo(type, bytes);
    blob = Utilities.newBlob(bytes, type, type === 'image/png' ? 'logo.png' : 'logo.jpg');
  }
  return withLock_(() => {
    const old = String(settings_().logoFileId || '');
    const folder = p.logoAction === 'keep' ? null : folder_(['Logo']);
    if (blob) values.logoFileId = folder.createFile(blob).getId();
    if (p.logoAction === 'remove') values.logoFileId = '';
    writeSettings_(values);
    if (folder && old) trashOwnLogo_(old, folder);
    return getBootstrap();
  });
}

/** Writes key/value rows as plain text, so values like an account number keep their leading zeros. */
function writeSettings_(values) {
  const sh = sheet_('Settings');
  const rows = readAll_('Settings');
  Object.keys(values).forEach((key) => {
    const r = rows.find((x) => x.key === key);
    const row = r ? r._row : nextRows_(sh, 1);
    sh.getRange(row, 1, 1, 2).setNumberFormat('@').setValues([[key, String(values[key])]]);
  });
}

/** Trashes a replaced logo only if this app uploaded it (it sits in Logo/), never a file the user pointed at by hand. */
function trashOwnLogo_(fileId, folder) {
  try {
    const file = DriveApp.getFileById(fileId);
    const parents = file.getParents();
    while (parents.hasNext()) if (parents.next().getId() === folder.getId()) return file.setTrashed(true);
  } catch (e) {
    // Already gone; nothing to clean up.
  }
}

// ---------- customers ----------

function listCustomers() {
  return readAll_('Customers').map(({ _row, ...c }) => c);
}

function saveCustomer(c) {
  const name = String(c.name || '').trim();
  const email = String(c.email || '').trim();
  if (!name) throw new Error('Customer name is required.');
  if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw new Error('Customer email looks invalid.');
  return withLock_(() => {
    const existing = c.id ? findCustomer_(c.id) : { id: Utilities.getUuid().slice(0, 8) };
    const row = Object.assign(existing, { name, email, address: String(c.address || '').trim() });
    writeRow_('Customers', row);
    delete row._row;
    return row;
  });
}

function listInvoices() {
  const today = today_();
  return readAll_('Invoices')
    .map((inv) => ({
      number: inv.number,
      customerName: inv.customerName,
      issueDate: inv.issueDate,
      dueDate: inv.dueDate,
      total: inv.total,
      paidDate: inv.paidDate,
      displayStatus: effectiveStatus(inv.status, inv.dueDate, today),
    }))
    .reverse();
}

function getInvoice(number) {
  const inv = findInvoice_(number);
  if (inv.status === 'Draft') snapshotCustomer_(inv);
  return {
    invoice: publicInvoice_(inv),
    items: itemsOf_(number).map(({ _row, invoiceNumber, ...it }) => it),
  };
}

/** Create (no number) or update a Draft. Totals are always recomputed here. Returns the number, which a year change may alter. */
function saveInvoice(p) {
  validateDates(p.issueDate, p.dueDate);
  const totals = computeTotals(p.items, p.taxPct, p.discount);
  return withLock_(() => {
    let inv;
    if (p.number) {
      inv = findInvoice_(p.number);
      if (inv.status !== 'Draft') throw new Error('Only Draft invoices can be edited.');
    } else {
      inv = { status: 'Draft', createdAt: now_() };
    }
    const oldNumber = inv.number || '';
    const numbers = readAll_('Invoices').map((r) => r.number);
    inv.number = draftNumber(oldNumber, p.issueDate, !!inv.pdfFileId, numbers);
    Object.assign(inv, {
      customerId: p.customerId,
      issueDate: p.issueDate,
      dueDate: p.dueDate,
      notes: String(p.notes || ''),
      taxPct: totals.taxPct,
      subtotal: totals.subtotal,
      discount: totals.discount,
      tax: totals.tax,
      total: totals.total,
    });
    snapshotCustomer_(inv);
    writeRow_('Invoices', inv);
    deleteItems_(oldNumber);
    replaceItems_(inv.number, totals.lines);
    return inv.number;
  });
}

function deleteItems_(number) {
  if (!number) return;
  const sh = sheet_('InvoiceItems');
  // Delete bottom-up so row indexes stay valid.
  itemsOf_(number).map((r) => r._row).sort((a, b) => b - a).forEach((row) => sh.deleteRow(row));
}

/** Writes a Draft's lines; any old lines were removed by deleteItems_ first. */
function replaceItems_(number, lines) {
  const sh = sheet_('InvoiceItems');
  const rows = lines.map((l) => toRow_('InvoiceItems', Object.assign({ invoiceNumber: number }, l)));
  sh.getRange(nextRows_(sh, rows.length), 1, rows.length, rows[0].length).setValues(rows);
}

function generatePdf(number) {
  return withLock_(() => {
    const inv = findInvoice_(number);
    if (inv.status === 'Draft') {
      snapshotCustomer_(inv);
      writeRow_('Invoices', inv);
    }
    return buildPdf_(inv).getUrl();
  });
}

/** Renders the PDF to Invoices/<year>/, trashing the previous copy. Caller writes nothing else. */
function buildPdf_(inv) {
  const blob = renderInvoicePdf_(inv);

  if (inv.pdfFileId) {
    try {
      DriveApp.getFileById(inv.pdfFileId).setTrashed(true);
    } catch (e) {
      // Old file already gone; nothing to clean up.
    }
  }
  const file = folder_(['Invoices', String(inv.issueDate).slice(0, 4)]).createFile(blob);
  inv.pdfFileId = file.getId();
  writeRow_('Invoices', inv);
  return file;
}

function logoDataUri_(fileId) {
  if (!fileId) return '';
  const blob = DriveApp.getFileById(String(fileId)).getBlob();
  return 'data:' + blob.getContentType() + ';base64,' + Utilities.base64Encode(blob.getBytes());
}

function folder_(path) {
  return path.reduce((parent, name) => {
    const it = parent.getFoldersByName(name);
    return it.hasNext() ? it.next() : parent.createFolder(name);
  }, DriveApp.getRootFolder());
}

function sendInvoice(number) {
  return withLock_(() => {
    const s = settings_();
    if (needsSetup_(s)) throw new Error('Add your business and bank details in Settings before sending invoices.');
    const inv = findInvoice_(number);
    if (inv.status !== 'Draft' && inv.status !== 'Sent') throw new Error(`Cannot send a ${inv.status} invoice.`);
    if (inv.status === 'Draft') snapshotCustomer_(inv);
    if (!inv.customerEmail) throw new Error('Customer has no email address.');

    const today = today_();
    const reminder = effectiveStatus(inv.status, inv.dueDate, today) === 'Overdue';
    const pdf = buildPdf_(inv);
    const vars = {
      number: inv.number,
      total: formatIDR(inv.total),
      due: inv.dueDate,
      customer: inv.customerName,
      company: s.companyName,
      daysLate: daysLate(inv.dueDate, today),
    };
    MailApp.sendEmail({
      to: inv.customerEmail,
      cc: s.emailCc || undefined,
      subject: fillTemplate(reminder ? s.reminderSubject : s.emailSubject, vars),
      body: fillTemplate(reminder ? s.reminderBody : s.emailBody, vars),
      name: s.companyName || undefined,
      attachments: [pdf.getBlob()],
    });

    const ts = now_();
    if (inv.status === 'Draft') {
      inv.status = 'Sent';
      inv.sentAt = ts;
    }
    inv.lastSentAt = ts;
    writeRow_('Invoices', inv);
    return publicInvoice_(inv);
  });
}

/**
 * Draft -> Sent without email, for invoices delivered another way (e.g. the PDF on WhatsApp).
 * lastSentAt stays blank: it records only emails.
 */
function markSent(number) {
  return withLock_(() => {
    const inv = findInvoice_(number);
    if (inv.status !== 'Draft') throw new Error(`Cannot mark a ${inv.status} invoice as sent.`);
    snapshotCustomer_(inv);
    inv.status = 'Sent';
    inv.sentAt = now_();
    writeRow_('Invoices', inv);
    return publicInvoice_(inv);
  });
}

/** Removes a Draft no PDF was ever made of; its number is freed. Anything with a PDF must be Voided instead. */
function deleteDraft(number) {
  withLock_(() => {
    const inv = findInvoice_(number);
    if (inv.status !== 'Draft') throw new Error('Only Draft invoices can be deleted.');
    if (inv.pdfFileId) throw new Error(`${number} has a PDF the client may have seen. Void it instead.`);
    deleteItems_(number);
    sheet_('Invoices').deleteRow(inv._row);
  });
}

function markPaid(number, paidDate) {
  paidDate = paidDate || today_();
  validateDates(paidDate, paidDate);
  return withLock_(() => {
    const inv = findInvoice_(number);
    if (inv.status !== 'Draft' && inv.status !== 'Sent') throw new Error(`Cannot mark a ${inv.status} invoice as paid.`);
    if (inv.status === 'Draft') snapshotCustomer_(inv);
    inv.status = 'Paid';
    inv.paidDate = paidDate;
    writeRow_('Invoices', inv);
    return publicInvoice_(inv);
  });
}

function markUnpaid(number) {
  return withLock_(() => {
    const inv = findInvoice_(number);
    if (inv.status !== 'Paid') throw new Error('Invoice is not paid.');
    inv.status = inv.sentAt ? 'Sent' : 'Draft';
    inv.paidDate = '';
    writeRow_('Invoices', inv);
    return publicInvoice_(inv);
  });
}

function voidInvoice(number) {
  return withLock_(() => {
    const inv = findInvoice_(number);
    if (inv.status === 'Void') return publicInvoice_(inv);
    if (inv.status === 'Paid') throw new Error('Mark the invoice unpaid before voiding it.');
    inv.status = 'Void';
    writeRow_('Invoices', inv);
    return publicInvoice_(inv);
  });
}
