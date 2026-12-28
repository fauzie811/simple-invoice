# The invoice PDF is built as a Google Doc, not rendered from HTML

The modern invoice style needs filled blocks: a dark header, an Accent Colour band, table header and total bar. Apps Script's HTML-to-PDF converter (`HtmlOutput.getAs('application/pdf')`) draws no background fills at all. A diagnostic PDF tried fifteen techniques (CSS on div, td, table and span, classes, inline styles, `bgcolor`) and none filled; only borders, images and text colour came through. Importing the same HTML into Google Docs filled correctly but broke the layout (blank first page, oversized logo, default table borders, equal column widths). So `PdfDoc.js` builds an A4 Doc directly with DocumentApp (borderless tables, cell fills, fixed column widths), exports it as PDF, and trashes the Doc.

**Consequences:**
- PDF layout is code, not a template. There is no HTML preview, so a change is only verified by generating a real PDF on the dev deployment.
- Rendering needs Docs and Drive access, and is slower than the converter (a temporary Doc per PDF).
- Docs only takes PNG/JPEG/GIF images, so icons and the diagonal corner cuts are PNGs: icons are pre-rendered in `icons.js`, and cuts are drawn at run time by `png.js`.
- An inline image in a table cell gets ~1pt above and ~1.5pt below it in the cell's colour, so a shape that must meet a cell edge exactly is a positioned image floated over the page, anchored to the paragraph after its table, and overlapping into areas that are already its colour.
- Docs won't start a document with a table, so the first paragraph stays and is shrunk to ~1pt.
