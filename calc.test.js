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

test('nextInvoiceNumber resets yearly and ignores other years', () => {
  assert.equal(c.nextInvoiceNumber([], 2026), 'INV-2026-0001');
  assert.equal(c.nextInvoiceNumber(['INV-2026-0001', 'INV-2026-0009', 'INV-2025-0050'], 2026), 'INV-2026-0010');
  assert.equal(c.nextInvoiceNumber(['INV-2025-0050'], 2026), 'INV-2026-0001');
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
