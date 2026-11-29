// NEST sample household data. Realistic figures for a two-earner home in November 2026,
// with October history so month switching and reports have something true to show.

export const CATEGORIES = [
  { id: 'housing', label: 'Housing', color: '#147a7a' },
  { id: 'groceries', label: 'Groceries', color: '#1f8a5b' },
  { id: 'transport', label: 'Transport', color: '#e9a23b' },
  { id: 'utilities', label: 'Utilities', color: '#5b8def' },
  { id: 'health', label: 'Health', color: '#c75146' },
  { id: 'kids', label: 'Kids & school', color: '#8a6bc9' },
  { id: 'dining', label: 'Eating out', color: '#d97b4f' },
  { id: 'fun', label: 'Fun & leisure', color: '#2aa198' },
  { id: 'savings', label: 'Savings', color: '#0f3d3e' },
  { id: 'other', label: 'Other', color: '#8a948f' },
];

export const MEMBERS = [
  { id: 'maya', name: 'Maya', role: 'Main earner' },
  { id: 'daniel', name: 'Daniel', role: 'Second earner' },
  { id: 'sari', name: 'Sari', role: 'Household help' },
];

let seq = 0;
function tx(date, title, category, amount, member, kind, note) {
  seq += 1;
  return { id: 'tx' + seq, date, title, category, amount, member, kind, note: note || '' };
}

export const SEED_TRANSACTIONS = [
  tx('2026-11-01', 'Monthly salary — Maya', 'other', 4200, 'maya', 'income', 'Paid on the 1st'),
  tx('2026-11-01', 'Monthly salary — Daniel', 'other', 2650, 'daniel', 'income', 'Paid on the 1st'),
  tx('2026-11-02', 'Rent — Maple Street flat', 'housing', 1650, 'maya', 'expense', 'Standing order'),
  tx('2026-11-03', 'Weekly groceries — market & store', 'groceries', 186.4, 'maya', 'expense', 'Week 1'),
  tx('2026-11-04', 'Electricity bill', 'utilities', 92.3, 'daniel', 'expense', 'October usage'),
  tx('2026-11-05', 'Water bill', 'utilities', 38.5, 'daniel', 'expense', ''),
  tx('2026-11-06', 'Bus passes — family', 'transport', 96, 'maya', 'expense', 'Monthly passes'),
  tx('2026-11-07', 'School lunch top-up', 'kids', 60, 'maya', 'expense', 'Two children'),
  tx('2026-11-08', 'Pharmacy — vitamins & care', 'health', 34.8, 'daniel', 'expense', ''),
  tx('2026-11-09', 'Groceries — top-up shop', 'groceries', 74.2, 'sari', 'expense', 'Midweek'),
  tx('2026-11-10', 'Internet — fibre plan', 'utilities', 54.99, 'maya', 'expense', 'Monthly'),
  tx('2026-11-11', 'Fuel — car', 'transport', 68.5, 'daniel', 'expense', 'Full tank'),
  tx('2026-11-12', 'Family dinner out', 'dining', 82, 'maya', 'expense', 'Birthday treat'),
  tx('2026-11-13', 'Transfer to emergency fund', 'savings', 400, 'maya', 'expense', 'Monthly saving'),
  tx('2026-11-14', 'Groceries — weekly shop', 'groceries', 192.6, 'maya', 'expense', 'Week 2'),
  tx('2026-11-15', 'Freelance design payment', 'other', 450, 'daniel', 'income', 'Side project'),
  tx('2026-11-16', 'Kids shoes', 'kids', 58.9, 'maya', 'expense', 'School shoes'),
  tx('2026-11-17', 'Mobile phones — family plan', 'utilities', 72, 'daniel', 'expense', 'Three lines'),
  tx('2026-11-18', 'Cinema tickets', 'fun', 36, 'daniel', 'expense', 'Weekend film'),
  tx('2026-11-19', 'Groceries — weekly shop', 'groceries', 178.3, 'sari', 'expense', 'Week 3'),
  tx('2026-11-20', 'Dentist check-up', 'health', 85, 'maya', 'expense', 'Routine check'),
  tx('2026-11-21', 'Home repairs — tap & seal', 'housing', 64.5, 'daniel', 'expense', 'Plumber visit'),
  tx('2026-11-22', 'Takeaway night', 'dining', 47.6, 'maya', 'expense', 'Friday treat'),
  tx('2026-11-23', 'Books & stationery', 'kids', 29.4, 'maya', 'expense', 'School project'),
  tx('2026-11-24', 'Groceries — weekly shop', 'groceries', 201.1, 'maya', 'expense', 'Week 4'),
  tx('2026-11-25', 'Gym memberships', 'health', 70, 'daniel', 'expense', 'Two adults'),
  tx('2026-11-26', 'Car insurance instalment', 'transport', 118, 'maya', 'expense', 'Monthly'),
  tx('2026-11-27', 'Streaming & music', 'fun', 24.98, 'daniel', 'expense', 'Family plans'),
  tx('2026-11-28', 'Transfer to holiday goal', 'savings', 250, 'daniel', 'expense', 'Holiday fund'),
  tx('2026-11-29', 'Market vegetables & fruit', 'groceries', 42.7, 'sari', 'expense', 'Fresh market'),
  tx('2026-10-01', 'Monthly salary — Maya', 'other', 4200, 'maya', 'income', ''),
  tx('2026-10-01', 'Monthly salary — Daniel', 'other', 2650, 'daniel', 'income', ''),
  tx('2026-10-02', 'Rent — Maple Street flat', 'housing', 1650, 'maya', 'expense', ''),
  tx('2026-10-10', 'Groceries — October total shops', 'groceries', 812.5, 'maya', 'expense', 'Four shops'),
  tx('2026-10-14', 'Electricity & water', 'utilities', 128.4, 'daniel', 'expense', ''),
  tx('2026-10-18', 'Transport — passes & fuel', 'transport', 284.2, 'daniel', 'expense', ''),
  tx('2026-10-20', 'Transfer to emergency fund', 'savings', 400, 'maya', 'expense', ''),
  tx('2026-10-24', 'Eating out — October', 'dining', 156.8, 'maya', 'expense', ''),
  tx('2026-10-27', 'Health — October', 'health', 112.3, 'maya', 'expense', ''),
];

