// NEST state: one household record, saved in the browser when storage is available.
// Every total on every page is computed here from the same transactions, so pages agree.

import { SEED_TRANSACTIONS, SEED_BUDGETS, SEED_GOALS, SEED_BILLS, MONTHLY_HISTORY } from './data.js';

const STORAGE_KEY = 'nest-household-finance-v1';

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

export function seedState() {
  return {
    householdName: 'The Hartono Home',
    currency: '$',
    month: '2026-11',
    transactions: clone(SEED_TRANSACTIONS),
    budgets: clone(SEED_BUDGETS),
    goals: clone(SEED_GOALS),
    bills: clone(SEED_BILLS),
    nextId: 1000,
  };
}

export function loadState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.transactions) && Array.isArray(parsed.budgets)) return parsed;
    }
  } catch (err) {
    // Storage can be unavailable on some hosted pages; the site still works in memory.
  }
  return seedState();
}

export function saveState(state) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    // In-memory only for this visit; calculations are unaffected.
  }
}

export function resetState() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch (err) {
    // Nothing to clear when storage is unavailable.
  }
  return seedState();
}

export function money(state, value) {
  const sign = value < 0 ? '-' : '';
  const abs = Math.abs(value);
  const text = abs.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return sign + state.currency + text;
}

export function inMonth(date, month) {
  return typeof date === 'string' && date.slice(0, 7) === month;
}

export function monthTransactions(state) {
  return state.transactions.filter((t) => inMonth(t.date, state.month));
}

export function totalsFor(list) {
  let income = 0;
  let expense = 0;
  for (const t of list) {
    if (t.kind === 'income') income += Number(t.amount) || 0;
    else expense += Number(t.amount) || 0;
  }
  return { income, expense, balance: income - expense };
}

export function spentByCategory(state) {
  const map = {};
  for (const t of monthTransactions(state)) {
    if (t.kind !== 'expense') continue;
    map[t.category] = (map[t.category] || 0) + (Number(t.amount) || 0);
  }
  return map;
}

export function budgetRows(state) {
  const spent = spentByCategory(state);
  return state.budgets.map((b) => {
    const used = spent[b.category] || 0;
    const pct = b.limit > 0 ? Math.round((used / b.limit) * 100) : 0;
    return { category: b.category, limit: b.limit, used, left: b.limit - used, pct };
  });
}

export function savingsRate(state) {
  const totals = totalsFor(monthTransactions(state));
  if (totals.income <= 0) return 0;
  const saved = (spentByCategory(state).savings || 0);
  return Math.round((saved / totals.income) * 100);
}

export function dailyAverage(state) {
  const totals = totalsFor(monthTransactions(state));
  const days = 29;
  return totals.expense / days;
}

export function goalEta(goal) {
  const remaining = Math.max(0, goal.target - goal.saved);
  if (remaining === 0) return 'Reached';
  if (!goal.monthly || goal.monthly <= 0) return 'Set a monthly amount';
  const months = Math.ceil(remaining / goal.monthly);
  return months === 1 ? 'About 1 month' : 'About ' + months + ' months';
}

export function monthlySeries(state) {
  const series = MONTHLY_HISTORY.map((row) => ({ month: row.month, income: row.income, expense: row.expense }));
  const current = totalsFor(monthTransactions(state));
  const last = series[series.length - 1];
  if (last && last.month === state.month) {
    last.income = current.income;
    last.expense = current.expense;
  }
  return series;
}

export function topExpenses(state, count) {
  return monthTransactions(state)
    .filter((t) => t.kind === 'expense')
    .slice()
    .sort((a, b) => b.amount - a.amount)
    .slice(0, count);
}

export function upcomingBills(state) {
  return state.bills.slice().sort((a, b) => a.dueDay - b.dueDay);
}

export function billsDueTotal(state) {
  return state.bills.filter((b) => !b.paid).reduce((sum, b) => sum + (Number(b.amount) || 0), 0);
}

export function addTransaction(state, fields) {
  state.nextId += 1;
  const record = {
    id: 'tx' + state.nextId,
    date: fields.date,
    title: fields.title.trim(),
    category: fields.category,
    amount: Number(fields.amount),
    member: fields.member,
    kind: fields.kind,
    note: (fields.note || '').trim(),
  };
  state.transactions.push(record);
  state.transactions.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  return record;
}

export function removeTransaction(state, id) {
  state.transactions = state.transactions.filter((t) => t.id !== id);
}

export function setBudgetLimit(state, category, limit) {
  const row = state.budgets.find((b) => b.category === category);
  if (row) row.limit = Number(limit);
}

export function addToGoal(state, id, amount) {
  const goal = state.goals.find((g) => g.id === id);
  if (goal) goal.saved = Math.min(goal.target, goal.saved + Number(amount));
}

export function toggleBill(state, id) {
  const bill = state.bills.find((b) => b.id === id);
  if (bill) bill.paid = !bill.paid;
}

export function addBill(state, fields) {
  state.nextId += 1;
  state.bills.push({
    id: 'bill' + state.nextId,
    name: fields.name.trim(),
    amount: Number(fields.amount),
    dueDay: Number(fields.dueDay),
    category: fields.category,
    paid: false,
  });
}

export function planSplit(income) {
  const needs = income * 0.5;
  const wants = income * 0.3;
  const saving = income * 0.2;
  return { needs, wants, saving };
}

export function emergencyTarget(monthlyEssentials, months) {
  return monthlyEssentials * months;
}

export function monthsToGoal(target, saved, monthly) {
  const remaining = Math.max(0, target - saved);
  if (remaining === 0) return 0;
  if (!monthly || monthly <= 0) return null;
  return Math.ceil(remaining / monthly);
}
