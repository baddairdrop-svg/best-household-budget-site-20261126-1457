// NEST router and interactions. Hash routes keep every page reachable by a link,
// with no network request and no build step.

import { loadState, saveState, resetState, money, addTransaction, removeTransaction, setBudgetLimit, addToGoal, toggleBill, addBill, planSplit, emergencyTarget, monthsToGoal } from './store.js';
import { dashboardPage, transactionsPage, budgetsPage, goalsPage, billsPage, reportsPage, plannerPage, settingsPage, missingPage } from './views.js';

let state = loadState();
let txFilters = { kind: 'all', category: 'all', query: '' };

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
  if (hash.startsWith('#/settings')) return 'settings';
  return 'missing';
}

function render() {
  window.__shotReady = false;
  const route = currentRoute();
  let html = '';
  let title = 'NEST — Smart Household Finance';
  if (route === 'dashboard') html = dashboardPage(state);
  else if (route === 'transactions') { html = transactionsPage(state, txFilters); title = 'Transactions | NEST'; }
  else if (route === 'budgets') { html = budgetsPage(state); title = 'Budgets | NEST'; }
  else if (route === 'goals') { html = goalsPage(state); title = 'Goals | NEST'; }
  else if (route === 'bills') { html = billsPage(state); title = 'Bills | NEST'; }
  else if (route === 'reports') { html = reportsPage(state); title = 'Reports | NEST'; }
  else if (route === 'planner') { html = plannerPage(state); title = 'Planner | NEST'; }
  else if (route === 'settings') { html = settingsPage(state); title = 'Settings | NEST'; }
  else html = missingPage();

  document.title = title;
  app.innerHTML = html;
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

function refresh() {
  saveState(state);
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
      addTransaction(state, {
        title,
        amount,
        kind: String(data.get('kind')),
        category: String(data.get('category')),
        member: String(data.get('member')),
        date: String(data.get('date')),
        note: String(data.get('note') || ''),
      });
      txFilters = { kind: 'all', category: 'all', query: '' };
      refresh();
    });
  }
  app.querySelectorAll('[data-action="delete-tx"]').forEach((button) => {
    button.addEventListener('click', () => {
      removeTransaction(state, button.getAttribute('data-id'));
      refresh();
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
        refresh();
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
        refresh();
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