export const SEED_BUDGETS = [
  { category: 'housing', limit: 1750 },
  { category: 'groceries', limit: 900 },
  { category: 'transport', limit: 350 },
  { category: 'utilities', limit: 320 },
  { category: 'health', limit: 220 },
  { category: 'kids', limit: 220 },
  { category: 'dining', limit: 180 },
  { category: 'fun', limit: 150 },
  { category: 'savings', limit: 700 },
  { category: 'other', limit: 150 },
];

export const SEED_GOALS = [
  { id: 'goal-emergency', name: 'Emergency fund', target: 12000, saved: 7400, monthly: 400, deadline: '2027-06-30', note: 'Three months of essentials' },
  { id: 'goal-holiday', name: 'Family holiday — coast trip', target: 3000, saved: 1650, monthly: 250, deadline: '2027-03-15', note: 'Train, stay and food' },
  { id: 'goal-bike', name: 'Kids bikes', target: 600, saved: 210, monthly: 60, deadline: '2027-02-01', note: 'Two bikes, helmets included' },
];

export const SEED_BILLS = [
  { id: 'bill-rent', name: 'Rent', amount: 1650, dueDay: 2, category: 'housing', paid: true },
  { id: 'bill-electric', name: 'Electricity', amount: 92.3, dueDay: 4, category: 'utilities', paid: true },
  { id: 'bill-internet', name: 'Internet', amount: 54.99, dueDay: 10, category: 'utilities', paid: true },
  { id: 'bill-phones', name: 'Mobile phones', amount: 72, dueDay: 17, category: 'utilities', paid: true },
  { id: 'bill-insurance', name: 'Car insurance', amount: 118, dueDay: 26, category: 'transport', paid: true },
  { id: 'bill-water', name: 'Water', amount: 38.5, dueDay: 5, category: 'utilities', paid: true },
  { id: 'bill-gym', name: 'Gym', amount: 70, dueDay: 25, category: 'health', paid: false },
  { id: 'bill-stream', name: 'Streaming & music', amount: 24.98, dueDay: 27, category: 'fun', paid: false },
];

export const SEED_DEBTS = [
  { id: 'debt-card', name: 'Credit card', balance: 1240, apr: 19.9, minimum: 45, note: 'Groceries & travel card' },
  { id: 'debt-loan', name: 'Home improvement loan', balance: 3600, apr: 7.5, minimum: 120, note: 'Kitchen repairs, 2025' },
];

export const SEED_ASSETS = [
  { id: 'asset-checking', name: 'Everyday account', amount: 2850 },
  { id: 'asset-savings', name: 'Savings account', amount: 9400 },
  { id: 'asset-cash', name: 'Cash at home', amount: 180 },
];

export const MONTHLY_HISTORY = [
  { month: '2026-06', income: 6850, expense: 5120 },
  { month: '2026-07', income: 6850, expense: 4985 },
  { month: '2026-08', income: 7100, expense: 5340 },
  { month: '2026-09', income: 6850, expense: 5215 },
  { month: '2026-10', income: 6850, expense: 3944.2 },
  { month: '2026-11', income: 7300, expense: 0 },
];

export function categoryLabel(id) {
  const found = CATEGORIES.find((c) => c.id === id);
  return found ? found.label : 'Other';
}

export function categoryColor(id) {
  const found = CATEGORIES.find((c) => c.id === id);
  return found ? found.color : '#8a948f';
}

export function memberName(id) {
  const found = MEMBERS.find((m) => m.id === id);
  return found ? found.name : id;
}
