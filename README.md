# Simple Invoice

A small invoice manager built on Google Sheets and Apps Script. The spreadsheet is the database; a private web app is the UI.

- Create invoices with multiple line items, numbered `INV-YYYY-NNNN` (resets yearly)
- Customers list, addable from the invoice form
- PDF generated into Drive (`Invoices/<year>/`)
- Email the PDF to the customer from your Gmail account
- Status: Draft → Sent → Paid, plus Void; Overdue is derived from the due date
- IDR amounts, one invoice-level tax % (default 11%)
- Discounts: a % per line item, plus a fixed rupiah amount off the whole invoice; tax is charged after both

## Setup

Requirements: Node.js and a Google account.

1. **Install clasp and log in**

   ```sh
   npm i -g @google/clasp
   clasp login
   ```

   Turn on the Apps Script API at <https://script.google.com/home/usersettings> (one time per account).

2. **Clone and create your own sheet + script**

   The committed `.clasp.json` points at the original author's script, so replace it with your own:

   ```sh
   git clone https://github.com/fauzie811/simple-invoice.git
   cd simple-invoice
   rm .clasp.json
   clasp create --type sheets --title "Simple Invoice" --rootDir src
   git checkout src/appsscript.json   # clasp create overwrites the manifest; restore ours
   ```

   This creates a new Google Sheet with a bound script and prints both URLs.

3. **Push and deploy**

   ```sh
   clasp push -f
   clasp create-deployment -d "v1"
   ```

   The deployment ID is printed. The web app URL is
   `https://script.google.com/macros/s/<deploymentId>/exec`.

4. **Open the web app and authorize**

   On first open Google warns the app is unverified. Click **Advanced → Go to Simple Invoice** and allow access to Sheets, Drive and sending email. The app then creates the `Settings`, `Customers`, `Invoices` and `InvoiceItems` tabs.

   > **Several Google accounts signed in?** The web app only opens for the account that deployed it. If you see a Google Drive "can't open file" page, open the link in a browser profile (or incognito window) signed in only to that account.

5. **Fill in `Settings`** in the spreadsheet:

   | key | meaning |
   |---|---|
   | `companyName`, `companyAddress`, `companyEmail` | Shown on the PDF |
   | `bankDetails` | Payment instructions on the PDF |
   | `logoFileId` | Drive file ID of a logo image (optional) |
   | `taxPct` | Default tax % for new invoices |
   | `termDays` | Default days from issue to due date |
   | `emailSubject`, `emailBody` | Email templates; placeholders `{{number}}`, `{{total}}`, `{{due}}`, `{{customer}}`, `{{company}}` |
   | `emailCc` | Address to CC on every invoice email (optional) |

## Updating after code changes

Redeploy to the same deployment so the URL stays the same:

```sh
clasp push -f
clasp update-deployment <deploymentId>
```

`clasp list-deployments` shows the ID.

## Tests

The money (discounts, tax), numbering and overdue logic lives in `src/calc.js` and runs under Node:

```sh
node --test calc.test.js
```

## Files

| file | purpose |
|---|---|
| `src/calc.js` | Pure logic: totals, rounding, numbering, dates |
| `src/Code.js` | Server: web app entry, sheet storage, PDF, email, status changes |
| `src/Index.html` | Web app UI (Pico.css, vanilla JS) |
| `src/Pdf.html` | Invoice PDF template |
| `src/appsscript.json` | Manifest: runs as owner, access limited to owner |

## Limits

- Gmail sending is capped by Google (about 100 recipients/day on a personal account).
- Every action reads whole sheets; fine up to a few thousand invoices.
- Not included: partial payments, multiple currencies, recurring invoices, dashboard.
