// Invoice PDF, laid out as a temporary Google Doc and exported. Apps Script's HTML-to-PDF converter draws no
// background fills at all, so the coloured blocks need Docs (docs/adr/0002). Units are points: A4, zero page
// margins, every block is a borderless table whose first and last columns are 36pt page gutters, so bands can
// bleed to the edge while text stays inset.
// Fonts: Poppins for display text, Inter for the rest (Google Fonts, which Docs loads by name).
// Depends on Code.js (settings_, itemsOf_), calc.js (accentColors, formatIDR), png.js (shapePng, gzipToDeflate)
// and icons.js (ICON_PNG).

const PAGE_W = 595.28;
const PAGE_H = 841.89;
const GUTTER = 36;
const CONTENT = PAGE_W - 2 * GUTTER;
const C_INK = '#16161d';
const C_MUTED = '#5f5f6c';
const C_FAINT = '#9a9aa6';
const C_ZEBRA = '#f6f6f8';
const C_VOID = '#e8e8ee';
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October',
  'November', 'December'];
const FONT_DISPLAY = 'Poppins';
const FONT_TEXT = 'Inter';
const PX = 4 / 3; // InlineImage sizes are in pixels (96 dpi); layout is in points
const RIGHT = 'right'; // mapped to DocumentApp in put_, so loading this file needs no Docs access

function longDate_(s) {
  s = String(s || '');
  return s.length === 10 ? Number(s.slice(8)) + ' ' + MONTHS[Number(s.slice(5, 7)) - 1] + ' ' + s.slice(0, 4) : s;
}

const lines_ = (text) => String(text || '').split('\n').map((l) => l.trim()).filter(Boolean);

/** Renders the invoice as a PDF blob named <number>.pdf. The working Doc is trashed afterwards. */
function renderInvoicePdf_(inv) {
  const s = settings_();
  const c = accentColors(s.accentColor);
  const items = itemsOf_(inv.number);
  const doc = DocumentApp.create('Invoice render ' + inv.number + ' (temporary)');
  try {
    const body = doc.getBody();
    body.setPageWidth(PAGE_W).setPageHeight(PAGE_H).setMarginTop(0).setMarginBottom(28).setMarginLeft(0).setMarginRight(0);
    pdfHeader_(body, inv, s, c);
    gap_(body, 24);
    pdfParties_(body, inv, s, c);
    gap_(body, 22);
    pdfItems_(body, items, c);
    gap_(body, 12);
    pdfTotals_(body, inv, c);
    pdfClosing_(body, inv, c);
    doc.saveAndClose();
    return DriveApp.getFileById(doc.getId()).getAs('application/pdf').setName(inv.number + '.pdf');
  } finally {
    DriveApp.getFileById(doc.getId()).setTrashed(true);
  }
}

// ---------- blocks ----------

/**
 * Logo beside the dark INVOICE block, then the accent contact band as a second row of the same table (two tables
 * would always have a paragraph between them), with the dark block's corner cut on a diagonal through the band.
 */
