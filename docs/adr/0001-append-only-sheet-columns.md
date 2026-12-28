# Sheet columns are only ever appended

Storage is positional: `readAll_`/`toRow_` map each column by its index in `SHEETS`, and the live spreadsheet already holds real invoices. So new fields (e.g. `Invoices.discount`, `InvoiceItems.discountPct`) are added at the end of their sheet, and `setup()` labels any missing header cells; existing rows read blank, which every reader treats as the field's zero value. We chose this over inserting columns in logical order plus a one-off migration, because a migration that shifts columns on live data risks silently corrupting Sent and Paid invoices whose totals must stay frozen.

**Consequences:** never insert, reorder or remove a column in `SHEETS`; column order in the sheet is cosmetic and may look odd (`discount` after `createdAt`). Any new field must have a sensible blank/zero meaning for old rows.
