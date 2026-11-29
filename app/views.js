// NEST pages. Each function returns the HTML for one hash route, built from live state.

import { CATEGORIES, MEMBERS, categoryLabel, categoryColor, memberName } from './data.js';
import {
  money, monthTransactions, totalsFor, spentByCategory, budgetRows, savingsRate,
  dailyAverage, goalEta, monthlySeries, topExpenses, upcomingBills, billsDueTotal,
  totalAssets, totalDebt, netWorth, envelopeSummary, householdInsights,
} from './store.js';
import { donutChart, monthlyBars, progressBar, sparkline } from './charts.js';

export function esc(text) {
  return String(text == null ? '' : text).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
}

function monthName(month) {
  const names = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const parts = month.split('-');
  return names[Number(parts[1]) - 1] + ' ' + parts[0];
}

function kpiCard(label, value, sub, tone) {
  return '<article class="kpi ' + (tone || '') + '"><p class="kpi-label">' + esc(label) + '</p>' +
    '<p class="kpi-value">' + esc(value) + '</p><p class="kpi-sub">' + esc(sub) + '</p></article>';
}

function txRow(state, t, showDelete) {
  const sign = t.kind === 'income' ? '+' : '-';
  const cls = t.kind === 'income' ? 'amt-in' : 'amt-out';
  const del = showDelete
    ? '<button type="button" class="btn small" data-action="edit-tx" data-id="' + esc(t.id) + '">Edit</button>' +
      '<button type="button" class="btn small danger" data-action="delete-tx" data-id="' + esc(t.id) + '">Delete</button>'
    : '';
  return '<li class="tx-row"><span class="tx-dot" style="background:' + categoryColor(t.category) + '"></span>' +
    '<span class="tx-main"><strong>' + esc(t.title) + '</strong><small>' + esc(t.date) + ' · ' +
    esc(categoryLabel(t.category)) + ' · ' + esc(memberName(t.member)) + (t.note ? ' · ' + esc(t.note) : '') +
    '</small></span><span class="' + cls + '">' + sign + esc(money(state, t.amount)) + '</span>' + del + '</li>';
}