function pdfHeader_(body, inv, s, c) {
  const darkW = 214;
  const wedgeW = 45;
  const bandH = 36; // the corner cut's height, which sets the band's height
  const t = grid_(body, 2, [CONTENT - darkW - wedgeW, wedgeW, darkW], true);
  const row = t.getRow(0);
  [2, 3, 4].forEach((k) => row.getCell(k).setBackgroundColor(C_INK));

  const brand = row.getCell(1).setVerticalAlignment(DocumentApp.VerticalAlignment.CENTER).setPaddingTop(24).setPaddingBottom(24);
  const logo = logoBlob_(s.logoFileId);
  if (logo) {
    const p = brand.getChild(0).asParagraph();
    const img = p.appendInlineImage(logo);
    const k = Math.min((150 * PX) / img.getWidth(), (52 * PX) / img.getHeight(), 1);
    img.setWidth(Math.round(img.getWidth() * k)).setHeight(Math.round(img.getHeight() * k));
  } else {
    put_(brand, [{ t: s.companyName, size: 16, bold: true, display: true }]);
  }

  const dark = row.getCell(3).setPaddingTop(20).setPaddingBottom(20).setPaddingLeft(6)
    .setVerticalAlignment(DocumentApp.VerticalAlignment.CENTER);
  put_(dark, [{ t: 'INVOICE', size: 26, bold: true, color: '#ffffff', line: 1, display: true }]);
  const meta = [['Invoice no.', inv.number, true], ['Issue date', longDate_(inv.issueDate)], ['Due date', longDate_(inv.dueDate)]];
  if (inv.status === 'Paid') meta.push(['PAID', longDate_(inv.paidDate), true, accentColors(s.accentColor).onDark]);
  if (inv.status === 'Void') meta.push(['VOID', '', true, '#ffffff']);
  const m = dark.appendTable(meta.map(() => ['', '']));
  m.setBorderWidth(0).setColumnWidth(0, 72).setColumnWidth(1, 120);
  meta.forEach(([k, v, strong, color], r) => {
    const keyCell = m.getCell(r, 0).setBackgroundColor(C_INK);
    const valCell = m.getCell(r, 1).setBackgroundColor(C_INK);
    [keyCell, valCell].forEach((cell) => cell.setPaddingTop(1).setPaddingBottom(1).setPaddingLeft(0).setPaddingRight(0));
    put_(keyCell, [{ t: k, size: 8.5, color: color || C_FAINT, bold: !!color }]);
    put_(valCell, [{ t: v, size: 8.5, color: color || '#ffffff', bold: !!strong }]);
  });
  tidyLast_(dark);
  dark.getChild(0).asParagraph().setSpacingAfter(8);

  // Band row: accent under the logo, dark under the dark block, whose bottom-left corner is cut on a diagonal
  // through the band. (Merging cells to widen the band deletes cells in Docs instead.) ponytail: the contact line
  // has the logo column (~270pt); phone + email + address together wrap to a second line, which outgrows the cut.
  const band = fillRow_(t.getRow(1), c.accent);
  band.getCell(3).setBackgroundColor(C_INK);
  band.getCell(4).setBackgroundColor(C_INK);
  const contact = [['phone', s.companyPhone], ['mail', s.companyEmail], ['pin', lines_(s.companyAddress).join(', ')]]
    .filter(([, v]) => String(v || '').trim());
  if (!contact.length) {
    band.getCell(2).setBackgroundColor(C_INK);
    return band.setMinimumHeight(5);
  }
  band.setMinimumHeight(bandH); // taller than the contact line, so the band is exactly bandH
  // The cut: dark right of the diagonal from the band's top-left to its bottom-right, floated over the green.
  // It overlaps 3pt up into the dark block and 3pt right into the dark column, where dark on dark is invisible.
  const B = 3;
  cut_(body, t, GUTTER + CONTENT - darkW - wedgeW, -(bandH + B), wedgeW + B, bandH + B,
    (u, v) => v < 0 || (u > v && v < 0.9), wedgeW, bandH, 0, B, C_INK); // overlap stops short of the band's bottom
  const cell = band.getCell(1).setPaddingTop(8).setPaddingBottom(8).setVerticalAlignment(DocumentApp.VerticalAlignment.CENTER);
  const p = setText_(cell.getChild(0).asParagraph(), '');
  p.setLineSpacing(1).setSpacingBefore(0).setSpacingAfter(0);
  const tone = c.text === '#ffffff' ? 'white' : 'ink';
  contact.forEach(([icon, value], i) => {
    p.appendInlineImage(Utilities.newBlob(Utilities.base64Decode(ICON_PNG[icon][tone]), 'image/png', icon + '.png'))
      .setWidth(Math.round(10 * PX)).setHeight(Math.round(10 * PX));
    p.appendText('  ' + value + (i < contact.length - 1 ? '        ' : ''));
  });
  p.editAsText().setFontFamily(FONT_TEXT).setFontSize(8.5).setForegroundColor(c.text);
  return band;
}

