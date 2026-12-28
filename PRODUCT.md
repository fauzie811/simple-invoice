# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
One solo freelancer in Indonesia billing their own clients for services. They work on a laptop or desktop, creating a few invoices a month, then checking which ones are unpaid or overdue and marking them paid when transfers arrive.

## Product Purpose
A private invoice manager for one person. It creates numbered invoices, renders a PDF the client receives by email, and tracks each invoice from Draft through Sent to Paid (or Void). Success means billing a client takes a couple of minutes and the owner always knows what money is still owed.

## Positioning
A tool with no SaaS subscription and no third-party data store. The owner's own Google Sheet is the database, their Drive holds the PDFs, and their Gmail sends the invoices.

## Operating Context
- The web app is a private Apps Script deployment, reachable only by the owner's Google account.
- The workflow: create a Draft, then send it by email or share the PDF another way and mark it sent, then mark it Paid once the bank transfer shows up. Overdue is derived from the due date; overdue invoices are chased by hand with a reminder email.
- The client only ever sees the PDF invoice and the email. They never see the web app.

## Capabilities and Constraints
- Invoices have line items (qty, unit price, Line Discount %), an Invoice Discount in Rp, and an invoice-level tax % (default 11%), with tax charged on the Taxable Amount. Terms are defined in `CONTEXT.md`.
- Amounts are whole rupiah (IDR), dates use Asia/Jakarta, and numbering is `INV-YYYY-NNNN`, resetting each year.
- Customers have a name, email and address, and are frozen onto the invoice once it leaves Draft.
- Runtime is Google Apps Script HtmlService: a single `Index.html` with vanilla JS, served inside Google's iframe. There is no build step or bundler; external CSS and fonts load from a CDN.
- The PDF is made by Apps Script's HTML-to-PDF conversion, which only supports simple HTML/CSS and system fonts (no web fonts).
- Storage columns are append-only (`docs/adr/0001-append-only-sheet-columns.md`).

## Brand Commitments
The company name, address, bank details and optional logo come from the owner's `Settings` sheet and appear on the PDF. There is no fixed brand identity beyond that.

## Evidence on Hand
Real invoices exist in the owner's live sheet, but none are in the repository. Never fabricate client names or amounts as real data.

## Product Principles
- Know what's owed at a glance: unpaid and overdue money comes first.
- Billing a client should take minutes; few fields, sensible defaults.
- The PDF represents the freelancer to their client, so it must look professional and be easy to check by hand.
- The owner's Google account is the whole stack; add no new services.
