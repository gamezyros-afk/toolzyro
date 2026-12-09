/* Tool: GST Calculator (India). Rates are user selectable; verify against the official GST notifications. */
(function (root) {
  'use strict';

  function round2(n) { return Math.round((n + Number.EPSILON) * 100) / 100; }

  function calculate(o) {
    var amount = Number(o.amount), rate = Number(o.rate);
    if (o.amount === '' || o.amount == null || !isFinite(amount)) return { error: 'Please enter a valid amount.' };
    if (amount < 0) return { error: 'Amount cannot be negative.' };
    if (amount > 1e12) return { error: 'Amount is too large.' };
    if (o.rate === '' || o.rate == null || !isFinite(rate)) return { error: 'Please select or enter a GST rate.' };
    if (rate < 0 || rate > 100) return { error: 'GST rate must be between 0 and 100.' };
    var base, gst, total;
    if (o.mode === 'inclusive') {
      total = amount; base = amount * 100 / (100 + rate); gst = total - base;
    } else {
      base = amount; gst = amount * rate / 100; total = base + gst;
    }
    base = round2(base); gst = round2(gst); total = round2(total);
    var r = { mode: o.mode === 'inclusive' ? 'inclusive' : 'exclusive', rate: rate, base: base, gst: gst, total: total, supply: o.supply === 'inter' ? 'inter' : 'intra' };
    if (r.supply === 'inter') { r.igst = gst; }
    else { r.cgst = round2(gst / 2); r.sgst = round2(gst - r.cgst); }
    return r;
  }

  var api = { calculate: calculate };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof document === 'undefined') return;

  document.addEventListener('DOMContentLoaded', function () {
    var TZ = root.TZ, out = TZ.$('#out'), last = null;
    var empty = '<div class="placeholder">Enter an amount and choose a GST rate.</div>';
    var rateSel = TZ.$('#rate'), custom = TZ.$('#custom-rate');
    rateSel.addEventListener('change', function () { TZ.$('#custom-wrap').classList.toggle('hidden', rateSel.value !== 'custom'); });
    function rate() { return rateSel.value === 'custom' ? custom.value : rateSel.value; }
    function row(l, v, big) { return '<div class="stat' + (big ? ' big' : '') + '"><small>' + l + '</small><b>' + v + '</b></div>'; }
    function run() {
      TZ.clearError();
      var r = calculate({ amount: TZ.$('#amount').value, rate: rate(), mode: TZ.$('#mode').value, supply: TZ.$('#supply').value });
      if (r.error) { TZ.error(r.error); out.innerHTML = empty; last = null; return; }
      last = r;
      var h = '<div class="stats">' + row('Net amount (before GST)', TZ.inr(r.base)) + row('GST @ ' + r.rate + '%', TZ.inr(r.gst));
      if (r.supply === 'inter') h += row('IGST', TZ.inr(r.igst));
      else h += row('CGST (' + (r.rate / 2) + '%)', TZ.inr(r.cgst)) + row('SGST/UTGST (' + (r.rate / 2) + '%)', TZ.inr(r.sgst));
      h += row('Total amount (with GST)', TZ.inr(r.total), true) + '</div>';
      out.innerHTML = h;
    }
    TZ.$('#btn-generate').addEventListener('click', run);
    ['amount', 'custom-rate'].forEach(function (id) { TZ.$('#' + id).addEventListener('keydown', function (e) { if (e.key === 'Enter') run(); }); });
    TZ.bindActions({
      title: 'GST Calculator',
      getText: function () {
        if (!last) return '';
        var s = 'GST Calculation (' + last.rate + '%, ' + (last.mode === 'inclusive' ? 'GST included' : 'GST added') + ')\nNet amount: ' + TZ.inr(last.base) + '\nGST: ' + TZ.inr(last.gst);
        s += last.supply === 'inter' ? '\nIGST: ' + TZ.inr(last.igst) : '\nCGST: ' + TZ.inr(last.cgst) + '\nSGST: ' + TZ.inr(last.sgst);
        return s + '\nTotal: ' + TZ.inr(last.total);
      },
      reset: function () { TZ.$('#amount').value = ''; rateSel.value = '18'; custom.value = ''; TZ.$('#custom-wrap').classList.add('hidden'); TZ.$('#mode').value = 'exclusive'; TZ.$('#supply').value = 'intra'; last = null; out.innerHTML = empty; }
    });
  });
})(typeof window !== 'undefined' ? window : globalThis);
