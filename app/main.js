// NEST router and interactions. Hash routes keep every page reachable by a link,
// with no network request and no build step.

import { loadState, saveState, resetState, money, addTransaction, updateTransaction, removeTransaction, setBudgetLimit, addToGoal, toggleBill, addBill, addDebt, payDebt, planSplit, emergencyTarget, monthsToGoal, debtPayoff } from './store.js';
import { dashboardPage, transactionsPage, budgetsPage, goalsPage, billsPage, reportsPage, plannerPage, wealthPage, settingsPage, missingPage } from './views.js';

let state = loadState();
let txFilters = { kind: 'all', category: 'all', query: '' };
let editingTx = null;
let toastMessage = '';

const app = document.getElementById('app');
const navLinks = document.querySelectorAll('[data-nav]');

function currentRoute() {
  const hash = location.hash || '#/';
  if (hash === '#/' || hash === '#') return 'dashboard';
  if (hash.startsWith('#/transactions')) return 'transactions';
  if (hash.startsWith('#/budgets')) return 'budgets';
  if (hash.startsWith('#/goals')) return 'goals';
  if (hash.startsWith('#/bills')) return 'bills';
  if (hash.startsWith('#/reports')) return 'reports';
  if (hash.startsWith('#/planner')) return 'planner';
  if (hash.startsWith('#/wealth')) return 'wealth';
  if (hash.startsWith('#/settings')) return 'settings';
  return 'missing';
}

function render() {
  window.__shotReady = false;
  const route = currentRoute();
  let html = '';
  let title = 'NEST — Smart Household Finance';
  if (route === 'dashboard') html = dashboardPage(state);
  else if (route === 'transactions') { html = transactionsPage(state, txFilters, editingTx); title = 'Transactions | NEST'; }
  else if (route === 'budgets') { html = budgetsPage(state); title = 'Budgets | NEST'; }
  else if (route === 'goals') { html = goalsPage(state); title = 'Goals | NEST'; }
  else if (route === 'bills') { html = billsPage(state); title = 'Bills | NEST'; }
  else if (route === 'reports') { html = reportsPage(state); title = 'Reports | NEST'; }
  else if (route === 'planner') { html = plannerPage(state); title = 'Planner | NEST'; }
  else if (route === 'wealth') { html = wealthPage(state); title = 'Net worth & debts | NEST'; }
  else if (route === 'settings') { html = settingsPage(state); title = 'Settings | NEST'; }
  else html = missingPage();

  document.title = title;
  app.innerHTML = (toastMessage ? '<p class="toast" role="status">' + toastMessage + '</p>' : '') + html;
  toastMessage = '';
  navLinks.forEach((link) => {
    const active = link.getAttribute('data-nav') === route;
    link.classList.toggle('active', active);
    if (active) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  bindPage(route);
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

function refresh(message) {
  saveState(state);
  if (message) toastMessage = message;
  render();
}

function bindPage(route) {
  const monthSelect = document.getElementById('monthSelect');
  if (monthSelect) {
    monthSelect.addEventListener('change', () => {
      state.month = monthSelect.value;
      refresh();
    });
  }

  if (route === 'transactions') bindTransactions();
  if (route === 'budgets') bindBudgets();
  if (route === 'goals') bindGoals();
  if (route === 'bills') bindBills();
  if (route === 'planner') bindPlanner();
  if (route === 'wealth') bindWealth();
  if (route === 'settings') bindSettings();
}

function bindTransactions() {
  const filterForm = document.getElementById('filterForm');
  if (filterForm) {
    filterForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const data = new FormData(filterForm);
      txFilters = {
        kind: String(data.get('kind') || 'all'),
        category: String(data.get('category') || 'all'),
        query: String(data.get('query') || ''),
      };
      render();
    });
  }
  const addForm = document.getElementById('addTxForm');
  if (addForm) {
    addForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const data = new FormData(addForm);
      const error = document.getElementById('txError');
      const amount = Number(data.get('amount'));
      const title = String(data.get('title') || '').trim();
      if (!title) { error.textContent = 'Please give the transaction a title.'; return; }
      if (!amount || amount <= 0) { error.textContent = 'Please enter an amount above zero.'; return; }
      const fields = {
        title,
        amount,
        kind: String(data.get('kind')),
        category: String(data.get('category')),
        member: String(data.get('member')),
        date: String(data.get('date')),
        note: String(data.get('note') || ''),
      };
      if (editingTx) {
        updateTransaction(state, editingTx.id, fields);
        editingTx = null;
        refresh('Transaction updated.');
      } else {
        addTransaction(state, fields);
        txFilters = { kind: 'all', category: 'all', query: '' };
        refresh('Transaction added.');
      }
    });
  }
  app.querySelectorAll('[data-action="edit-tx"]').forEach((button) => {
    button.addEventListener('click', () => {
      editingTx = state.transactions.find((t) => t.id === button.getAttribute('data-id')) || null;
      render();
    });
  });
  const cancelEdit = app.querySelector('[data-action="cancel-edit"]');
  if (cancelEdit) {
    cancelEdit.addEventListener('click', () => {
      editingTx = null;
      render();
    });
  }
  app.querySelectorAll('[data-action="delete-tx"]').forEach((button) => {
    button.addEventListener('click', () => {
      if (editingTx && editingTx.id === button.getAttribute('data-id')) editingTx = null;
      removeTransaction(state, button.getAttribute('data-id'));
      refresh('Transaction deleted.');
    });
  });
}

