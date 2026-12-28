const test = require('node:test');
const assert = require('node:assert/strict');
const c = require('./src/calc.js');

test('computeTotals rounds per line and tax once', () => {
  const r = c.computeTotals(
    [
      { description: 'Consulting', qty: 1.5, unitPrice: 333333 },
      { description: 'Hosting', qty: 1, unitPrice: 100000 },
    ],
    11
  );
  assert.equal(r.lines[0].amount, 500000); // 499999.5 -> 500000
  assert.equal(r.subtotal, 600000);
  assert.equal(r.tax, 66000);
  assert.equal(r.total, 666000);
});

test('computeTotals rejects bad input', () => {
  assert.throws(() => c.computeTotals([], 11), /at least one/);
  assert.throws(() => c.computeTotals([{ description: '', qty: 1, unitPrice: 1 }], 11), /description/);
  assert.throws(() => c.computeTotals([{ description: 'x', qty: 0, unitPrice: 1 }], 11), /quantity/);
  assert.throws(() => c.computeTotals([{ description: 'x', qty: 1, unitPrice: 1.5 }], 11), /whole rupiah/);
  assert.throws(() => c.computeTotals([{ description: 'x', qty: 1, unitPrice: 1 }], 101), /Tax/);
});

test('computeTotals applies line discount, then invoice discount, then tax', () => {
  const r = c.computeTotals(
    [
      { description: 'A', qty: 3, unitPrice: 33333, discountPct: 10 }, // 99999 * 0.9 = 89999.1 -> 89999
      { description: 'B', qty: 1, unitPrice: 10001, discountPct: 0 },
      { description: 'Free', qty: 1, unitPrice: 50000, discountPct: 100 },
    ],
    11,
    100000
  );
  assert.deepEqual(r.lines.map((l) => l.amount), [89999, 10001, 0]);
  assert.equal(r.subtotal, 100000);
  assert.equal(r.discount, 100000);
  assert.equal(r.tax, 0);
  assert.equal(r.total, 0);

  const s = c.computeTotals([{ description: 'X', qty: 1, unitPrice: 1000000, discountPct: 12.5 }], 11, 75000);
  assert.equal(s.lines[0].amount, 875000);
  assert.equal(s.tax, 88000); // 11% of 800000 taxable, not of 875000
  assert.equal(s.total, 888000);
});

test('computeTotals treats missing discounts as zero (old rows)', () => {
  const r = c.computeTotals([{ description: 'X', qty: 2, unitPrice: 500, discountPct: '' }], 10, '');
  assert.equal(r.lines[0].discountPct, 0);
  assert.equal(r.discount, 0);
  assert.equal(r.total, 1100);
});

test('computeTotals rejects bad discounts', () => {
  const line = (discountPct) => [{ description: 'x', qty: 1, unitPrice: 1000, discountPct }];
  assert.throws(() => c.computeTotals(line(-1), 11), /Line 1: discount/);
  assert.throws(() => c.computeTotals(line(101), 11), /Line 1: discount/);
  assert.throws(() => c.computeTotals(line(0), 11, 1001), /cannot exceed subtotal/);
  assert.throws(() => c.computeTotals(line(0), 11, 1.5), /whole rupiah/);
  assert.throws(() => c.computeTotals(line(0), 11, -1), /whole rupiah/);
});

test('nextInvoiceNumber resets yearly and ignores other years', () => {
  assert.equal(c.nextInvoiceNumber([], 2026), 'INV-2026-0001');
  assert.equal(c.nextInvoiceNumber(['INV-2026-0001', 'INV-2026-0009', 'INV-2025-0050'], 2026), 'INV-2026-0010');
  assert.equal(c.nextInvoiceNumber(['INV-2025-0050'], 2026), 'INV-2026-0001');
});

test('draftNumber keeps the number in its year, renumbers on a year change, blocks it once a PDF exists', () => {
  const nums = ['INV-2026-0012', 'INV-2027-0001'];
  assert.equal(c.draftNumber('', '2026-12-30', false, nums), 'INV-2026-0013');
  assert.equal(c.draftNumber('INV-2026-0012', '2026-12-31', true, nums), 'INV-2026-0012');
  assert.equal(c.draftNumber('INV-2026-0012', '2027-01-03', false, nums), 'INV-2027-0002');
  assert.throws(() => c.draftNumber('INV-2026-0012', '2027-01-03', true, nums), /Void it and duplicate/);
});

test('daysLate pluralises', () => {
  assert.equal(c.daysLate('2026-12-27', '2026-12-28'), '1 day');
  assert.equal(c.daysLate('2026-12-10', '2027-01-01'), '22 days');
});

test('effectiveStatus derives Overdue only from Sent', () => {
  assert.equal(c.effectiveStatus('Sent', '2026-11-01', '2026-11-30'), 'Overdue');
  assert.equal(c.effectiveStatus('Sent', '2026-11-30', '2026-11-30'), 'Sent');
  assert.equal(c.effectiveStatus('Draft', '2026-11-01', '2026-11-30'), 'Draft');
  assert.equal(c.effectiveStatus('Paid', '2026-11-01', '2026-11-30'), 'Paid');
});