export function dashboardPage(state) {
  const list = monthTransactions(state);
  const totals = totalsFor(list);
  const spent = spentByCategory(state);
  const budgets = budgetRows(state);
  const rate = savingsRate(state);
  const due = billsDueTotal(state);
  const top = topExpenses(state, 4);
  const series = monthlySeries(state);
  const nearLimit = budgets.filter((b) => b.pct >= 85);
  const goal = state.goals[0];
  const goalPct = goal ? Math.round((goal.saved / goal.target) * 100) : 0;

  const budgetMini = budgets.slice(0, 5).map((b) =>
    '<li class="mini-row"><span>' + esc(categoryLabel(b.category)) + '</span>' +
    progressBar(b.pct) + '<strong>' + b.pct + '%</strong></li>').join('');

  const alert = nearLimit.length
    ? '<div class="alert" role="status"><strong>Watch:</strong> ' +
      nearLimit.map((b) => esc(categoryLabel(b.category)) + ' at ' + b.pct + '%').join(', ') +
      ' of budget. <a href="#/budgets">Review budgets</a></div>'
    : '<div class="alert ok" role="status"><strong>On track:</strong> every category is under 85% of its budget this month.</div>';

  return '<section class="page-head"><div><p class="eyebrow">' + esc(state.householdName) + ' · ' + esc(monthName(state.month)) +
    '</p><h1>Your home money, at a glance</h1><p class="lede">Income, spending, budgets and goals for the whole household — updated the moment you add a transaction.</p></div>' +
    '<div class="head-actions"><label class="field inline"><span>Month</span><select id="monthSelect" data-action="month">' +
    '<option value="2026-11"' + (state.month === '2026-11' ? ' selected' : '') + '>November 2026</option>' +
    '<option value="2026-10"' + (state.month === '2026-10' ? ' selected' : '') + '>October 2026</option></select></label>' +
    '<a class="btn primary" href="#/transactions">Add transaction</a></div></section>' +
    alert +
    '<div class="kpi-grid">' +
    kpiCard('Income', money(state, totals.income), list.filter((t) => t.kind === 'income').length + ' payments in', 'in') +
    kpiCard('Spending', money(state, totals.expense), 'About ' + money(state, dailyAverage(state)) + ' a day', 'out') +
    kpiCard('Left this month', money(state, totals.balance), totals.balance >= 0 ? 'Ahead of spending' : 'Spending ahead of income', totals.balance >= 0 ? 'good' : 'bad') +
    kpiCard('Savings rate', rate + '%', 'Of income moved to savings', '') +
    kpiCard('Bills still due', money(state, due), state.bills.filter((b) => !b.paid).length + ' unpaid bills', '') +
    kpiCard('Emergency fund', goalPct + '%', money(state, goal.saved) + ' of ' + money(state, goal.target), '') +
    '</div>' +
    '<div class="grid-2">' +
    '<article class="card"><h2>Where the money went</h2>' + donutChart(spent, totals.expense, state.currency) +
    '<p class="card-link"><a href="#/reports">See full reports</a></p></article>' +
    '<article class="card"><h2>Budget pace</h2><ul class="mini-list">' + budgetMini + '</ul>' +
    '<p class="card-link"><a href="#/budgets">Manage all budgets</a></p></article>' +
    '</div>' +
    '<article class="card insights-card"><h2>Household insights</h2><ul class="insight-list">' +
    householdInsights(state).map((item) => {
      const label = item.label === 'Largest category' ? categoryLabel(item.text) : item.text;
      return '<li><span>' + esc(item.label) + '</span><strong>' + esc(label) + ' · ' + esc(money(state, item.amount)) + '</strong></li>';
    }).join('') +
    '</ul><p class="card-link"><a href="#/wealth">Net worth &amp; debts</a> · <a href="#/reports">Cash-flow report</a></p></article>' +
    '<div class="grid-2">' +
    '<article class="card"><h2>Largest spending</h2><ul class="tx-list">' +
    top.map((t) => txRow(state, t, false)).join('') +
    '</ul><p class="card-link"><a href="#/transactions">All transactions</a></p></article>' +
    '<article class="card"><h2>Six-month trend</h2>' + sparkline(series.map((r) => r.expense)) +
    '<p class="muted">Monthly spending, June to November. November uses your live transactions.</p>' +
    '<p class="card-link"><a href="#/reports">Income vs spending</a> · <a href="#/planner">Plan ahead</a></p></article>' +
    '</div>';
}

