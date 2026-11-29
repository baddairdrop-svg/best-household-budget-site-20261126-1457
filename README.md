# NEST — Smart Household Finance

![make.fun bounty](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)
![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/baddairdrop-svg/best-household-budget-site-20261126-1457/rank.svg)
![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/baddairdrop-svg/best-household-budget-site-20261126-1457/reward.svg)

NEST is a household budget site for [make.fun's best household budget site bounty](https://make.fun/bounty/best-household-budget-site-20261126-1457). It runs offline in a web browser on desktop and phone from its own static files, with no build step and no network request.

## What it does

- **Dashboard** — income, spending, balance, savings rate, bills due and goal progress for the chosen month, with a spending donut, budget pace and household insights (largest category, cash flow, net worth, closest goal).
- **Transactions** — add, edit, filter, search and delete income and spending; every total updates at once, with a confirmation message after each change.
- **Budgets** — envelope budgeting: a monthly limit per category with live pace, editable limits, and an envelope plan showing assigned vs unallocated money.
- **Goals** — savings goals with progress, timing estimates and add-money forms.
- **Bills** — regular bills with due days, paid/unpaid toggling and an add-bill form.
- **Reports** — spending by category, income vs spending (cash flow) over six months, and a category table.
- **Planner** — 50/30/20 split, emergency-fund target, goal-timeline and debt-payoff calculators that update as you type.
- **Wealth** — net worth (assets minus debts), asset list, debt tracking with record-payment forms and an add-debt form.
- **Settings** — household name, currency symbol, JSON export and reset to the sample household.

Data is kept in the browser (localStorage when available) and every figure is computed from the same transactions, so pages always agree.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

Hand in the dossier locally:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `app/` — the site: `index.html`, `style.css`, `data.js`, `store.js`, `charts.js`, `views.js`, `main.js`
- `main.ts` — Node 22 hand-in program using `vendor/makefun-frontend.ts`
- `screenshots/` — genuine renders of the site
- `serve.ts` — tiny local static server for `app/`

## License

MIT — see `LICENSE`.
