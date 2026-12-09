/* Tool: Hashtag Generator */
(function (root) {
  'use strict';

  var SUFFIX = ['love', 'daily', 'life', 'tips', 'india', 'viral', 'trending', 'reels', 'official', 'vibes', 'goals', 'community', 'lover', 'world', 'gram', 'club', 'inspo', 'ideas', 'blogger', 'creator', 'motivation', 'explore', 'lifestyle', 'status', 'forever'];
  var PREFIX = ['best', 'top', 'my', 'insta', 'the', 'we', 'only', 'pure', 'real', 'happy'];
  var LIMITS = { instagram: 30, tiktok: 10, youtube: 15, twitter: 3, linkedin: 5 };

  function slug(w) { return String(w).toLowerCase().replace(/[^a-z0-9ऀ-ॿ]/g, ''); }

  function generate(input, platform, count) {
    var raw = String(input == null ? '' : input).trim();
    if (!raw) return { error: 'Please enter at least one keyword.' };
    if (raw.length > 120) return { error: 'Please keep your keywords under 120 characters.' };
    var words = raw.split(/[,\n]+/).map(function (w) { return w.trim(); }).filter(Boolean).slice(0, 5);
    var parts = [];
    words.forEach(function (w) { var s = slug(w.replace(/\s+/g, '')); if (s) parts.push({ phrase: s, words: w.split(/\s+/).map(slug).filter(Boolean) }); });
    if (!parts.length) return { error: 'Please use letters or numbers in your keywords.' };
    var max = LIMITS[platform] || 30;
    count = Math.min(Math.max(parseInt(count, 10) || max, 1), max);
    var list = [], seen = {};
    function add(t) {
      t = '#' + t;
      if (t.length > 2 && t.length <= 40 && !seen[t.toLowerCase()]) { seen[t.toLowerCase()] = 1; list.push(t); }
    }
    parts.forEach(function (p) { add(p.phrase); p.words.forEach(function (w) { if (w.length > 2) add(w); }); });
    parts.forEach(function (p) { SUFFIX.forEach(function (s) { add(p.phrase + s); }); });
    parts.forEach(function (p) { PREFIX.forEach(function (s) { add(s + p.phrase); }); });
    if (parts.length > 1) {
      for (var i = 0; i < parts.length; i++) for (var j = 0; j < parts.length; j++) if (i !== j) add(parts[i].phrase + parts[j].phrase);
    }
    // keep the primary keyword tags first, then rotate suffix tags for variety
    var head = list.slice(0, parts.length * 2);
    var rest = list.slice(parts.length * 2);
    var step = Math.max(1, Math.floor(rest.length / Math.max(count, 1)));
    var picked = [];
    for (var k = 0; k < rest.length && picked.length < count; k += step) picked.push(rest[k]);
    var final = head.concat(picked);
    var uniq = [];
    final.forEach(function (t) { if (uniq.indexOf(t) < 0) uniq.push(t); });
    var more = list.filter(function (t) { return uniq.indexOf(t) < 0; });
    while (uniq.length < count && more.length) uniq.push(more.shift());
    return { list: uniq.slice(0, count), max: max };
  }

  var api = { generate: generate, LIMITS: LIMITS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof document === 'undefined') return;

  document.addEventListener('DOMContentLoaded', function () {
    var TZ = root.TZ, out = TZ.$('#out'), current = [], platform = TZ.$('#platform'), count = TZ.$('#count');
    var empty = '<div class="placeholder">Your hashtags will appear here.</div>';
    function syncMax() { var m = LIMITS[platform.value]; count.max = m; if (+count.value > m) count.value = m; }
    platform.addEventListener('change', syncMax);
    function run() {
      TZ.clearError();
      var r = generate(TZ.$('#keywords').value, platform.value, count.value);
      if (r.error) { TZ.error(r.error); out.innerHTML = empty; current = []; return; }
      current = r.list;
      out.innerHTML = '<div class="pill-row" id="pills"></div><p class="hint" style="margin-top:12px">' + current.length + ' hashtags generated. Platform limit: ' + r.max + '.</p>';
      var wrap = TZ.$('#pills');
      current.forEach(function (t) {
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'chip'; b.textContent = t; b.title = 'Click to copy this hashtag';
        b.addEventListener('click', function () { TZ.copyWithToast(t); });
        wrap.appendChild(b);
      });
    }
    TZ.$('#btn-generate').addEventListener('click', run);
    TZ.$('#keywords').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); run(); } });
    TZ.bindActions({
      title: 'Hashtag Generator',
      getText: function () { return current.join(' '); },
      reset: function () { TZ.$('#keywords').value = ''; platform.value = 'instagram'; count.value = 30; syncMax(); current = []; out.innerHTML = empty; }
    });
  });
})(typeof window !== 'undefined' ? window : globalThis);