export function transactionsPage(state, filters, editing) {
  const f = filters || { kind: 'all', category: 'all', query: '' };
  const edit = editing || null;
  let list = monthTransactions(state).slice().reverse();
  if (f.kind !== 'all') list = list.filter((t) => t.kind === f.kind);
  if (f.category !== 'all') list = list.filter((t) => t.category === f.category);
  if (f.query) {
    const q = f.query.toLowerCase();
    list = list.filter((t) => (t.title + ' ' + t.note).toLowerCase().includes(q));
  }
  const totals = totalsFor(list);
  const catOptions = CATEGORIES.map((c) =>
    '<option value="' + c.id + '"' + (f.category === c.id ? ' selected' : '') + '>' + esc(c.label) + '</option>').join('');
  const memberOptions = MEMBERS.map((m) => '<option value="' + m.id + '"' + (edit && edit.member === m.id ? ' selected' : '') + '>' + esc(m.name) + '</option>').join('');
  const catFormOptions = CATEGORIES.map((c) => '<option value="' + c.id + '"' + (edit && edit.category === c.id ? ' selected' : '') + '>' + esc(c.label) + '</option>').join('');

  return '<section class="page-head"><div><p class="eyebrow">Transactions · ' + esc(monthName(state.month)) +
    '</p><h1>Every payment, in one place</h1><p class="lede">Add, filter and remove transactions. Totals across NEST update immediately.</p></div></section>' +
    '<div class="grid-2 wide-left">' +
    '<article class="card"><h2>' + list.length + ' transactions · ' + esc(money(state, totals.expense)) + ' out, ' + esc(money(state, totals.income)) + ' in</h2>' +
    '<form id="filterForm" class="filter-row">' +
    '<label class="field"><span>Type</span><select name="kind"><option value="all"' + (f.kind === 'all' ? ' selected' : '') + '>All</option>' +
    '<option value="income"' + (f.kind === 'income' ? ' selected' : '') + '>Income</option>' +
    '<option value="expense"' + (f.kind === 'expense' ? ' selected' : '') + '>Spending</option></select></label>' +
    '<label class="field"><span>Category</span><select name="category"><option value="all">All categories</option>' + catOptions + '</select></label>' +
    '<label class="field grow"><span>Search</span><input name="query" type="search" value="' + esc(f.query) + '" placeholder="Search title or note"></label>' +
    '<button class="btn" type="submit">Filter</button></form>' +
    (list.length ? '<ul class="tx-list">' + list.map((t) => txRow(state, t, true)).join('') + '</ul>'
      : '<p class="empty-note">No transactions match. Try a different filter, or add one with the form.</p>') +
    '</article>' +
    '<article class="card"><h2>' + (edit ? 'Edit transaction' : 'Add a transaction') + '</h2><form id="addTxForm" class="stack">' +
    '<label class="field"><span>Title</span><input name="title" required maxlength="80" placeholder="e.g. Weekly groceries" value="' + esc(edit ? edit.title : '') + '"></label>' +
    '<label class="field"><span>Amount</span><input name="amount" required type="number" min="0.01" step="0.01" placeholder="0.00" value="' + esc(edit ? edit.amount : '') + '"></label>' +
    '<label class="field"><span>Type</span><select name="kind"><option value="expense"' + (edit && edit.kind === 'expense' ? ' selected' : '') + '>Spending</option><option value="income"' + (edit && edit.kind === 'income' ? ' selected' : '') + '>Income</option></select></label>' +
    '<label class="field"><span>Category</span><select name="category">' + catFormOptions + '</select></label>' +
    '<label class="field"><span>Who</span><select name="member">' + memberOptions + '</select></label>' +
    '<label class="field"><span>Date</span><input name="date" required type="date" value="' + esc(edit ? edit.date : '2026-11-29') + '"></label>' +
    '<label class="field"><span>Note (optional)</span><input name="note" maxlength="80" placeholder="Anything to remember" value="' + esc(edit ? edit.note : '') + '"></label>' +
    '<p class="form-error" id="txError" role="alert"></p>' +
    '<button class="btn primary" type="submit">' + (edit ? 'Save changes' : 'Add transaction') + '</button>' +
    (edit ? '<button class="btn" type="button" data-action="cancel-edit">Cancel editing</button>' : '') +
    '<p class="muted small">Amounts must be above zero. The entry appears in the list and in every total.</p></form></article></div>';
}

export function budgetsPage(state) {
  const rows = budgetRows(state);
  const totalLimit = rows.reduce((s, r) => s + r.limit, 0);
  const totalUsed = rows.reduce((s, r) => s + r.used, 0);
  const envelope = envelopeSummary(state);
  const cards = rows.map((r) => {
    const status = r.pct > 100 ? 'Over budget' : r.pct >= 85 ? 'Nearly full' : 'Within budget';
    return '<article class="card budget-card"><div class="budget-top"><span class="tx-dot" style="background:' +
      categoryColor(r.category) + '"></span><h3>' + esc(categoryLabel(r.category)) + '</h3><span class="pill">' + status + '</span></div>' +
      '<p class="budget-figures"><strong>' + esc(money(state, r.used)) + '</strong> of ' + esc(money(state, r.limit)) +
      ' · ' + (r.left >= 0 ? esc(money(state, r.left)) + ' left' : esc(money(state, -r.left)) + ' over') + '</p>' +
      progressBar(r.pct) +
      '<form class="inline-form" data-action-form="budget" data-category="' + esc(r.category) + '">' +
      '<label class="field inline"><span>Monthly limit</span><input name="limit" type="number" min="1" step="1" value="' + r.limit + '"></label>' +
      '<button class="btn small" type="submit">Save limit</button></form></article>';
  }).join('');
  return '<section class="page-head"><div><p class="eyebrow">Budgets · ' + esc(monthName(state.month)) +
    '</p><h1>Budgets that keep the month honest</h1><p class="lede">Total planned ' + esc(money(state, totalLimit)) +
    ', used so far ' + esc(money(state, totalUsed)) + '. Change any limit and the pace updates at once.</p></div></section>' +
    '<article class="card"><h2>Envelope plan</h2><p class="muted">Every envelope below is one category. Money not assigned to an envelope stays unallocated for surprises.</p>' +
    '<ul class="insight-list"><li><span>Income this month</span><strong>' + esc(money(state, envelope.income)) + '</strong></li>' +
    '<li><span>Assigned to envelopes</span><strong>' + esc(money(state, envelope.planned)) + '</strong></li>' +
    '<li><span>Unallocated</span><strong>' + esc(money(state, envelope.unallocated)) + '</strong></li></ul></article>' +
    '<div class="budget-grid">' + cards + '</div>';
}