function bindBudgets() {
  app.querySelectorAll('[data-action-form="budget"]').forEach((form) => {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const limit = Number(new FormData(form).get('limit'));
      if (limit > 0) {
        setBudgetLimit(state, form.getAttribute('data-category'), limit);
        refresh('Budget limit saved.');
      }
    });
  });
}

function bindGoals() {
  app.querySelectorAll('[data-action-form="goal"]').forEach((form) => {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const amount = Number(new FormData(form).get('amount'));
      if (amount > 0) {
        addToGoal(state, form.getAttribute('data-id'), amount);
        refresh('Added to goal.');
      }
    });
  });
}

function bindBills() {
  app.querySelectorAll('[data-action="toggle-bill"]').forEach((button) => {
    button.addEventListener('click', () => {
      toggleBill(state, button.getAttribute('data-id'));
      refresh();
    });
  });
  const addForm = document.getElementById('addBillForm');
  if (addForm) {
    addForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const data = new FormData(addForm);
      const error = document.getElementById('billError');
      const amount = Number(data.get('amount'));
      const dueDay = Number(data.get('dueDay'));
      if (!String(data.get('name') || '').trim()) { error.textContent = 'Please name the bill.'; return; }
      if (!amount || amount <= 0) { error.textContent = 'Please enter an amount above zero.'; return; }
      if (!dueDay || dueDay < 1 || dueDay > 31) { error.textContent = 'Due day must be between 1 and 31.'; return; }
      addBill(state, {
        name: String(data.get('name')),
        amount,
        dueDay,
        category: String(data.get('category')),
      });
      refresh();
    });
  }
}

