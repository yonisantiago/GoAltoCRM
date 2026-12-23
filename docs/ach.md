# Bank payments in the United States (ACH)

With the dollar as the installation's currency (`PGHL_DEFAULT_CURRENCY=USD`, the default) the *Bank payments* page works with ACH instead of [SEPA](sepa.md): routing number, account number, debit authorizations and NACHA files. The app never connects to the bank. It writes a file, and you upload it.

## What you need

1. A business account whose bank has turned on **ACH origination** for you. Many banks ask for an application and a test file first.
2. From the bank: your **company ID** (often `1` + your EIN), and, if they differ, the *immediate destination* and *immediate origin* for the file header.
3. *Bank payments → Settings*: company ID, account, bank name. Turn on *Balanced file* only if the bank asks for it.

Without origination, use Stripe: with *ACH Direct Debit* turned on in your Stripe dashboard, customers can pay invoices from a bank account on the normal payment page.

## Debits

- **Authorization.** Online (a personal link; time, IP network, browser fingerprint and a checksum of the text are stored, and the person gets a copy by email) or recorded from paper. It stays valid until revoked. The text is a starting point: have an attorney check it.
- **Check the account first.** Nacha requires that an account number entered online is validated before its first debit. *$0 test file* on the authorization writes a prenote. If nothing comes back within three banking days, the account is valid.
- **Run.** Choose open invoices; customers are told amount and date (10 days ahead by default). *Submit* writes the file: `WEB` for personal accounts authorized online, `PPD` for paper, `CCD` for business accounts.
- **Returns.** Enter the return code (`R01`, `R02` …). The invoice is open again. Codes such as `R02`, `R07` and `R10` end the authorization.

## Payments out

*Payments out* writes a file with credits for supplier bills or a list of payees (`CCD` for a business, `PPD` for a person). Affiliate payouts use the same format.

## Invoices

*Settings → Invoices → Bank* takes routing number, account number and a free line (Zelle, where to mail a check). They appear on the invoice page, the PDF and payment reminders.

## Code

`server/services/ach.ts` (accounts, Federal Reserve holidays, return codes, authorization text, NACHA file), `server/services/sepa-*.ts` (shared with SEPA), `web/src/i18n/ach.ts` (wording), `tests/ach.test.ts` (reads the files back and checks positions, counts, hashes and totals).