function pdfParties_(body, inv, s, c) {
  const open = inv.status !== 'Paid' && inv.status !== 'Void';
  const payW = 220;
  const t = grid_(body, 1, [CONTENT - payW, payW]);
  put_(t.getCell(0, 1).setPaddingRight(18), [
    label_('BILL TO', c),
    { t: inv.customerName, size: 14, bold: true, before: 3, display: true },
    ...lines_(inv.customerAddress).map((l) => ({ t: l, color: C_MUTED })),
    ...(inv.customerEmail ? [{ t: inv.customerEmail, color: C_MUTED }] : []),
  ]);
  if (open) {
    const note = 'Please include ' + inv.number + ' in the transfer note.';
    put_(t.getCell(0, 2), [
      label_('PAYMENT DETAILS', c),
      ...lines_(s.bankDetails).map((l, i) => ({ t: l, before: i ? 0 : 3 })),
      { t: note, color: C_MUTED, size: 9, before: 5, strong: inv.number },
    ]);
  }
}

function pdfItems_(body, items, c) {
  const disc = items.some((it) => Number(it.discountPct) > 0);
  const cols = [
    { h: 'NO.', w: 30, v: (it, i) => (i < 9 ? '0' : '') + (i + 1), color: C_MUTED },
    { h: 'DESCRIPTION', w: 0, v: (it) => String(it.description) },
    { h: 'QTY', w: 38, v: (it) => String(it.qty), right: true },
    { h: 'UNIT PRICE', w: 88, v: (it) => formatIDR(it.unitPrice), right: true },
    ...(disc ? [{ h: 'DISC', w: 46, v: (it) => (Number(it.discountPct) ? Number(it.discountPct) + '%' : '—'), right: true }] : []),
    { h: 'AMOUNT', w: 92, v: (it) => formatIDR(it.amount), right: true },
  ];
  cols[1].w = CONTENT - cols.reduce((sum, col) => sum + col.w, 0);
  const t = grid_(body, items.length + 1, cols.map((col) => col.w));
  cols.forEach((col, k) => {
    const cell = pad_(t.getCell(0, k + 1).setBackgroundColor(c.accent), 7);
    put_(cell, [{ t: col.h, size: 7.5, bold: true, color: c.text, align: col.right ? RIGHT : null }]);
  });
  items.forEach((it, i) => cols.forEach((col, k) => {
    const cell = pad_(t.getCell(i + 1, k + 1), 8);
    if (i % 2) cell.setBackgroundColor(C_ZEBRA);
    put_(cell, [{ t: col.v(it, i), size: 9.5, color: col.color, align: col.right ? RIGHT : null }]);
  }));
}

function pdfTotals_(body, inv, c) {
  const discount = Number(inv.discount) || 0;
  const rows = [['Subtotal', formatIDR(inv.subtotal)]];
  if (discount > 0) rows.push(['Discount', '−' + formatIDR(discount)], ['Taxable amount', formatIDR(inv.subtotal - discount)]);
  rows.push(['Tax (' + inv.taxPct + '%)', formatIDR(inv.tax)]);
  const isVoid = inv.status === 'Void';
  const barLabel = isVoid ? 'Void, not payable' : inv.status === 'Paid' ? 'Amount paid' : 'Amount due';
  const wedgeW = 18;
  const barH = 42;
  const t = grid_(body, rows.length + 1, [CONTENT - 270 - wedgeW, wedgeW, 150, 120]);
  rows.forEach(([k, v], r) => {
    put_(pad_(t.getCell(r, 3), 4), [{ t: k, size: 9.5 }]);
    put_(pad_(t.getCell(r, 4), 4), [{ t: v, size: 9.5, align: RIGHT }]);
  });
  const bar = t.getRow(rows.length);
  const fill = isVoid ? C_VOID : c.accent;
  const ink = isVoid ? C_MUTED : c.text;
  // The bar's bottom-left corner cut on a diagonal: white left of the diagonal from the bar's top-left to its
  // bottom-right, floated over the filled bar. It overlaps 3pt left and 3pt down onto the white page.
  bar.setMinimumHeight(barH); // taller than the bar's text, so the bar is exactly barH
  const B = 3;
  cut_(body, t, GUTTER + CONTENT - 270 - wedgeW - B, -barH, wedgeW + B, barH + B,
    (u, v) => u < 0 || v > 1 || u < v, wedgeW, barH, B, 0, '#ffffff');
  [2, 3, 4].forEach((k) => bar.getCell(k).setBackgroundColor(fill).setVerticalAlignment(DocumentApp.VerticalAlignment.CENTER));
  put_(pad_(bar.getCell(3), 8), [{ t: barLabel, size: 11.5, bold: true, color: ink, display: true }]);
  put_(pad_(bar.getCell(4), 8), [{ t: formatIDR(inv.total), size: 11.5, bold: true, color: ink, align: RIGHT, display: true }]);
}