export function goalsPage(state) {
  const cards = state.goals.map((g) => {
    const pct = Math.round((g.saved / g.target) * 100);
    return '<article class="card goal-card"><h3>' + esc(g.name) + '</h3><p class="muted">' + esc(g.note) +
      ' · target by ' + esc(g.deadline) + '</p><p class="goal-figures"><strong>' + esc(money(state, g.saved)) +
      '</strong> of ' + esc(money(state, g.target)) + ' · ' + pct + '%</p>' + progressBar(pct, 'ok') +
      '<p class="muted small">At ' + esc(money(state, g.monthly)) + ' a month: ' + esc(goalEta(g)) + '.</p>' +
      '<form class="inline-form" data-action-form="goal" data-id="' + esc(g.id) + '">' +
      '<label class="field inline"><span>Add amount</span><input name="amount" type="number" min="1" step="1" value="50"></label>' +
      '<button class="btn small primary" type="submit">Add to goal</button></form></article>';
  }).join('');
  return '<section class="page-head"><div><p class="eyebrow">Savings goals</p><h1>Goals the household can see</h1>' +
    '<p class="lede">Add money to any goal and watch the progress and timing update. Goals never go above their target.</p></div></section>' +
    '<div class="budget-grid">' + cards + '</div>';
}

export function billsPage(state) {
  const bills = upcomingBills(state);
  const rows = bills.map((b) =>
    '<li class="tx-row"><span class="tx-dot" style="background:' + categoryColor(b.category) + '"></span>' +
    '<span class="tx-main"><strong>' + esc(b.name) + '</strong><small>Due on day ' + b.dueDay + ' · ' +
    esc(categoryLabel(b.category)) + ' · ' + (b.paid ? 'Paid' : 'Not paid yet') + '</small></span>' +
    '<span class="amt-out">' + esc(money(state, b.amount)) + '</span>' +
    '<button type="button" class="btn small" data-action="toggle-bill" data-id="' + esc(b.id) + '">' +
    (b.paid ? 'Mark unpaid' : 'Mark paid') + '</button></li>').join('');
  const catOptions = CATEGORIES.map((c) => '<option value="' + c.id + '">' + esc(c.label) + '</option>').join('');
  return '<section class="page-head"><div><p class="eyebrow">Bills &amp; regular payments</p><h1>Never miss a bill</h1>' +
    '<p class="lede">Still to pay this month: <strong>' + esc(money(state, billsDueTotal(state))) + '</strong>. Mark bills paid as they leave the account.</p></div></section>' +
    '<div class="grid-2 wide-left"><article class="card"><h2>Monthly bills</h2><ul class="tx-list">' + rows + '</ul></article>' +
    '<article class="card"><h2>Add a bill</h2><form id="addBillForm" class="stack">' +
    '<label class="field"><span>Bill name</span><input name="name" required maxlength="60" placeholder="e.g. Home insurance"></label>' +
    '<label class="field"><span>Amount</span><input name="amount" required type="number" min="0.01" step="0.01" placeholder="0.00"></label>' +
    '<label class="field"><span>Due day of month</span><input name="dueDay" required type="number" min="1" max="31" step="1" value="15"></label>' +
    '<label class="field"><span>Category</span><select name="category">' + catOptions + '</select></label>' +
    '<p class="form-error" id="billError" role="alert"></p><button class="btn primary" type="submit">Add bill</button></form></article></div>';
}