test('dates and formatting', () => {
  assert.equal(c.addDays('2026-12-25', 14), '2027-01-08');
  assert.throws(() => c.validateDates('2026-12-10', '2026-12-01'), /before/);
  assert.equal(c.formatIDR(1234567), 'Rp 1.234.567');
  assert.equal(c.formatIDR(0), 'Rp 0');
  assert.equal(c.fillTemplate('Inv {{number}} {{x}}', { number: 'A' }), 'Inv A {{x}}');
});

const goodSettings = {
  companyName: ' Acme ', companyAddress: '', companyEmail: '', bankDetails: 'BCA 123',
  taxPct: '11', termDays: '14', emailSubject: 'Invoice {{number}}', emailBody: 'Hi {{customer}}, {{total}} due {{due}}. {{company}}',
  emailCc: 'a@x.co ,b@y.id', companyPhone: '', accentColor: '#5B47E0',
  reminderSubject: 'Reminder: {{number}}', reminderBody: '{{number}} is {{daysLate}} overdue.',
};

test('validateSettings trims and normalises', () => {
  const s = c.validateSettings(goodSettings);
  assert.equal(s.companyName, 'Acme');
  assert.equal(s.taxPct, 11);
  assert.equal(s.termDays, 14);
  assert.equal(s.emailCc, 'a@x.co, b@y.id');
  assert.equal(s.accentColor, '#5b47e0');
  assert.equal(c.validateSettings({ ...goodSettings, companyPhone: ' +62 (274) 555-0101 ' }).companyPhone, '+62 (274) 555-0101');
  assert.equal(c.validateSettings({ ...goodSettings, taxPct: '0', termDays: '0', emailCc: '' }).taxPct, 0);
});

test('validateSettings rejects bad values and unknown placeholders', () => {
  const bad = (patch, re) => assert.throws(() => c.validateSettings({ ...goodSettings, ...patch }), re);
  bad({ companyName: '  ' }, /Business name/);
  bad({ bankDetails: '' }, /Bank details/);
  bad({ taxPct: '' }, /Tax/);
  bad({ taxPct: '100.5' }, /Tax/);
  bad({ termDays: '1.5' }, /whole number/);
  bad({ termDays: '366' }, /whole number/);
  bad({ companyEmail: 'nope' }, /Business email/);
  bad({ emailCc: 'a@x.co, nope' }, /CC/);
  bad({ emailSubject: '' }, /subject is required/);
  bad({ emailBody: 'Total {{totl}}' }, /\{\{totl\}\} in email body/);
  bad({ emailSubject: 'Inv {{ number }}' }, /\{\{ number \}\} in email subject/);
  bad({ reminderBody: '' }, /Reminder message is required/);
  bad({ emailBody: 'Late {{daysLate}}' }, /\{\{daysLate\}\} in email body/);
  bad({ reminderSubject: 'Late {{late}}' }, /\{\{late\}\} in reminder subject/);
  bad({ companyPhone: '0812' }, /Phone/);
  bad({ companyPhone: 'call me 0812345' }, /Phone/);
  bad({ accentColor: 'red' }, /Accent colour/);
  bad({ accentColor: '#abc' }, /Accent colour/);
});

test('checkLogo accepts PNG/JPG up to 1 MB by their first bytes', () => {
  const png = [0x89, 0x50, 0x4e, 0x47, 0x0d];
  const jpgSigned = [-1, -40, -1, 0]; // Apps Script byte arrays are signed
  assert.doesNotThrow(() => c.checkLogo('image/png', png));
  assert.doesNotThrow(() => c.checkLogo('image/jpeg', jpgSigned));
  assert.throws(() => c.checkLogo('image/png', jpgSigned), /PNG or JPG/);
  assert.throws(() => c.checkLogo('image/gif', png), /PNG or JPG/);
  const big = Object.assign(new Array(1024 * 1024 + 1).fill(0), png);
  assert.throws(() => c.checkLogo('image/png', big), /1 MB/);
});

test('accentColors picks the more readable text colour and falls back to violet', () => {
  assert.deepEqual(c.accentColors('#5b47e0'), { accent: '#5b47e0', text: '#ffffff', ink: '#5b47e0', onDark: '#ffffff' });
  assert.equal(c.accentColors('#FFD60A').text, '#16161d'); // yellow -> dark text
  assert.equal(c.accentColors('#000000').text, '#ffffff');
  assert.equal(c.accentColors('#ffffff').text, '#16161d');
  assert.equal(c.accentColors('#d62828').text, '#ffffff'); // the reference's red
  assert.equal(c.accentColors('').accent, '#5b47e0'); // unset on older sheets
  assert.equal(c.accentColors('#FFD60A').ink, '#16161d'); // too pale for headings on white
  assert.equal(c.accentColors('#FFD60A').onDark, '#ffd60a'); // reads fine on the dark header
  assert.equal(c.accentColors('#d62828').ink, '#d62828');
  assert.equal(c.accentColors('nonsense').accent, '#5b47e0');
});
