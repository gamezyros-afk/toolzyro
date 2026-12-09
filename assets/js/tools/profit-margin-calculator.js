/* Tool: Profit Margin Calculator */
(function (root) {
  'use strict';

  function round2(n) { return Math.round((n + Number.EPSILON) * 100) / 100; }
  function num(v, label, opts) {
    opts = opts || {};
    if (v === '' || v == null) return { error: label + ' is required.' };
    var n = Number(v);
    if (!isFinite(n)) return { error: label + ' must be a valid number.' };
    if (n < 0) return { error: label + ' cannot be negative.' };
    if (!opts.allowZero && n === 0) return { error: label + ' must be greater than zero.' };
    if (n > 1e12) return { error: label + ' is too large.' };
    return { value: n };
  }

  function summarize(cost, price, qty, expenses) {
    var unitProfit = price - cost;
    var revenue = price * qty, totalCost = cost * qty + expenses, profit = revenue - totalCost;
    return {
      cost: round2(cost), price: round2(price), qty: qty, expenses: round2(expenses),
      unitProfit: round2(unitProfit),
      margin: round2(revenue ? profit / revenue * 100 : 0),
      markup: round2(totalCost ? profit / totalCost * 100 : 0),
      revenue: round2(revenue), totalCost: round2(totalCost), profit: round2(profit),
      status: profit > 0 ? 'profit' : profit < 0 ? 'loss' : 'break-even'
    };
  }

  function calculate(o) {
    var q = num(o.qty === '' || o.qty == null ? 1 : o.qty, 'Quantity'); if (q.error) return q;
    var e = num(o.expenses === '' || o.expenses == null ? 0 : o.expenses, 'Extra expenses', { allowZero: true }); if (e.error) return e;
    var qty = q.value, exp = e.value;
    if (o.mode === 'price') {
      var c = num(o.cost, 'Cost price'); if (c.error) return c;
      var m = num(o.margin, 'Desired margin', { allowZero: true }); if (m.error) return m;
      if (m.value >= 100) return { error: 'Desired margin must be below 100%.' };
      var perUnitCost = c.value + exp / qty;
      var price = perUnitCost / (1 - m.value / 100);
      var r = summarize(c.value, price, qty, exp); r.solved = 'Selling price needed: ' + round2(price); r.solvedValue = round2(price); r.mode = 'price'; return r;
    }
    if (o.mode === 'cost') {
      var p = num(o.price, 'Selling price'); if (p.error) return p;
      var m2 = num(o.margin, 'Desired margin', { allowZero: true }); if (m2.error) return m2;
      if (m2.value >= 100) return { error: 'Desired margin must be below 100%.' };
      var maxCost = p.value * (1 - m2.value / 100) - exp / qty;
      if (maxCost <= 0) return { error: 'This margin is not possible with the extra expenses entered. Reduce the margin or expenses.' };
      var r2 = summarize(maxCost, p.value, qty, exp); r2.solvedValue = round2(maxCost); r2.mode = 'cost'; return r2;
    }
    var c3 = num(o.cost, 'Cost price'); if (c3.error) return c3;
    var p3 = num(o.price, 'Selling price'); if (p3.error) return p3;
    var r3 = summarize(c3.value, p3.value, qty, exp); r3.mode = 'margin'; return r3;
  }

  var api = { calculate: calculate };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof document === 'undefined') return;

  document.addEventListener('DOMContentLoaded', function () {
    var TZ = root.TZ, out = TZ.$('#out'), last = null, mode = TZ.$('#mode');
    var empty = '<div class="placeholder">Enter your numbers to see profit, margin and markup.</div>';
    function toggle() {
      var m = mode.value;
      TZ.$('#cost-f').classList.toggle('hidden', m === 'cost');
      TZ.$('#price-f').classList.toggle('hidden', m === 'price');
      TZ.$('#margin-f').classList.toggle('hidden', m === 'margin');
    }
    mode.addEventListener('change', function () { toggle(); out.innerHTML = empty; last = null; });
    function s(l, v, big) { return '<div class="stat' + (big ? ' big' : '') + '"><small>' + l + '</small><b>' + v + '</b></div>'; }
    function run() {
      TZ.clearError();
      var r = calculate({ mode: mode.value, cost: TZ.$('#cost').value, price: TZ.$('#price').value, margin: TZ.$('#margin').value, qty: TZ.$('#qty').value, expenses: TZ.$('#expenses').value });
      if (r.error) { TZ.error(r.error); out.innerHTML = empty; last = null; return; }
      last = r;
      var h = '<div class="stats">';
      if (r.mode === 'price') h += s('Selling price needed (per unit)', TZ.inr(r.solvedValue), true);
      if (r.mode === 'cost') h += s('Maximum cost price (per unit)', TZ.inr(r.solvedValue), true);
      h += s('Profit margin', TZ.num(r.margin) + '%', r.mode === 'margin') + s('Markup', TZ.num(r.markup) + '%') +
        s('Profit per unit', TZ.inr(r.unitProfit)) + s('Total revenue', TZ.inr(r.revenue)) + s('Total cost', TZ.inr(r.totalCost)) +
        s('Total ' + (r.status === 'loss' ? 'loss' : 'profit'), TZ.inr(Math.abs(r.profit)), r.mode !== 'margin' ? false : false) + '</div>';
      var cls = r.status === 'loss' ? 'color:var(--red)' : r.status === 'profit' ? 'color:var(--green)' : 'color:var(--amber)';
      h += '<p style="margin-top:14px;' + cls + '"><strong>Status: ' + r.status.toUpperCase() + '</strong></p>';
      out.innerHTML = h;
    }
    TZ.$('#btn-generate').addEventListener('click', run);
    TZ.$$('input').forEach(function (i) { i.addEventListener('keydown', function (e) { if (e.key === 'Enter') run(); }); });
    toggle();
    TZ.bindActions({
      title: 'Profit Margin Calculator',
      getText: function () {
        if (!last) return '';
        return 'Profit Margin Report\nRevenue: ' + TZ.inr(last.revenue) + '\nTotal cost: ' + TZ.inr(last.totalCost) + '\n' + (last.status === 'loss' ? 'Loss: ' : 'Profit: ') + TZ.inr(Math.abs(last.profit)) + '\nMargin: ' + TZ.num(last.margin) + '%\nMarkup: ' + TZ.num(last.markup) + '%';
      },
      reset: function () { ['cost', 'price', 'margin', 'expenses'].forEach(function (i) { TZ.$('#' + i).value = ''; }); TZ.$('#qty').value = 1; mode.value = 'margin'; toggle(); last = null; out.innerHTML = empty; }
    });
  });
})(typeof window !== 'undefined' ? window : globalThis);
