/* Tool: Couple Name Generator */
(function (root) {
  'use strict';

  function clean(s) { return String(s == null ? '' : s).trim().replace(/\s+/g, ' '); }
  function cap(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1).toLowerCase() : s; }
  function first(s) { return clean(s).split(' ')[0]; }
  var VOWELS = 'aeiou';

  // Blend two names at natural join points.
  function blends(a, b) {
    var res = [];
    a = a.toLowerCase(); b = b.toLowerCase();
    var ha = Math.ceil(a.length / 2), hb = Math.floor(b.length / 2);
    res.push(a.slice(0, ha) + b.slice(hb));
    res.push(b.slice(0, Math.ceil(b.length / 2)) + a.slice(Math.floor(a.length / 2)));
    res.push(a.slice(0, Math.min(3, a.length)) + b.slice(Math.max(b.length - 3, 0)));
    res.push(b.slice(0, Math.min(3, b.length)) + a.slice(Math.max(a.length - 3, 0)));
    // join at first vowel after first letter
    function vi(s) { for (var i = 1; i < s.length; i++) if (VOWELS.indexOf(s[i]) > -1) return i; return Math.ceil(s.length / 2); }
    res.push(a.slice(0, vi(a)) + b.slice(vi(b)));
    res.push(b.slice(0, vi(b)) + a.slice(vi(a)));
    res.push(a.slice(0, Math.max(a.length - 1, 1)) + b);
    res.push(a + b.slice(1));
    return res.map(cap).filter(function (x) { return x.length >= 3 && x.length <= 16; });
  }

  function generate(n1, n2) {
    n1 = clean(n1); n2 = clean(n2);
    if (!n1 || !n2) return { error: 'Please enter both names.' };
    if (n1.length > 30 || n2.length > 30) return { error: 'Each name must be 30 characters or fewer.' };
    var a = first(n1), b = first(n2);
    if (!/^[A-Za-zÀ-ɏ'\-]+$/.test(a) || !/^[A-Za-zÀ-ɏ'\-]+$/.test(b)) {
      return { error: 'Please use English letters only for names (no numbers or symbols).' };
    }
    if (a.toLowerCase() === b.toLowerCase()) return { error: 'Please enter two different names.' };
    var A = cap(a), B = cap(b);
    var ships = [];
    blends(a, b).forEach(function (s) { if (ships.indexOf(s) < 0) ships.push(s); });
    var out = [];
    ships.slice(0, 8).forEach(function (s) { out.push({ kind: 'Ship name', text: s }); });
    out.push({ kind: 'Pair', text: A + ' & ' + B });
    out.push({ kind: 'Pair', text: A + ' × ' + B });
    out.push({ kind: 'Pair', text: A + ' + ' + B + ' = Forever' });
    out.push({ kind: 'Pair', text: A + ' and ' + B + ' Forever' });
    out.push({ kind: 'Initials', text: A[0] + ' & ' + B[0] });
    out.push({ kind: 'Initials', text: A[0] + B[0] + ' Forever' });
    out.push({ kind: 'Hashtag', text: '#' + A + 'And' + B });
    out.push({ kind: 'Hashtag', text: '#' + (ships[0] || A + B) + 'Forever' });
    out.push({ kind: 'Team', text: 'Team ' + (ships[1] || ships[0] || A + B) });
    out.push({ kind: 'Cute', text: A + '’s ' + B + ' • ' + B + '’s ' + A });
    return { list: out };
  }

  var api = { generate: generate, blends: blends };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof document === 'undefined') return;

  document.addEventListener('DOMContentLoaded', function () {
    var TZ = root.TZ, n1 = TZ.$('#name1'), n2 = TZ.$('#name2'), out = TZ.$('#out'), current = [];
    var empty = '<div class="placeholder">Enter two names to see couple names.</div>';
    function run() {
      TZ.clearError();
      var r = generate(n1.value, n2.value);
      if (r.error) { TZ.error(r.error); out.innerHTML = empty; current = []; return; }
      current = r.list.map(function (x) { return x.text; });
      TZ.renderList(out, current);
    }
    TZ.$('#btn-generate').addEventListener('click', run);
    [n1, n2].forEach(function (i) { i.addEventListener('keydown', function (e) { if (e.key === 'Enter') run(); }); });
    TZ.bindActions({
      title: 'Couple Name Generator',
      getText: function () { return current.slice(0, 6).join('\n'); },
      reset: function () { n1.value = ''; n2.value = ''; current = []; out.innerHTML = empty; }
    });
  });
})(typeof window !== 'undefined' ? window : globalThis);
