# Simple Invoice

Invoices in IDR issued to Customers, with line items, an invoice-level tax and discounts.

## Language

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
