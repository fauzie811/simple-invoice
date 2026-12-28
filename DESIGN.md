---
name: Simple Invoice
description: A private billing desk for one freelancer; money owed is read first.
colors:
  accent: "#5b47e0"
  accent-hover: "#4a37c8"
  accent-soft: "#f1effe"
  surface: "#ffffff"
  sidebar: "#f6f6f8"
  sunk: "#fafafb"
  line: "#e8e8ee"
  line-strong: "#d8d8e0"
  ink: "#16161d"
  muted: "#5f5f6c"
  faint: "#9a9aa6"
  red: "#b42318"
  red-soft: "#fef1f0"
  green: "#067647"
  green-soft: "#ecfdf3"
  blue: "#1d5bd6"
  blue-soft: "#edf3ff"
  gray-soft: "#f1f1f4"
typography:
  metric:
    fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, \"Segoe UI\", sans-serif"
    fontSize: "26px"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "-0.02em"
    fontFeature: "\"tnum\""
  headline:
    fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, \"Segoe UI\", sans-serif"
    fontSize: "24px"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "-0.015em"
  title:
    fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, \"Segoe UI\", sans-serif"
    fontSize: "15px"
    fontWeight: 600
    letterSpacing: "-0.005em"
  body:
    fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, \"Segoe UI\", sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, \"Segoe UI\", sans-serif"
    fontSize: "13px"
    fontWeight: 500
  caption:
    fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, \"Segoe UI\", sans-serif"
    fontSize: "12px"
    fontWeight: 500
  pdf-title:
    fontFamily: "Poppins, sans-serif"
    fontSize: "26pt"
    fontWeight: 700
  pdf-headline:
    fontFamily: "Poppins, sans-serif"
    fontSize: "14pt"
    fontWeight: 700
  pdf-body:
    fontFamily: "Inter, sans-serif"
    fontSize: "10pt"
    fontWeight: 400
    lineHeight: 1.15
  pdf-label:
    fontFamily: "Inter, sans-serif"
    fontSize: "7.5pt"
    fontWeight: 700
rounded:
  sm: "6px"
  md: "8px"
  lg: "12px"
spacing:
  xxs: "4px"
  xs: "8px"
  sm: "12px"
  md: "16px"
  lg: "20px"
  xl: "24px"
  xxl: "32px"
  page: "40px"
components:
  button:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "0 14px"
    height: "34px"
  button-hover:
    backgroundColor: "{colors.sunk}"
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.surface}"
    rounded: "{rounded.md}"
    padding: "0 14px"
    height: "34px"
  button-primary-hover:
    backgroundColor: "{colors.accent-hover}"
  button-ghost:
    textColor: "{colors.muted}"
    rounded: "{rounded.md}"
    padding: "0 14px"
    height: "34px"
  button-ghost-hover:
    backgroundColor: "{colors.gray-soft}"
    textColor: "{colors.ink}"
  button-danger:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.red}"
    rounded: "{rounded.md}"
  button-danger-hover:
    backgroundColor: "{colors.red-soft}"
  button-sm:
    height: "30px"
    padding: "0 10px"
  button-icon:
    width: "34px"
    padding: "0"
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "0 10px"
    height: "36px"
  input-money:
    padding: "0 10px 0 34px"
    height: "36px"
  badge-draft:
    backgroundColor: "{colors.gray-soft}"
    textColor: "{colors.muted}"
    rounded: "{rounded.sm}"
    padding: "0 8px"
    height: "22px"
  badge-sent:
    backgroundColor: "{colors.blue-soft}"
    textColor: "{colors.blue}"
    rounded: "{rounded.sm}"
    height: "22px"
  badge-overdue:
    backgroundColor: "{colors.red-soft}"
    textColor: "{colors.red}"
    rounded: "{rounded.sm}"
    height: "22px"
  badge-paid:
    backgroundColor: "{colors.green-soft}"
    textColor: "{colors.green}"
    rounded: "{rounded.sm}"
    height: "22px"
  tab:
    textColor: "{colors.muted}"
    rounded: "{rounded.sm}"
    padding: "0 12px"
    height: "32px"
  tab-selected:
    backgroundColor: "{colors.accent-soft}"
    textColor: "{colors.accent}"
  nav-item:
    textColor: "{colors.muted}"
    rounded: "{rounded.sm}"
    padding: "0 10px"
    height: "34px"
  nav-item-current:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
  panel:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.lg}"
  toast:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.surface}"
    padding: "10px 14px"
  toast-error:
    backgroundColor: "{colors.red}"
