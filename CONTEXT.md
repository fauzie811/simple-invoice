# Simple Invoice

Invoices in IDR issued to Customers, with line items, an invoice-level tax and discounts.

## Language

### Invoices

**Invoice Number**:
`INV-YYYY-NNNN`, where YYYY is the year of the invoice's issue date and NNNN counts up within that year. A Draft gets its number when first saved; if its issue date moves to another year, it takes the next number in that year, unless a PDF of it was ever made, in which case the year cannot change: Void it and Duplicate instead. A number always matches its issue date's year and is fixed once the invoice leaves Draft. Gaps in the sequence are allowed.
_Avoid_: Invoice ID, reference number

**Draft**:
An invoice still being prepared: editable, and not money owed. A Draft no PDF was ever made of may be deleted outright, its number freed for reuse; once a PDF exists the client may have seen it, so it can only be Voided.
_Avoid_: Quote, pending, unsent

**Sent**:
An invoice the client has received: emailed from the app, or delivered some other way (e.g. WhatsApp) and marked sent by the owner. Its customer details are frozen and it counts as money owed.
_Avoid_: Issued, delivered, open

**Overdue**:
A Sent invoice past its due date. Never stored; always worked out from the due date and today.
_Avoid_: Late, past due

**Reminder**:
The email sent when the owner re-sends an Overdue invoice, written from its own template that can say how many days late it is. Re-sending before the due date uses the normal invoice email. Reminders are never sent automatically.
_Avoid_: Dunning, follow-up, nudge

**Paid**:
An invoice whose whole total has been received. Payment is all-or-nothing: planned instalments (DP, termin) are billed as separate invoices, one per instalment, never as part-payments of one invoice.
_Avoid_: Partially paid, settled

**Void**:
An invoice cancelled for good: never payable, its number never reused. Voiding tells the client nothing by itself.
_Avoid_: Cancelled, deleted

**Duplicate**:
A new Draft copied from any invoice, whatever its status: same customer, line items, tax and Invoice Discount, dated today. Used for repeat billing and for Replacements.
_Avoid_: Clone, copy, template

**Replacement**:
A new invoice duplicated from a Void one to correct it, whose notes begin "Replaces INV-…" so the client can see what it supersedes. There are no credit notes.
_Avoid_: Revision, credit note, amended invoice

### Amounts

**Line Amount**:
What one line item contributes to the subtotal: quantity × unit price, less its Line Discount, in whole rupiah.
_Avoid_: Line total, gross amount

**Subtotal**:
The sum of all Line Amounts, before the Invoice Discount.

### Discounts

**Line Discount**:
A percentage taken off one line item's amount.
_Avoid_: Item discount, line markdown

**Invoice Discount**:
A fixed rupiah amount taken off the whole invoice.
_Avoid_: Global discount, potongan, invoice markdown

**Taxable Amount**:
The subtotal after the Invoice Discount; tax is charged on this, never on the pre-discount figure.
_Avoid_: DPP, net subtotal, tax base

### Business

**Business Details**:
The issuer's own name, address, email, phone, logo and bank details as printed on invoices. Always the current values: changing them changes every invoice PDF made afterwards, including re-sends of old invoices.
_Avoid_: Company settings, profile, sender details

**Accent Colour**:
The one brand colour of the issuer's invoice PDFs, used for the contact band, table header, total bar and headings. Text on it is white or dark, whichever reads better. It never changes the app itself.
_Avoid_: Theme colour, primary colour, brand colour