function pdfClosing_(body, inv, c) {
  const para = (text, style) => {
    const p = body.appendParagraph(text).setIndentStart(GUTTER).setIndentFirstLine(GUTTER).setIndentEnd(GUTTER);
    p.setSpacingBefore(style.before || 0).setSpacingAfter(0).setLineSpacing(1.15);
    p.editAsText().setFontFamily(style.display ? FONT_DISPLAY : FONT_TEXT).setFontSize(style.size || 10).setBold(!!style.bold)
      .setForegroundColor(style.color || C_INK);
  };
  const notes = lines_(inv.notes);
  if (notes.length) {
    para('NOTES', { size: 7.5, bold: true, color: c.ink, before: 26 });
    notes.forEach((l, i) => para(l, { before: i ? 0 : 3 }));
  }
  para('Thank you for your business.', { size: 12, bold: true, color: c.ink, before: notes.length ? 20 : 26, display: true });
}

// ---------- layout helpers ----------

/**
 * A borderless table of nRows with gutter columns either side of `widths`; every cell starts empty and tight.
 * atTop puts it right after the empty paragraph a new Doc starts with, shrunk to ~1pt: Docs won't start a document
 * with a table and puts a full-height empty line above one at index 0.
 */
function grid_(body, nRows, widths, atTop) {
  const all = [GUTTER].concat(widths, [GUTTER]);
  const cells = Array.from({ length: nRows }, () => all.map(() => ''));
  if (atTop) tiny_(body.getChild(0).asParagraph());
  const t = atTop ? body.insertTable(1, cells) : body.appendTable(cells);
  t.setBorderWidth(0);
  all.forEach((w, i) => t.setColumnWidth(i, w));
  for (let r = 0; r < nRows; r++) {
    for (let k = 0; k < all.length; k++) tiny_(pad_(t.getCell(r, k), 0).getChild(0).asParagraph());
  }
  return t;
}

function pad_(cell, v) {
  return cell.setPaddingTop(v).setPaddingBottom(v).setPaddingLeft(v === 0 ? 0 : 6).setPaddingRight(v === 0 ? 0 : 6);
}

function fillRow_(row, color) {
  for (let k = 0; k < row.getNumCells(); k++) row.getCell(k).setBackgroundColor(color);
  return row;
}

/** Paragraph.setText refuses '' ("Cannot insert an empty text element"), so empty means deleting what is there. */
function setText_(p, text) {
  if (text) return p.setText(text);
  const len = p.getText().length;
  if (len) p.editAsText().deleteText(0, len - 1);
  return p;
}

/**
 * An empty paragraph shrunk to ~1pt so it adds no height. It gets a zero-width space so the 1pt size applies to
 * real text: Docs sizes an empty line by its own default style otherwise.
 */
function tiny_(p) {
  if (!p.getText()) p.setText('\u200b');
  p.editAsText().setFontSize(1);
  p.setSpacingBefore(0).setSpacingAfter(0).setLineSpacing(1);
  return p;
}

const blank_ = (p) => !p.getText().replace(/\u200b/g, '').trim();

/** Vertical space before the next block; reuses the empty paragraph Docs keeps after a table. */
function gap_(body, pt) {
  const last = body.getChild(body.getNumChildren() - 1);
  const p = last.getType() === DocumentApp.ElementType.PARAGRAPH && blank_(last.asParagraph())
    ? last.asParagraph() : body.appendParagraph('');
  tiny_(p).setSpacingBefore(pt);
}

