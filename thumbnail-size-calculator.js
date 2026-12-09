/* Tool: Thumbnail Size Calculator */
(function (root) {
  'use strict';

  var PRESETS = {
    youtube: { name: 'YouTube Thumbnail', w: 1280, h: 720, max: '2 MB', fmt: 'JPG, PNG, GIF', note: 'Keep important text away from the bottom-right corner where the video duration appears.' },
    'youtube-shorts': { name: 'YouTube Shorts Cover', w: 1080, h: 1920, max: '2 MB', fmt: 'JPG, PNG', note: 'Vertical 9:16. Keep key elements in the centre safe area.' },
    'instagram-reel': { name: 'Instagram Reel Cover', w: 1080, h: 1920, max: '30 MB', fmt: 'JPG, PNG', note: 'Profile grid crops the cover to 4:5 or 3:4, so keep the subject centred.' },
    'instagram-post': { name: 'Instagram Portrait Post', w: 1080, h: 1350, max: '30 MB', fmt: 'JPG, PNG', note: 'The 4:5 portrait ratio takes the most feed space.' },
    'instagram-square': { name: 'Instagram Square Post', w: 1080, h: 1080, max: '30 MB', fmt: 'JPG, PNG', note: 'Classic 1:1 format.' },
    facebook: { name: 'Facebook Link / Video Thumbnail', w: 1200, h: 630, max: '8 MB', fmt: 'JPG, PNG', note: 'Also used by most Open Graph link previews.' },
    twitter: { name: 'X (Twitter) Image', w: 1600, h: 900, max: '5 MB', fmt: 'JPG, PNG, WEBP', note: '16:9 shows without cropping on most timelines.' },
    linkedin: { name: 'LinkedIn Link Image', w: 1200, h: 627, max: '5 MB', fmt: 'JPG, PNG', note: 'Use a clear headline text on the image.' },
    tiktok: { name: 'TikTok Video Cover', w: 1080, h: 1920, max: '10 MB', fmt: 'JPG, PNG', note: 'Keep text inside the central area to avoid UI overlays.' },
    custom: { name: 'Custom Size', w: 1280, h: 720, max: '-', fmt: '-', note: 'Enter any width and height, or use a custom ratio.' }
  };

  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = b; b = a % b; a = t; } return a; }
  function posInt(v, label) {
    var n = Number(v);
    if (v === '' || v == null || !isFinite(n)) return { error: label + ' is required.' };
    if (n <= 0) return { error: label + ' must be greater than zero.' };
    if (n > 20000) return { error: label + ' must be 20000 or less.' };
    return { value: n };
  }

  function calculate(o) {
    var p = PRESETS[o.preset] || PRESETS.custom;
    var w, h;
    if (o.mode === 'ratio') {
      var rw = posInt(o.ratioW, 'Ratio width'), rh = posInt(o.ratioH, 'Ratio height');
      if (rw.error) return rw; if (rh.error) return rh;
      if (o.known === 'height') {
        var kh = posInt(o.value, 'Height'); if (kh.error) return kh;
        h = kh.value; w = Math.round(h * rw.value / rh.value);
      } else {
        var kw = posInt(o.value, 'Width'); if (kw.error) return kw;
        w = kw.value; h = Math.round(w * rh.value / rw.value);
      }
    } else {
      var a = posInt(o.width, 'Width'), b = posInt(o.height, 'Height');
      if (a.error) return a; if (b.error) return b;
      w = Math.round(a.value); h = Math.round(b.value);
    }
    if (w < 1 || h < 1) return { error: 'Resulting size is too small. Increase the value.' };
    var g = gcd(w, h);
    var scales = [0.5, 1, 1.5, 2].map(function (s) { return { s: s, w: Math.round(w * s), h: Math.round(h * s) }; });
    return {
      width: w, height: h, ratio: (w / g) + ':' + (h / g), ratioDecimal: (w / h).toFixed(3),
      megapixels: ((w * h) / 1e6).toFixed(2), orientation: w === h ? 'Square' : (w > h ? 'Landscape' : 'Portrait'),
      scales: scales, preset: p, presetKey: o.preset
    };
  }

  var api = { calculate: calculate, PRESETS: PRESETS, gcd: gcd };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof document === 'undefined') return;

  document.addEventListener('DOMContentLoaded', function () {
    var TZ = root.TZ, out = TZ.$('#out'), last = null;
    var empty = '<div class="placeholder">Pick a platform or enter a size to see the result.</div>';
    var preset = TZ.$('#preset'), mode = TZ.$('#mode');
    function toggle() {
      TZ.$$('.mode-size').forEach(function (e) { e.classList.toggle('hidden', mode.value !== 'size'); });
      TZ.$$('.mode-ratio').forEach(function (e) { e.classList.toggle('hidden', mode.value !== 'ratio'); });
    }
    function applyPreset() {
      var p = PRESETS[preset.value];
      TZ.$('#width').value = p.w; TZ.$('#height').value = p.h;
      var g = gcd(p.w, p.h); TZ.$('#ratioW').value = p.w / g; TZ.$('#ratioH').value = p.h / g;
    }
    preset.addEventListener('change', function () { applyPreset(); run(); });
    mode.addEventListener('change', toggle);
    function show(r) {
      var h = '<div class="stats"><div class="stat big"><small>Recommended size</small><b>' + r.width + ' × ' + r.height + ' px</b></div>' +
        '<div class="stat"><small>Aspect ratio</small><b>' + r.ratio + '</b></div>' +
        '<div class="stat"><small>Orientation</small><b>' + r.orientation + '</b></div>' +
        '<div class="stat"><small>Megapixels</small><b>' + r.megapixels + ' MP</b></div>' +
        '<div class="stat"><small>Max file size</small><b>' + TZ.esc(r.preset.max) + '</b></div>' +
        '<div class="stat"><small>Formats</small><b style="font-size:1rem">' + TZ.esc(r.preset.fmt) + '</b></div></div>';
      var maxSide = 180, sc = maxSide / Math.max(r.width, r.height);
      h += '<div class="preview-wrap" style="margin-top:16px"><div style="width:' + Math.max(Math.round(r.width * sc), 24) + 'px;height:' + Math.max(Math.round(r.height * sc), 24) + 'px;border-radius:10px;background:var(--grad);display:grid;place-items:center;font-weight:700;font-size:.8rem;color:#fff;box-shadow:var(--shadow)">' + r.ratio + '</div></div>';
      h += '<p class="hint" style="margin-top:14px">' + TZ.esc(r.preset.note) + '</p>';
      h += '<div class="table-wrap"><table><thead><tr><th>Scale</th><th>Width</th><th>Height</th></tr></thead><tbody>' +
        r.scales.map(function (s) { return '<tr><td>' + s.s + 'x</td><td>' + s.w + ' px</td><td>' + s.h + ' px</td></tr>'; }).join('') + '</tbody></table></div>';
      out.innerHTML = h;
    }
    function run() {
      TZ.clearError();
      var r = calculate({ preset: preset.value, mode: mode.value, width: TZ.$('#width').value, height: TZ.$('#height').value, ratioW: TZ.$('#ratioW').value, ratioH: TZ.$('#ratioH').value, known: TZ.$('#known').value, value: TZ.$('#known-value').value });
      if (r.error) { TZ.error(r.error); out.innerHTML = empty; last = null; return; }
      last = r; show(r);
    }
    TZ.$('#btn-generate').addEventListener('click', run);
    toggle(); applyPreset(); run();
    TZ.bindActions({
      title: 'Thumbnail Size Calculator',
      getText: function () { return last ? last.preset.name + ': ' + last.width + 'x' + last.height + ' px (' + last.ratio + ' ratio), max file size ' + last.preset.max : ''; },
      reset: function () { preset.value = 'youtube'; mode.value = 'size'; TZ.$('#known-value').value = ''; toggle(); applyPreset(); run(); }
    });
  });
})(typeof window !== 'undefined' ? window : globalThis);