---

# Design System: Simple Invoice

## Overview

**Creative North Star: "The Quiet Ledger Desk"**

A calm, precise billing desk built to the craft bar of Stripe Invoicing and Paddle / Lemon Squeezy. The owner picked the category standard on purpose: a white work surface next to a cool grey sidebar, hairline borders, soft shadows, and one violet accent. The look should feel trustworthy. It should not stand out. The amount still owed is the first thing on the page, and nothing decorative competes with the numbers.

Density is comfortable: 14px body text, 34 to 36px controls, and 12px-radius panels split into sections by hairlines. Every figure uses tabular numerals and sits right-aligned. The client-facing PDF speaks louder on purpose: it is the issuer's document, not the app, so it takes their Accent Colour, a dark header block, Poppins display type and diagonal corner cuts.

The UI is set in the platform system face (SF Pro on the owner's Mac). This was a deliberate choice: Geist was removed after the detector flagged it as overused. The system face is a UI face here. It is never used as a display face.

**Key Characteristics:**
- One violet accent, reserved for primary actions, selection and focus
- Status is shown by dot-led tinted pills with a fixed colour per state
- Hairline borders (1px) plus near-invisible ambient shadows; no heavy elevation
- Tabular, right-aligned money everywhere, always prefixed "Rp"
- Panels are divided internally by hairline sections, never nested cards
- 120 to 200ms ease-out state changes and a 2px loading bar; all motion stops under reduced motion

## Colors

A cool, near-neutral grey ramp (hue ~286) with one saturated violet and three semantic status hues.

### Primary
- **Ledger Violet** (accent): the only brand colour. It is used for primary buttons, the selected tab, focus outlines, links, caret and native `accent-color`, and the brand mark. It is also the default Accent Colour of the PDF.
- **Pressed Violet** (accent-hover): hover state for primary buttons only.
- **Violet Wash** (accent-soft): background of the selected status tab.

### Status (semantic)
- **Ledger Red** (red / red-soft): Overdue badges, the overdue metric value, "N days late" sublines, the danger button, invalid field borders, and the error toast.
- **Settled Green** (green / green-soft): Paid badges, and the "Payment recorded" timeline dot.
- **Sent Blue** (blue / blue-soft): Sent badges only.

### Neutral
- **Ink** (ink): body text, the default toast background, and the PDF's dark header block.
- **Slate Muted** (muted): labels, column heads, secondary text, placeholders, and ghost buttons.
- **Faint** (faint): only the external-link glyph in the nav.
- **Paper** (surface): the main work surface and the base of every control.
- **Sidebar Grey** (sidebar): the left rail.
- **Sunk** (sunk): table header rows, row hover, and default button hover.
- **Hairline** (line) and **Hairline Strong** (line-strong): panel and divider borders, and control borders, respectively.
- **Quiet Fill** (gray-soft): Draft and Void badges, ghost-button hover, active button, and skeletons.

### Named Rules
**The One Voice Rule.** Violet only marks what can be acted on or what is selected: primary action, selected tab, focus. It never marks status, amounts or decoration. Use at most one primary button per view.

**The Status Is Colour-Locked Rule.** Draft is grey, Sent is blue, Overdue is red, Paid is green, and Void is grey with a dash in place of the dot. Do not use these hues for anything except their status, apart from the red used for errors and danger.

## Typography

**UI Font:** system-ui (with -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif)
**PDF Fonts:** Poppins (display) and Inter (text), loaded by name by Google Docs

**Character:** A single native family, tuned with weight (400/500/600) and slight negative tracking at large sizes. It carries no display personality; the figures do the talking.

### Hierarchy
- **Metric** (600, 26px, 1.2, -0.02em, tabular): the three summary values. The "Rp" prefix is set smaller at 15px/500 in muted.
- **Headline** (600, 24px, 1.25, -0.015em): page titles ("Invoices", the invoice number).
- **Title** (600, 15px, -0.005em): section heads inside panels and the empty-state heading. Dialog titles step up to 17px.
- **Body** (400, 14px, 1.5): everything else. The emphasised total in the savebar and totals table is 15px/600 (the title step). Empty-state copy is capped at 48ch.
- **Label** (500, 13px): form field labels, metric labels and sublines, toast text. Hints inside labels drop to 400 muted.
- **Caption** (500, 12px, muted): table column heads, document labels ("Billed to", "Dates"), badges (at 600), and the sub-lines under table cells.
- **PDF**: Poppins bold for "INVOICE" (26pt), the business and client names (16pt / 14pt), the total bar (11.5pt) and "Thank you" (12pt); Inter for the rest: 9.5 to 10pt body, 8.5pt contact band and meta, 7.5pt bold uppercase accent labels.

### Named Rules
**The Tabular Money Rule.** Every amount, date column, count and invoice number uses `font-variant-numeric: tabular-nums`. Amounts are right-aligned, never wrap, and are formatted `Rp 1.500.000` (id-ID grouping, whole rupiah).

**The No Display Face Rule.** No surface gets a display or hero typeface. The top of the scale is 26px.

## Layout

- **Shell:** a two-column grid with a 232px sidebar and a fluid main area. Main padding is 32px top, 40px sides and 96px bottom. The bottom padding clears the sticky savebar.
- **Rhythm:** a 4px base, used mostly as 4 / 8 / 12 / 16 / 20 / 24 / 32 / 40. Gaps inside groups are 6 to 8px. Gaps between page blocks are 24 to 32px (pagehead 24, summary 32, detail columns 28).
- **List view:** pagehead (title on the left, primary action on the right), then the three-column summary panel, then the toolbar (tabs on the left, a 280px search on the right), then the table panel.
- **Detail view:** a two-column grid, `minmax(0,1fr) 300px`. The invoice document is on the left and the facts rail (Activity, payment, void) is on the right.
- **Form:** one sheet panel with four hairline-divided sections (Customer, Terms, Items, Notes+Totals). The Terms section uses a four-up field grid. A sticky savebar sits at the bottom.
- **At 960px or narrower:** the sidebar becomes a top bar (brand on the left, nav on the right). Main padding drops to 24px/20px. The detail view stacks to one column, and the Terms grid drops to two columns.
- **At 680px or narrower:** nav labels hide and only icons show. Summary metrics stack, divided by top hairlines instead of left hairlines. The search goes full width and the tabs wrap. The document padding drops to 24/20 and the parties stack.
- **The `.hide-sm` / `.only-sm` pattern:** on small screens, secondary columns (number, issued, due, status, qty, unit price) are hidden. Their information is folded into a muted sub-line under the primary cell ("INV-2026-0003 · due 3 Jan", "2 × Rp 500.000"), and the status badge moves under the amount.
- **Stacked line grid:** at 680px the line-item table drops its header. Each row becomes a 3-column grid (`72px 1fr 72px`): description and remove on row 1, qty / unit price / disc on row 2, amount on row 3. Each cell gets its own caption label from `data-l`.

## Elevation & Depth

The system is flat and bordered, with a whisper of ambient shadow. Depth mostly comes from 1px hairlines and from the tonal step between the sidebar, the surface and the sunk areas. Shadows confirm edges but never define them. Lifted shadows are reserved for things that float above the page.

### Shadow Vocabulary
- **Hairline lift** (`0 1px 2px rgba(22,22,29,.05)`): applied at rest to every bordered panel, button and input.
- **Primary lift** (`0 1px 2px rgba(74,55,200,.35), inset 0 1px 0 rgba(255,255,255,.14)`): the primary button only.
- **Float** (`0 12px 32px -8px rgba(22,22,29,.22), 0 2px 6px rgba(22,22,29,.06)`): the dialog and toast only.
- **Focus ring** (`0 0 0 3px rgba(91,71,224,.26)`): text fields on focus, with the border turning violet.
- **Frosted bar:** the savebar is 92% white with `backdrop-filter: saturate(1.4) blur(8px)` and a top hairline.

### Named Rules
**The Float Is Earned Rule.** Only elements outside the page flow get the Float shadow: the modal dialog and the toast. A panel in the page never does.

## Shapes

The shape language uses gentle, consistent rounding in three steps. Small (6px) is for nav items, tabs and badges. Medium (8px) is for buttons, inputs and selects. Large (12px) is for every panel: summary, table wrap, document, facts rail, form sheet and dialog. The brand mark is a 28px violet square with 6px radius (small). Status dots are 6px circles, and timeline dots are 8px circles on a 1px rail. All borders are 1px. The PDF has no rounded corners at all: flat rectangles, with a diagonal cut on two corners (the dark block's foot in the band, the total bar's bottom-left).

## Components

### Buttons
Restrained and solid: 34px tall, 8px radius, 14px/500 type, a 6px gap to a 16px icon.
- **Default:** white with a strong hairline border and hairline lift. On hover it turns sunk and the border darkens. On press it gets the quiet fill.
- **Primary:** violet fill, white text, primary lift. Hover goes to Pressed Violet. Use it for one action per view: New invoice, Save draft, Send invoice / Re-send, Save customer.
- **Ghost:** no border, no shadow, muted text. On hover it gets the quiet fill and ink text. Use it for Add line, Mark unpaid, and line remove.
- **Danger:** a default button with red text that turns red-soft on hover. Use it only for Void invoice.
- **Sm:** 30px tall, 10px padding, 13px. **Icon:** 34px square, no padding. These can be combined (for example a ghost icon sm button).
- **Disabled:** 50% opacity with a not-allowed cursor. Every button is disabled while a server call runs.
- **Focus:** a 2px violet outline at 2px offset (global `:focus-visible`).
- **Back link:** a borderless muted text button with a back arrow, placed above page heads.

### Inputs / Fields
- **Style:** 36px tall, white, strong hairline border, 8px radius, hairline lift, 10px side padding. Labels stack above with a 6px gap (13px/500).
- **Hover / Focus:** on hover the border darkens. On focus the border turns violet and the 3px violet ring appears.
- **Invalid:** the border turns red, either after the user interacts (`:user-invalid`) or after a failed submit marks all fields touched. On the invoice form the message goes to the error toast; on Settings each field's message sits under it in 12px red.
- **Money input:** a muted 13px "Rp" affix inside the field, 34px left padding, right-aligned tabular digits. It accepts `1500000` or `1.500.000` and reformats with dots on blur. Number inputs hide their spinners.
- **Select:** native and appearance-reset, with an inline SVG chevron (muted, stroke 2) at the right and 32px right padding.
- **Search:** a field with a 16px search icon inset at the left and 34px left padding.

### Status Badges
22px tall, 6px radius, 12px/600, 8px padding, with a 6px dot in `currentColor` before the label. The colour pairs come from the frontmatter (Draft, Sent, Overdue, Paid). Void uses the quiet fill with ink text and a 2px square-ended dash instead of the dot.

### Summary Metric Panel
A single 12px panel split into three equal metrics by vertical hairlines: Outstanding, Overdue, Paid in {Month}. Each metric has a label, a 26px tabular value with a small muted "Rp", and a one-line muted subline that truncates with an ellipsis. The subline names the next due date, the late customers, or the count. The Overdue value turns red, including its "Rp", only when something is late. Empty states are written as sentences ("No one is late").

### Tabs
Status filters with tablist semantics. 32px tall, 6px radius, muted 14px/500, and a tabular count at 12px. Hover shows the quiet fill. The selected tab gets the violet wash with violet text.

### List Table
Sits in a 12px panel that scrolls horizontally. The header row is sunk with 12px/500 muted heads. Cells are padded 12px/16px and separated by hairlines. Each row is fully clickable and keyboard-focusable (Enter opens it) and turns sunk on hover. Its focus outline is inset (-2px). The amount column is bold and right-aligned. The due column carries a sub-line with relative time ("in 5 days", "3 days late" in red, "paid 2 Jan"). Loading uses shimmer skeleton bars in the real layout. Empty states are centred with a title, a 48ch explanation and the next action.

### Detail Document
An on-screen invoice preview in a 12px panel padded 36/40. It contains two parties columns with caption labels, then the items table, which has a hairline under the header and between rows, no fill, and no outer border. A right-aligned totals table follows (max 320px). Its total row has a top hairline and is 15px/600. Notes sit below a hairline. The Disc column appears only when some line has a Line Discount. The Discount and Taxable amount rows appear only when an Invoice Discount exists.

### Activity Timeline
An ordered list on a 1px hairline rail, with 8px dots in front of a 500-weight event title and a muted 13px tabular timestamp. The dot states are: neutral (line-strong), `ok` (green, payment recorded), `late` (red, overdue), and `todo` (hollow ring, awaiting payment or not sent yet).

### Facts Rail
A 300px panel split into hairline sections (18/20 padding): Activity, then Record payment (a date field and a Mark as paid button) or the paid fact with a ghost Mark unpaid, then Void. Key/value rows are muted keys with right-aligned tabular values.

### Form Sheet and Savebar
One 12px panel. Each section has 24px padding, a 15px title, and a hairline between sections. Line items use a separated table with 6px row spacing, fixed numeric column widths and a live right-aligned amount. A ghost "Add line" sits under the lines. The totals table mirrors the document's. The savebar is sticky at the bottom, full-bleed to the main padding, and frosted. It shows a muted "Total" with a 15px tabular figure on the left, and Cancel and the primary Save on the right.

### Settings Page
The same Form Sheet with four sections: Business, Payment, Invoice defaults and Email. Fields sit in a 640px column, with pairs on a two-column grid that stacks below 680px. A muted lede under the h1 says that changes apply to every PDF from now on. The logo field is a 128×64 dashed, sunk 8px box showing the logo or "No logo", beside small Upload/Replace and ghost Remove buttons and a 12px muted hint that turns red for a rejected file. Under the email subject and message, small buttons insert each placeholder at the cursor. The savebar's left side reads "No changes" or "Unsaved changes", and Save stays disabled until something changes. Leaving the invoice form or Settings with unsaved changes asks "Discard changes?".

### Setup Banner
On Home, while the Business Details are still the install placeholders: a 12px panel in accent-soft with a hairline border, a violet alert icon, one 500-weight sentence and a small "Open Settings" button on the right.

### Dialog
A native `<dialog>`: 12px radius, max 440px wide, Float shadow, and a backdrop of ink at 38%. The form is padded 24px with 14px gaps, a 15px title, and a right-aligned footer (Cancel, then primary).

### Toast
Fixed bottom-right (20px inset), max 380px, 8px radius, ink background with white 500 text, a leading check icon, and the Float shadow. It slides up 8px and fades in over 200ms ease-out. The error variant is red with an alert icon and stays for 8s, compared with 3s for success. It is announced through `role="status"` / `aria-live="polite"`.

### Navigation
Items: Invoices, Settings, then the external Spreadsheet link. Sidebar items are 34px tall with 6px radius, muted 14px/500 text and a 16px icon. Hover gives a slightly darker grey. The current item becomes a white chip with a hairline ring and hairline lift. External links get a trailing faint 13px arrow. Below 680px only the icons remain.

### Icons
Inline SVG only, using Lucide geometry: a 24-unit viewBox drawn at 16px, `stroke: currentColor`, stroke width 1.75, round caps and joins, no fill, and `aria-hidden`. The set covers plus, search, back, send, download, edit, check, x, ban, undo and alert, plus the nav document, grid and external-arrow icons.

### Motion
State changes run 120ms on background, border and shadow, and 100ms on row hover. The toast uses 200ms `cubic-bezier(.2,.8,.2,1)`. While `aria-busy` is set, a 2px violet gradient bar sweeps across the top of the viewport (1s loop, same curve). Skeletons shimmer on a 1.2s linear loop. Under `prefers-reduced-motion: reduce`, all animations and transitions are removed.

### State Vocabulary
- **Invoice status:** Draft, Sent, Overdue (derived from the due date), Paid, Void. The stored status decides which actions are allowed. The display status decides the badge.
- **UI states:** loading (busy bar, skeletons, buttons disabled), empty (a sentence plus the next action), no-match (with a Clear search action), invalid (red border plus error toast), success (toast).
- **Relative time:** "due today", "in N days", "N days late", "paid {date}". Dates are written "3 Jan 2026".

### PDF Invoice
The customer-facing document. `PdfDoc.js` builds it as a temporary Google Doc and exports it to PDF (see docs/adr/0002): Apps Script's HTML-to-PDF converter draws no background fills. **Constraints:** A4, zero page margins; every block is a borderless table with 36pt gutter columns so bands bleed to the page edge; images must be PNG (no SVG); an image inside a cell leaves ~1pt above and ~1.5pt below it in the cell's colour, so shapes that must meet an edge exactly float over the page instead, overlapping into areas already their colour. **Colour:** the dark ink `#16161d` plus the user's **Accent Colour** (Settings, default violet). `accentColors()` in calc.js derives the text on the accent (white or ink, by WCAG contrast), accent-coloured text on white (falls back to ink below 4.5:1), and accent text on the dark header (falls back to white). **Layout, top to bottom:** logo or business name on white at the left, beside a dark block holding "INVOICE" and the Invoice no. / Issue date / Due date meta, plus a PAID (accent) or VOID (white) row; a 36pt accent band with Lucide phone, mail and pin icons before phone, email and address, into which the dark block's bottom-left corner is cut on a diagonal (a 5pt strip when all are empty, no cut); BILL TO and, while money is owed, PAYMENT DETAILS (bank details plus a request to quote the invoice number) under small uppercase accent labels; the items table with an accent header row, numbered rows, light zebra striping and the Disc column only when a Line Discount exists; right-aligned totals ending in a 42pt accent bar "Amount due" / "Amount paid", or a grey "Void, not payable", its bottom-left corner cut on a diagonal; optional NOTES; an accent "Thank you for your business." No footer. The Settings page shows a scaled HTML sketch of this layout that recolours live.

## Do's and Don'ts

### Do:
- **Do** lead every overview surface with what is owed. Outstanding, overdue (naming who is late) and paid this month come before any list.
- **Do** keep one violet primary action per view, and use the default, ghost or danger variants for everything else.
- **Do** set every amount in tabular figures, right-aligned, as `Rp 1.500.000`.
- **Do** group content into 12px hairline panels split into sections, instead of nesting cards.
- **Do** fold hidden columns into a muted sub-line below 680px, rather than letting the table scroll sideways.
- **Do** use inline Lucide-geometry SVG at 16px with a 1.75 stroke for every icon.
- **Do** keep the PDF to the issuer's Accent Colour plus ink, Poppins and Inter, and square blocks with the two diagonal cuts.

### Don't:
- **Don't** use violet for status, totals or decoration. It means "act here" or "selected".
- **Don't** put the Float shadow on in-page panels. It belongs to the dialog and the toast.
- **Don't** introduce a display or web font in the app. (The PDF's Poppins and Inter are the issuer's document type, not the app's.)
- **Don't** add small uppercase labels above headings, or text and emoji glyphs in place of the SVG icon set.
- **Don't** use status hues outside their status, except red for errors and danger.
- **Don't** animate longer than 200ms for state changes, or animate anything under reduced motion.