/** Shrinks the empty paragraph Docs leaves after a nested table. */
function tidyLast_(cell) {
  const last = cell.getChild(cell.getNumChildren() - 1);
  if (last.getType() === DocumentApp.ElementType.PARAGRAPH && blank_(last.asParagraph())) tiny_(last.asParagraph());
}

const label_ = (t, c) => ({ t, size: 7.5, bold: true, color: c.ink });

/**
 * Writes lines into a cell, one paragraph each. A line: { t, size, bold, color, align, before, line, strong, display },
 * where `strong` is a substring of t to bold and `display` sets the display font.
 */
function put_(cell, lines) {
  lines.forEach((l, i) => {
    const p = i === 0 ? cell.getChild(0).asParagraph() : cell.appendParagraph('');
    setText_(p, String(l.t == null ? '' : l.t));
    p.setSpacingBefore(l.before || 0).setSpacingAfter(0).setLineSpacing(l.line || 1.15);
    p.setAttributes({ [DocumentApp.Attribute.FONT_SIZE]: l.size || 10 });
    if (l.align === RIGHT) p.setAlignment(DocumentApp.HorizontalAlignment.RIGHT);
    if (!p.getText()) return;
    const tx = p.editAsText();
    tx.setFontFamily(l.display ? FONT_DISPLAY : FONT_TEXT).setFontSize(l.size || 10).setBold(!!l.bold).setForegroundColor(l.color || C_INK);
    if (l.strong) {
      const at = p.getText().indexOf(l.strong);
      if (at >= 0) tx.setBold(at, at + l.strong.length - 1, true);
    }
  });
  return cell;
}

/**
 * A corner cut floated over the page: a transparent PNG, wPt x hPt at (leftPt, topPt) from the zero-spacing
 * paragraph right after `table` (so topPt < 0 reaches up into the table's last row), fg where inside(u, v).
 * u and v run 0..1 across the cut itself, a cutW x cutH box offset (padL, padT) into the image; the rest of the
 * image is the overlap that hides placement error. Inline images in cells can't do this: Docs leaves ~1pt above
 * and ~1.5pt below them in the cell's colour. Sizes are multiples of 3pt so the image is whole pixels.
 * ANCHOR_DROP: Docs draws a positioned image ~2pt lower than its offset from the paragraph says (measured on an
 * exported PDF); the overlaps absorb the rest.
 */
const ANCHOR_DROP = 2;

function cut_(body, table, leftPt, topPt, wPt, hPt, inside, cutW, cutH, padL, padT, fg) {
  const signed = (v) => (v > 127 ? v - 256 : v);
  const deflate = (raw) => gzipToDeflate(Utilities.gzip(Utilities.newBlob(raw.map(signed))).getBytes());
  const shape = (x, y) => inside((x * wPt - padL) / cutW, (y * hPt - padT) / cutH);
  const png = shapePng(Math.round(wPt * 3), Math.round(hPt * 3), shape, fg, null, deflate);
  const at = body.getChildIndex(table) + 1;
  const next = at < body.getNumChildren() ? body.getChild(at) : null;
  const anchor = next && next.getType() === DocumentApp.ElementType.PARAGRAPH ? next.asParagraph() : body.insertParagraph(at, '');
  tiny_(anchor);
  anchor.addPositionedImage(Utilities.newBlob(png.map(signed), 'image/png', 'cut.png'))
    .setLayout(DocumentApp.PositionedLayout.ABOVE_TEXT)
    .setLeftOffset(leftPt).setTopOffset(topPt - ANCHOR_DROP)
    .setWidth(Math.round(wPt * PX)).setHeight(Math.round(hPt * PX));
  body.insertParagraph(at + 1, ''); // gap_ reuses the last blank paragraph; keep it off the anchor
  tiny_(body.getChild(at + 1).asParagraph());
}

function logoBlob_(fileId) {
  if (!fileId) return null;
  try {
    return DriveApp.getFileById(String(fileId)).getBlob();
  } catch (e) {
    return null; // logo deleted or unreadable: fall back to the business name
  }
}