export function reportsPage(state) {
  const totals = totalsFor(monthTransactions(state));
  const spent = spentByCategory(state);
  const series = monthlySeries(state);
  const rows = Object.entries(spent).sort((a, b) => b[1] - a[1]).map(([cat, value]) => {
    const pct = totals.expense > 0 ? Math.round((value / totals.expense) * 100) : 0;
    return '<tr><td><span class="tx-dot" style="background:' + categoryColor(cat) + '"></span> ' + esc(categoryLabel(cat)) +
      '</td><td>' + esc(money(state, value)) + '</td><td>' + pct + '%</td></tr>';
  }).join('');
  const insight = totals.balance >= 0
    ? 'The household is ahead by ' + money(state, totals.balance) + ' this month. Moving part of that to the emergency fund keeps the pace without cutting essentials.'
    : 'Spending is ahead of income by ' + money(state, -totals.balance) + ' this month. The largest categories below are the first place to look.';
  return '<section class="page-head"><div><p class="eyebrow">Reports · ' + esc(monthName(state.month)) +
    '</p><h1>Reports you can act on</h1><p class="lede">' + esc(insight) + '</p></div></section>' +
    '<div class="grid-2"><article class="card"><h2>Spending by category</h2>' + donutChart(spent, totals.expense, state.currency) +
    '</article><article class="card"><h2>Income vs spending</h2>' + monthlyBars(series) +
    '<p class="muted small">June to November. November reflects your live transactions.</p></article></div>' +
    '<article class="card"><h2>Category table</h2><div class="table-wrap"><table><thead><tr><th>Category</th><th>Spent</th><th>Share</th></tr></thead><tbody>' +
    rows + '</tbody></table></div></article>';
}

export function plannerPage(state) {
  const totals = totalsFor(monthTransactions(state));
  return '<section class="page-head"><div><p class="eyebrow">Planner</p><h1>Plan the next move</h1>' +
    '<p class="lede">Four small calculators, all working. Change a number and the answer updates as you type.</p></div></section>' +
    '<div class="planner-grid">' +
    '<article class="card"><h2>50 / 30 / 20 split</h2><p class="muted">A starting split for monthly income: needs, wants, saving.</p>' +
    '<label class="field"><span>Monthly income</span><input id="planIncome" type="number" min="0" step="10" value="' + Math.round(totals.income) + '"></label>' +
    '<ul class="plan-out"><li>Needs (50%) <strong id="planNeeds"></strong></li><li>Wants (30%) <strong id="planWants"></strong></li>' +
    '<li>Saving (20%) <strong id="planSaving"></strong></li></ul></article>' +
    '<article class="card"><h2>Emergency fund</h2><p class="muted">How much to hold for essential months.</p>' +
    '<label class="field"><span>Monthly essentials</span><input id="emMonthly" type="number" min="0" step="10" value="3200"></label>' +
    '<label class="field"><span>Months to cover</span><input id="emMonths" type="number" min="1" max="12" step="1" value="3"></label>' +
    '<p class="plan-big">Target: <strong id="emTarget"></strong></p><p class="muted small" id="emGap"></p></article>' +
    '<article class="card"><h2>Goal timeline</h2><p class="muted">When a savings goal is reached at a steady monthly amount.</p>' +
    '<label class="field"><span>Goal target</span><input id="goalTarget" type="number" min="1" step="10" value="3000"></label>' +
    '<label class="field"><span>Already saved</span><input id="goalSaved" type="number" min="0" step="10" value="1650"></label>' +
    '<label class="field"><span>Monthly amount</span><input id="goalMonthly" type="number" min="1" step="10" value="250"></label>' +
    '<p class="plan-big" id="goalResult"></p></article>' +
    '<article class="card"><h2>Debt payoff</h2><p class="muted">How long a debt takes at a steady monthly payment, interest included.</p>' +
    '<label class="field"><span>Balance owed</span><input id="debtBalance" type="number" min="0" step="10" value="1240"></label>' +
    '<label class="field"><span>Interest rate (APR %)</span><input id="debtApr" type="number" min="0" step="0.1" value="19.9"></label>' +
    '<label class="field"><span>Monthly payment</span><input id="debtPayment" type="number" min="1" step="5" value="120"></label>' +
    '<p class="plan-big" id="debtResult"></p><p class="muted small" id="debtInterest"></p></article></div>';
}