function bindPlanner() {
  const incomeInput = document.getElementById('planIncome');
  const needsOut = document.getElementById('planNeeds');
  const wantsOut = document.getElementById('planWants');
  const savingOut = document.getElementById('planSaving');
  function updateSplit() {
    const split = planSplit(Number(incomeInput.value) || 0);
    needsOut.textContent = money(state, split.needs);
    wantsOut.textContent = money(state, split.wants);
    savingOut.textContent = money(state, split.saving);
  }
  if (incomeInput) { incomeInput.addEventListener('input', updateSplit); updateSplit(); }

  const emMonthly = document.getElementById('emMonthly');
  const emMonths = document.getElementById('emMonths');
  const emTarget = document.getElementById('emTarget');
  const emGap = document.getElementById('emGap');
  function updateEmergency() {
    const target = emergencyTarget(Number(emMonthly.value) || 0, Number(emMonths.value) || 0);
    emTarget.textContent = money(state, target);
    const current = state.goals[0] ? state.goals[0].saved : 0;
    const gap = target - current;
    emGap.textContent = gap > 0
      ? 'Your emergency fund holds ' + money(state, current) + ', so ' + money(state, gap) + ' to go.'
      : 'Your emergency fund already covers this target.';
  }
  if (emMonthly) { emMonthly.addEventListener('input', updateEmergency); emMonths.addEventListener('input', updateEmergency); updateEmergency(); }

  const goalTarget = document.getElementById('goalTarget');
  const goalSaved = document.getElementById('goalSaved');
  const goalMonthly = document.getElementById('goalMonthly');
  const goalResult = document.getElementById('goalResult');
  function updateGoal() {
    const months = monthsToGoal(Number(goalTarget.value) || 0, Number(goalSaved.value) || 0, Number(goalMonthly.value) || 0);
    if (months === 0) goalResult.textContent = 'Goal already reached.';
    else if (months === null) goalResult.textContent = 'Enter a monthly amount above zero.';
    else goalResult.textContent = 'Reached in about ' + months + (months === 1 ? ' month.' : ' months.');
  }
  if (goalTarget) {
    [goalTarget, goalSaved, goalMonthly].forEach((el) => el.addEventListener('input', updateGoal));
    updateGoal();
  }

  const debtBalance = document.getElementById('debtBalance');
  const debtApr = document.getElementById('debtApr');
  const debtPayment = document.getElementById('debtPayment');
  const debtResult = document.getElementById('debtResult');
  const debtInterest = document.getElementById('debtInterest');
  function updateDebt() {
    const result = debtPayoff(Number(debtBalance.value) || 0, Number(debtApr.value) || 0, Number(debtPayment.value) || 0);
    if (!result) {
      debtResult.textContent = 'Payment does not cover the interest.';
      debtInterest.textContent = 'Increase the monthly payment to make progress.';
      return;
    }
    if (result.months === 0) {
      debtResult.textContent = 'Debt already cleared.';
      debtInterest.textContent = '';
      return;
    }
    debtResult.textContent = 'Debt-free in about ' + result.months + (result.months === 1 ? ' month.' : ' months.');
    debtInterest.textContent = 'Interest along the way: about ' + money(state, result.interest) + '.';
  }
  if (debtBalance) {
    [debtBalance, debtApr, debtPayment].forEach((el) => el.addEventListener('input', updateDebt));
    updateDebt();
  }
}

function bindWealth() {
  app.querySelectorAll('[data-action-form="pay-debt"]').forEach((form) => {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const amount = Number(new FormData(form).get('amount'));
      if (amount > 0) {
        payDebt(state, form.getAttribute('data-id'), amount);
        refresh('Payment recorded.');
      }
    });
  });
  const addForm = document.getElementById('addDebtForm');
  if (addForm) {
    addForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const data = new FormData(addForm);
      const error = document.getElementById('debtError');
      const balance = Number(data.get('balance'));
      if (!String(data.get('name') || '').trim()) { error.textContent = 'Please name the debt.'; return; }
      if (!balance || balance <= 0) { error.textContent = 'Please enter a balance above zero.'; return; }
      addDebt(state, {
        name: String(data.get('name')),
        balance,
        apr: Number(data.get('apr')) || 0,
        minimum: Number(data.get('minimum')) || 0,
        note: String(data.get('note') || ''),
      });
      refresh('Debt added.');
    });
  }
}

function bindSettings() {
  const form = document.getElementById('settingsForm');
  if (form) {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const data = new FormData(form);
      state.householdName = String(data.get('householdName') || '').trim() || state.householdName;
      state.currency = String(data.get('currency') || '$');
      saveState(state);
      render();
      const saved = document.getElementById('settingsSaved');
      if (saved) saved.textContent = 'Settings saved.';
    });
  }
  const exportBtn = app.querySelector('[data-action="export"]');
  if (exportBtn) {
    exportBtn.addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'nest-household-data.json';
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    });
  }
  const resetBtn = app.querySelector('[data-action="reset"]');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      state = resetState();
      txFilters = { kind: 'all', category: 'all', query: '' };
      saveState(state);
      location.hash = '#/';
      render();
    });
  }
}

window.addEventListener('hashchange', render);
render();
