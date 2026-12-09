/* Tool: Stylish Name Generator */
(function (root) {
  'use strict';

  function offsetMap(upper, lower, digit, exc) {
    exc = exc || {};
    return function (ch) {
      if (exc[ch]) return exc[ch];
      var c = ch.charCodeAt(0);
      if (c >= 65 && c <= 90 && upper) return String.fromCodePoint(upper + c - 65);
      if (c >= 97 && c <= 122 && lower) return String.fromCodePoint(lower + c - 97);
      if (c >= 48 && c <= 57 && digit) return String.fromCodePoint(digit + c - 48);
      return ch;
    };
  }
  var smallCaps = { a: 'ᴀ', b: 'ʙ', c: 'ᴄ', d: 'ᴅ', e: 'ᴇ', f: 'ꜰ', g: 'ɢ', h: 'ʜ', i: 'ɪ', j: 'ᴊ', k: 'ᴋ', l: 'ʟ', m: 'ᴍ', n: 'ɴ', o: 'ᴏ', p: 'ᴘ', q: 'ǫ', r: 'ʀ', s: 's', t: 'ᴛ', u: 'ᴜ', v: 'ᴠ', w: 'ᴡ', x: 'x', y: 'ʏ', z: 'ᴢ' };
  var circled = function (ch) {
    var c = ch.charCodeAt(0);
    if (c >= 65 && c <= 90) return String.fromCodePoint(0x24B6 + c - 65);
    if (c >= 97 && c <= 122) return String.fromCodePoint(0x24D0 + c - 97);
    if (c >= 49 && c <= 57) return String.fromCodePoint(0x2460 + c - 49);
    if (c === 48) return '⓪';
    return ch;
  };
  var squared = function (ch) {
    var c = ch.toUpperCase().charCodeAt(0);
    return (c >= 65 && c <= 90) ? String.fromCodePoint(0x1F130 + c - 65) : ch;
  };
  var upsideMap = { a: 'ɐ', b: 'q', c: 'ɔ', d: 'p', e: 'ǝ', f: 'ɟ', g: 'ƃ', h: 'ɥ', i: 'ᴉ', j: 'ɾ', k: 'ʞ', l: 'l', m: 'ɯ', n: 'u', o: 'o', p: 'd', q: 'b', r: 'ɹ', s: 's', t: 'ʇ', u: 'n', v: 'ʌ', w: 'ʍ', x: 'x', y: 'ʎ', z: 'z' };

  var FONTS = [
    ['Bold', offsetMap(0x1D400, 0x1D41A, 0x1D7CE)],
    ['Italic', offsetMap(0x1D434, 0x1D44E, 0, { h: 'ℎ' })],
    ['Bold Italic', offsetMap(0x1D468, 0x1D482, 0x1D7CE)],
    ['Script', offsetMap(0x1D49C, 0x1D4B6, 0, { B: 'ℬ', E: 'ℰ', F: 'ℱ', H: 'ℋ', I: 'ℐ', L: 'ℒ', M: 'ℳ', R: 'ℛ', e: 'ℯ', g: 'ℊ', o: 'ℴ' })],
    ['Bold Script', offsetMap(0x1D4D0, 0x1D4EA, 0x1D7CE)],
    ['Fraktur', offsetMap(0x1D504, 0x1D51E, 0, { C: 'ℭ', H: 'ℌ', I: 'ℑ', R: 'ℜ', Z: 'ℨ' })],
    ['Bold Fraktur', offsetMap(0x1D56C, 0x1D586, 0x1D7CE)],
    ['Double Struck', offsetMap(0x1D538, 0x1D552, 0x1D7D8, { C: 'ℂ', H: 'ℍ', N: 'ℕ', P: 'ℙ', Q: 'ℚ', R: 'ℝ', Z: 'ℤ' })],
    ['Sans Bold', offsetMap(0x1D5D4, 0x1D5EE, 0x1D7EC)],
    ['Sans Italic', offsetMap(0x1D608, 0x1D622, 0x1D7E2)],
    ['Sans Bold Italic', offsetMap(0x1D63C, 0x1D656, 0x1D7EC)],
    ['Sans', offsetMap(0x1D5A0, 0x1D5BA, 0x1D7E2)],
    ['Monospace', offsetMap(0x1D670, 0x1D68A, 0x1D7F6)],
    ['Fullwidth', offsetMap(0xFF21, 0xFF41, 0xFF10)],
    ['Circled', circled],
    ['Squared', squared],
    ['Small Caps', function (ch) { var l = ch.toLowerCase(); return smallCaps[l] && /[a-z]/i.test(ch) ? smallCaps[l] : ch; }],
    ['Upside Down', function (ch) { var l = ch.toLowerCase(); return upsideMap[l] && /[a-z]/i.test(ch) ? upsideMap[l] : ch; }]
  ];

  var DECOR = [
    function (s) { return '꜁༺ ' + s + ' ༻꜂'; },
    function (s) { return '★彡 ' + s + ' 彡★'; },
    function (s) { return '『' + s + '』'; },
    function (s) { return '✦ ' + s + ' ✦'; },
    function (s) { return '•°¯`·.·´¯°• ' + s + ' •°¯`·.·´¯°•'; },
    function (s) { return '╔══ ' + s + ' ══╗'; },
    function (s) { return '✵ ' + s + ' ✵'; },
    function (s) { return '»» ' + s + ' ««'; },
    function (s) { return '【' + s + '】'; },
    function (s) { return '☆⌒*' + s + '*⌒☆'; }
  ];

  function convert(name, fn) {
    return Array.from(name).map(fn).join('');
  }

  function generate(name) {
    name = String(name == null ? '' : name).trim().replace(/\s+/g, ' ');
    if (!name) return { error: 'Please type a name first.' };
    if (name.length > 40) return { error: 'Please keep the name under 40 characters.' };
    if (!/[A-Za-z0-9]/.test(name)) return { error: 'Please use English letters or numbers. Stylish fonts only work on Latin characters.' };
    var out = [];
    FONTS.forEach(function (f) { out.push({ label: f[0], text: convert(name, f[1]) }); });
    var bold = convert(name, FONTS[0][1]);
    var script = convert(name, FONTS[4][1]);
    DECOR.forEach(function (d, i) { out.push({ label: 'Decorated ' + (i + 1), text: d(i % 2 ? bold : script) }); });
    out.push({ label: 'Spaced', text: Array.from(name.toUpperCase()).join(' ') });
    out.push({ label: 'Underline', text: Array.from(name).map(function (c) { return c === ' ' ? c : c + '̲'; }).join('') });
    out.push({ label: 'Strikethrough', text: Array.from(name).map(function (c) { return c === ' ' ? c : c + '̶'; }).join('') });
    return { list: out };
  }

  var api = { generate: generate, FONTS: FONTS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof document === 'undefined') return;

  document.addEventListener('DOMContentLoaded', function () {
    var TZ = root.TZ, input = TZ.$('#name'), out = TZ.$('#out'), current = [];
    function run() {
      TZ.clearError();
      var r = generate(input.value);
      if (r.error) { TZ.error(r.error); out.innerHTML = '<div class="placeholder">Your stylish names will appear here.</div>'; current = []; return; }
      current = r.list.map(function (x) { return x.text; });
      TZ.renderList(out, current, { meta: function (t) { return ''; } });
    }
    TZ.$('#btn-generate').addEventListener('click', run);
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') run(); });
    TZ.bindActions({
      title: 'Stylish Name Generator',
      getText: function () { return current.slice(0, 5).join('\n'); },
      reset: function () { input.value = ''; current = []; out.innerHTML = '<div class="placeholder">Your stylish names will appear here.</div>'; }
    });
  });
})(typeof window !== 'undefined' ? window : globalThis);
