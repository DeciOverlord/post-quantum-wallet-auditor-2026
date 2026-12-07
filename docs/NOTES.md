# Developer Notes

## Scope

Post-Quantum Wallet Auditor is a read-only desktop reference for Bitcoin address
exposure to a future quantum attack. It has three areas:

- a scanner that classifies an address and reports a risk level,
- a migration guide that lists the steps to a post-quantum wallet,
- a tracker that pairs a quantum news score with the Bitcoin price over seven
  days.

The auditor never connects to a wallet. It does not ask for a recovery phrase,
it does not read a private key, it does not sign a transaction and it does not
send one. The only input is the address string typed into the form.

## The scanner is read-only

`AddressAuditor.audit_address(address)` returns an `AuditResult` with `address`,
`type`, `risk_level` and `notes`. The method reads the string and returns a
classification. There is no network call in this release; the row that would
call a node is marked with a TODO comment.

A production build would ask an RPC endpoint or a custody API for the script
type and the spend history. Even then the scanner only reads: moving the funds
out of an address is a transaction, and the user signs it in a wallet.

## How the address type is detected

The type is a prefix heuristic on the mainnet address string:

| Prefix | Type | Reading |
|---|---|---|
| `1` | Legacy | P2PKH; the key is revealed on the first spend |
| `3` | P2SH | script hash; the redeem script stays hidden until a spend |
| `bc1q` | SegWit | native SegWit v0; the key stays hashed until a spend |
| `pq1` | PostQuantum | newer key scheme; a Shor-style recovery does not apply |
| anything else | Unknown | the form cannot classify the string |

A checksum check is not part of this release. A string that starts with a known
prefix but fails a checksum is still classified by the prefix, which is one more
reason to treat the result as a hint rather than a proof.

## Risk is a heuristic

`risk_level` is a small label derived from the type: `high` for Legacy, `medium`
for P2SH, `low` for SegWit, `none` for PostQuantum and `unknown` for an
unrecognised string.

The label does not look at the balance, the spend history or the key age. A
legacy address that has never spent from its key is a different case from one
that has, and the scanner cannot see the difference without an RPC call. Treat
the label as a starting point for a review, not as a verdict.

## API

- `GET /api/health` — service check.
- `GET /api/audit?address=...` — the audit result.
- `GET /api/migration` — the migration steps.
- `GET /api/correlation` — the seven day series.

## Running the project

1. Start the API from the repository root:

   ```
   python src/backend/main.py
   ```

2. Install the UI packages and start the dev server:

   ```
   cd src/ui
   npm install
   npm run dev
   ```

3. Open the desktop window with `npm start` in a second terminal, or point
   `VITE_DEV_SERVER_URL` at the dev server before `npm start`.

A packaged run loads `dist/index.html` after `npm run build`.

## Data model

`AddressAuditor.audit_address(address)` returns an `AuditResult`.

`MigrationGuide.get_migration_steps()` returns `MigrationStep` records with
`step`, `description` and `tools`.

`PanicTracker.get_correlation_7d()` returns `CorrelationPoint` records with
`date`, `quantum_news_score` and `btc_price`. The values are generated from the
date, so the chart is stable between runs.

## Updating the data

- The prefix table and the risk labels live in
  `src/backend/address_auditor.py`.
- The migration steps live in `src/backend/migration_guide.py`.
- The base price and the score range live in `src/backend/panic_tracker.py`.
- After a change, run `python src/backend/main.py --summary` and check the
  counters, then add a line to `CHANGELOG.md`.

## Limitations

- The risk level is a heuristic based on the address prefix.
- The news series is demo data. The score is a number in the window, not a
  measured index, and it does not replace a news review.
- A correlation between the news score and the price is not a cause. The chart
  shows two series side by side; it does not model a relationship.
- The migration guide is community reference text. Confirm every step in the
  wallet you use before you sign.
- Nothing here is financial or security advice.

## Data policy

The repository ships no API keys, no account names and no personal data. The
address typed into the window stays in memory and is not uploaded anywhere.
