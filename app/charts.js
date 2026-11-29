// NEST charts: small inline SVG built from live totals. No library, no network.

import { categoryColor, categoryLabel } from './data.js';

function esc(text) {
  return String(text).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
}

export function donutChart(spentMap, totalExpense, currency) {
  const entries = Object.entries(spentMap).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]);
  if (entries.length === 0 || totalExpense <= 0) {
    return '<p class="empty-note">No spending recorded this month yet.</p>';
  }
  const radius = 70;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;
  const slices = entries.map(([cat, value]) => {
    const share = value / totalExpense;
    const dash = Math.max(0, share * circumference - 2);
    const slice = '<circle cx="90" cy="90" r="' + radius + '" fill="none" stroke="' + categoryColor(cat) +
      '" stroke-width="26" stroke-dasharray="' + dash.toFixed(1) + ' ' + circumference.toFixed(1) +
      '" stroke-dashoffset="' + (-offset).toFixed(1) + '" transform="rotate(-90 90 90)"><title>' +
      esc(categoryLabel(cat)) + '</title></circle>';
    offset += share * circumference;
    return slice;
  }).join('');
  const legend = entries.slice(0, 6).map(([cat, value]) => {
    const pct = Math.round((value / totalExpense) * 100);
    return '<li><span class="dot" style="background:' + categoryColor(cat) + '"></span>' +
      esc(categoryLabel(cat)) + ' <strong>' + pct + '%</strong></li>';
  }).join('');
  return '<div class="chart-flex"><svg class="donut" viewBox="0 0 180 180" role="img" aria-label="Spending by category">' +
    slices + '<text x="90" y="86" text-anchor="middle" class="donut-big">' + esc(currency) +
    Math.round(totalExpense).toLocaleString('en-US') + '</text><text x="90" y="106" text-anchor="middle" class="donut-small">spent</text></svg>' +
    '<ul class="legend">' + legend + '</ul></div>';
}

export function monthlyBars(series) {
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const max = Math.max(1, ...series.map((r) => Math.max(r.income, r.expense)));
  const bars = series.map((row) => {
    const incomeH = Math.round((row.income / max) * 120);
    const expenseH = Math.round((row.expense / max) * 120);
    const label = monthNames[Number(row.month.slice(5)) - 1] || row.month.slice(5);
    return '<div class="bar-group"><div class="bars"><span class="bar income" style="height:' + incomeH +
      'px" title="Income ' + row.income + '"></span><span class="bar expense" style="height:' + expenseH +
      'px" title="Spending ' + row.expense + '"></span></div><span class="bar-label">' + esc(label) + '</span></div>';
  }).join('');
  return '<div class="bar-chart">' + bars + '</div><p class="chart-key"><span class="dot income-dot"></span>Income <span class="dot expense-dot"></span>Spending</p>';
}

export function progressBar(pct, tone) {
  const width = Math.max(0, Math.min(100, pct));
  const cls = tone || (pct > 100 ? 'over' : pct >= 85 ? 'warn' : 'ok');
  return '<div class="progress" role="progressbar" aria-valuenow="' + pct + '" aria-valuemin="0" aria-valuemax="100">' +
    '<span class="progress-fill ' + cls + '" style="width:' + width + '%"></span></div>';
}

export function sparkline(values) {
  if (!values.length) return '';
  const max = Math.max(...values, 1);
  const points = values.map((v, i) => {
    const x = Math.round((i / Math.max(1, values.length - 1)) * 260);
    const y = Math.round(64 - (v / max) * 56);
    return x + ',' + y;
  }).join(' ');
  return '<svg class="spark" viewBox="0 0 260 68" role="img" aria-label="Spending trend"><polyline points="' +
    points + '" fill="none" stroke="#147a7a" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/></svg>';
}
