# Andrian Expense Tracker

A personal expense website: GitHub Pages frontend + Google Apps Script backend + Google Sheet database.

## Files
- `index.html` — the website (add/list transactions, totals)
- `Code.gs` — Apps Script backend (token-protected API over a Google Sheet)

## Setup
1. Create a Google Sheet named `Expense Tracker DB`.
2. In the Sheet: Extensions → Apps Script. Paste `Code.gs`.
3. Project Settings → Script Properties → add `ACCESS_TOKEN` = a long private password.
4. Deploy → New deployment → Web app. Execute as **Me**, access **Anyone**. Copy the Web App URL.
5. Open the website, paste the Web App URL + your token, tap **Save connection**.
6. Add transactions. They land in the Sheet's `Transactions` tab:
   `id | date | type | amount | description | source | category | created_at`

## Security
- The Sheet stays private to your Google account.
- The website never contains your token; you enter it on your device and it is stored only in that browser.
- Hosting choice matters: on GitHub Free, GitHub Pages only publishes from a **public** repo. A private repo needs GitHub Pro/Team to publish Pages, and even then the published site itself is public — only the source code is hidden.
- A public repo is still safe for this design **if** it contains no token, no Web App URL with credentials, and no transaction data. Your data stays in the private Google Sheet and every request needs your token, which you type on your own device.
- If you keep the repo private on Free, use it for storage/backup and open `index.html` locally instead of GitHub Pages.
- Never commit the token or the Sheet ID with edit access to the repo.

## Importing existing transactions
`import-dec2026.csv` is ready to import into the Sheet (File → Import → replace/append to the `Transactions` tab), or paste its rows under the header. It contains the 17 December 2026 transactions from Andrian's texts + email. Do not import it twice — the ids (`dec2026-001`…) make duplicates easy to spot.
