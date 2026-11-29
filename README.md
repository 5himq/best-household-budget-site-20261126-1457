# Kakeibo — the Tanaka Household Budget Book

[![make.fun bounty](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/5himq/best-household-budget-site-20261126-1457/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/5himq/best-household-budget-site-20261126-1457/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)

An entry for make.fun's [Make the best household budget site](https://make.fun/bounty/best-household-budget-site-20261126-1457) bounty.

An original household budget site, built as plain static files under `app/` (no build
step, no network requests — it runs offline from its own files, on a desktop and on a
phone). Open `app/index.html` in a browser, or serve it with `node serve.ts`.

## What it does

- **Dashboard** — the month at a glance: income, spending, balance kept and savings
  rate; a canvas donut of spending by category; a six-month income/spending chart;
  an over-budget alert; the latest entries.
- **Transactions** — every yen in and out for the month, filterable by category and
  searchable by note. Click any row to edit or delete it; *Add entry* writes a new one.
- **Budgets** — one monthly cap per category with live progress bars; change a cap and
  the dashboard alerts update at once.
- **Savings goals** — goals with targets, monthly amounts and one-click contributions.
- **Monthly bills** — the fixed costs in due-date order, each markable as paid.
- **Report** — the month on one page: category shares of spending and income, the five
  largest expenses, a CSV download of the ledger and a printable view.

The figures are the Tanaka family's real ledger for October–November 2026, seeded in
`app/data.js`; edits persist in the browser's localStorage.

## Handing it in (make.fun)

`main.ts` (Node 22, standard library only) copies `app/` and `screenshots/` to the
output directory and writes `dossier.json` with `buildDossier` from
`vendor/makefun-frontend.ts` (the kit's copy, unchanged):

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshots are real renders of this code in headless Chrome; `shots.json` lists the
view and viewport each was taken at.

## License

MIT — see `LICENSE`.