export function settingsPage(state) {
  const members = MEMBERS.map((m) => '<li class="mini-row"><span><strong>' + esc(m.name) + '</strong> · ' + esc(m.role) + '</span></li>').join('');
  return '<section class="page-head"><div><p class="eyebrow">Settings</p><h1>Household settings</h1>' +
    '<p class="lede">Name the home, choose the currency symbol, export your data, or start again from the sample household.</p></div></section>' +
    '<div class="grid-2"><article class="card"><h2>Household</h2><form id="settingsForm" class="stack">' +
    '<label class="field"><span>Household name</span><input name="householdName" required maxlength="60" value="' + esc(state.householdName) + '"></label>' +
    '<label class="field"><span>Currency symbol</span><select name="currency">' +
    ['$', '£', '€', 'Rp'].map((s) => '<option value="' + s + '"' + (state.currency === s ? ' selected' : '') + '>' + s + '</option>').join('') +
    '</select></label><button class="btn primary" type="submit">Save settings</button>' +
    '<p class="muted small" id="settingsSaved" role="status"></p></form>' +
    '<h3>People in this household</h3><ul class="mini-list">' + members + '</ul></article>' +
    '<article class="card"><h2>Your data</h2><p class="muted">NEST keeps data in this browser only. Export a copy, or reset to the sample household.</p>' +
    '<div class="stack"><button type="button" class="btn" data-action="export">Export data as JSON</button>' +
    '<button type="button" class="btn danger" data-action="reset">Reset to sample household</button>' +
    '<p class="muted small">Reset replaces transactions, budgets, goals and bills with the original sample figures.</p></div></article></div>';
}

export function wealthPage(state) {
  const assets = state.assets || [];
  const debts = state.debts || [];
  const assetRows = assets.map((a) =>
    '<li class="tx-row"><span class="tx-main"><strong>' + esc(a.name) + '</strong><small>Asset</small></span>' +
    '<span class="amt-in">' + esc(money(state, a.amount)) + '</span></li>').join('');
  const debtCards = debts.map((d) =>
    '<article class="card budget-card"><h3>' + esc(d.name) + '</h3><p class="muted">' + esc(d.note || '') +
    ' · ' + esc(d.apr) + '% APR · minimum ' + esc(money(state, d.minimum)) + '</p>' +
    '<p class="goal-figures"><strong>' + esc(money(state, d.balance)) + '</strong> owed</p>' +
    (d.balance > 0
      ? '<form class="inline-form" data-action-form="pay-debt" data-id="' + esc(d.id) + '">' +
        '<label class="field inline"><span>Payment</span><input name="amount" type="number" min="1" step="1" value="100"></label>' +
        '<button class="btn small primary" type="submit">Record payment</button></form>'
      : '<p class="pill">Paid off</p>') + '</article>').join('');
  return '<section class="page-head"><div><p class="eyebrow">Net worth &amp; debts</p><h1>What the household owns and owes</h1>' +
    '<p class="lede">Net worth is assets minus debts. Record a payment and the balance and net worth update at once.</p></div></section>' +
    '<div class="kpi-grid wealth-kpis">' +
    kpiCard('Assets', money(state, totalAssets(state)), assets.length + ' accounts', 'in') +
    kpiCard('Debts', money(state, totalDebt(state)), debts.length + ' debts', 'out') +
    kpiCard('Net worth', money(state, netWorth(state)), netWorth(state) >= 0 ? 'Ahead overall' : 'Debts ahead of assets', netWorth(state) >= 0 ? 'good' : 'bad') +
    '</div>' +
    '<div class="grid-2 wide-left"><article class="card"><h2>Assets</h2><ul class="tx-list">' + assetRows + '</ul></article>' +
    '<article class="card"><h2>Add a debt</h2><form id="addDebtForm" class="stack">' +
    '<label class="field"><span>Debt name</span><input name="name" required maxlength="60" placeholder="e.g. Store card"></label>' +
    '<label class="field"><span>Balance owed</span><input name="balance" required type="number" min="0.01" step="0.01" placeholder="0.00"></label>' +
    '<label class="field"><span>Interest rate (APR %)</span><input name="apr" type="number" min="0" step="0.1" value="0"></label>' +
    '<label class="field"><span>Minimum monthly payment</span><input name="minimum" type="number" min="0" step="1" value="0"></label>' +
    '<label class="field"><span>Note (optional)</span><input name="note" maxlength="80" placeholder="Anything to remember"></label>' +
    '<p class="form-error" id="debtError" role="alert"></p><button class="btn primary" type="submit">Add debt</button></form></article></div>' +
    '<h2 class="section-title">Debts</h2><div class="budget-grid">' + debtCards + '</div>';
}

export function missingPage() {
  return '<section class="page-head"><div><h1>Page not found</h1><p class="lede">That address is not part of NEST. <a href="#/">Return to the dashboard</a>.</p></div></section>';
}
