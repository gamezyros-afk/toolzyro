/* Tool: Friendship Compatibility Calculator (entertainment only, deterministic per name pair) */
(function (root) {
  'use strict';

  function norm(s) { return String(s == null ? '' : s).trim().replace(/\s+/g, ' ').toLowerCase(); }
  function hash(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    return h >>> 0;
  }
  function band(score) {
    if (score >= 90) return { label: 'Soulmate-level besties', text: 'You two click almost instantly. Keep making memories, this friendship is rare.' };
    if (score >= 78) return { label: 'Best friends material', text: 'Strong trust, lots of laughs and easy understanding. A friendship worth celebrating.' };
    if (score >= 65) return { label: 'Great friends', text: 'A solid bond. A little more time together will make it even stronger.' };
    if (score >= 52) return { label: 'Good buddies', text: 'You get along well. Shared plans and honest chats will deepen the bond.' };
    return { label: 'Growing friendship', text: 'Every great friendship starts somewhere. Spend time together and see where it goes.' };
  }

  function calculate(a, b, opts) {
    var A = norm(a), B = norm(b);
    if (!A || !B) return { error: 'Please enter both names.' };
    if (A.length > 40 || B.length > 40) return { error: 'Names must be 40 characters or fewer.' };
    if (A === B) return { error: 'Please enter two different names.' };
    var key = [A, B].sort().join('|');
    var base = hash(key);
    function part(salt) { return 45 + (hash(key + salt) % 55); } // 45..99
    var overall = 48 + (base % 52); // 48..99
    var parts = [
      { name: 'Trust', value: part('trust') },
      { name: 'Fun together', value: part('fun') },
      { name: 'Loyalty', value: part('loyal') },
      { name: 'Understanding', value: part('under') }
    ];
    var b2 = band(overall);
    return { score: overall, parts: parts, label: b2.label, message: b2.text, a: String(a).trim(), b: String(b).trim() };
  }

  var api = { calculate: calculate, band: band };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof document === 'undefined') return;

  document.addEventListener('DOMContentLoaded', function () {
    var TZ = root.TZ, n1 = TZ.$('#name1'), n2 = TZ.$('#name2'), out = TZ.$('#out'), last = null;
    var empty = '<div class="placeholder">Enter two names to check your friendship score.</div>';
    function show(r) {
      var h = '<div class="score grad-text" aria-live="polite">' + r.score + '%</div>' +
        '<div class="meter" role="progressbar" aria-valuenow="' + r.score + '" aria-valuemin="0" aria-valuemax="100"><i id="bar"></i></div>' +
        '<h3 style="text-align:center">' + TZ.esc(r.label) + '</h3><p style="text-align:center">' + TZ.esc(r.message) + '</p><div class="stats">';
      r.parts.forEach(function (p) {
        h += '<div class="stat"><small>' + p.name + '</small><b>' + p.value + '%</b><div class="meter" style="margin:8px 0 0"><i style="width:' + p.value + '%"></i></div></div>';
      });
      out.innerHTML = h + '</div>';
      requestAnimationFrame(function () { var b = TZ.$('#bar'); if (b) b.style.width = r.score + '%'; });
    }
    function run() {
      TZ.clearError();
      var r = calculate(n1.value, n2.value);
      if (r.error) { TZ.error(r.error); out.innerHTML = empty; last = null; return; }
      last = r; show(r);
    }
    TZ.$('#btn-generate').addEventListener('click', run);
    [n1, n2].forEach(function (i) { i.addEventListener('keydown', function (e) { if (e.key === 'Enter') run(); }); });
    TZ.bindActions({
      title: 'Friendship Compatibility Calculator',
      getText: function () {
        return last ? last.a + ' & ' + last.b + ' friendship score: ' + last.score + '% (' + last.label + ')' : '';
      },
      reset: function () { n1.value = ''; n2.value = ''; last = null; out.innerHTML = empty; }
    });
  });
})(typeof window !== 'undefined' ? window : globalThis);
