/* Tool: Birthday Greeting Card Generator (canvas based, downloads PNG) */
(function (root) {
  'use strict';

  var MESSAGES = {
    heartfelt: [
      'Wishing you a day filled with love, laughter and everything that makes you smile. You deserve all the happiness in the world, {name}.',
      'Another year older, another year more wonderful. May this year bring you joy, health and dreams come true, {name}.',
      'Happy Birthday, {name}! Thank you for being such a bright part of our lives. May your year ahead be beautiful.'
    ],
    funny: [
      'Happy Birthday, {name}! You are not old, you are a limited edition. Eat the cake, ignore the candles.',
      'Another year older, {name}, but still too young to act your age. Let us celebrate with extra cake!',
      'Happy Birthday, {name}! Age is just a number, and yours is classified. Enjoy your special day!'
    ],
    formal: [
      'Warmest wishes on your birthday, {name}. May the year ahead bring you good health, success and lasting happiness.',
      'Wishing you a very happy birthday, {name}. May all your goals be achieved and your efforts be rewarded this year.',
      'Happy Birthday, {name}. Best wishes for prosperity and joy in the year ahead.'
    ],
    short: [
      'Happy Birthday, {name}! Have a fantastic day!',
      'Cheers to you, {name}! Happy Birthday!',
      'Many happy returns of the day, {name}!'
    ]
  };

  var THEMES = {
    aurora: ['#1e1b4b', '#6d28d9', '#22d3ee'],
    sunset: ['#7c2d12', '#e11d48', '#f59e0b'],
    ocean: ['#082f49', '#0369a1', '#2dd4bf'],
    royal: ['#1e1b4b', '#2f6bff', '#8b5cf6']
  };

  function suffix(n) {
    var j = n % 10, k = n % 100;
    if (j === 1 && k !== 11) return n + 'st';
    if (j === 2 && k !== 12) return n + 'nd';
    if (j === 3 && k !== 13) return n + 'rd';
    return n + 'th';
  }

  function build(opts) {
    var name = String(opts.name == null ? '' : opts.name).trim().replace(/\s+/g, ' ');
    if (!name) return { error: 'Please enter the birthday person’s name.' };
    if (name.length > 30) return { error: 'Name must be 30 characters or fewer.' };
    var age = null;
    if (opts.age !== '' && opts.age != null) {
      age = Number(opts.age);
      if (!Number.isInteger(age) || age < 1 || age > 120) return { error: 'Age must be a whole number between 1 and 120.' };
    }
    var from = String(opts.from == null ? '' : opts.from).trim();
    if (from.length > 30) return { error: 'Sender name must be 30 characters or fewer.' };
    var style = MESSAGES[opts.style] ? opts.style : 'heartfelt';
    var list = MESSAGES[style];
    var idx = opts.index == null ? Math.floor(Math.random() * list.length) : opts.index % list.length;
    var message = list[idx].replace(/\{name\}/g, name);
    return {
      name: name, age: age, from: from, style: style, index: idx, message: message,
      headline: age ? 'Happy ' + suffix(age) + ' Birthday' : 'Happy Birthday',
      theme: THEMES[opts.theme] ? opts.theme : 'aurora'
    };
  }

  function wrap(ctx, text, maxWidth) {
    var words = text.split(' '), lines = [], line = '';
    words.forEach(function (w) {
      var t = line ? line + ' ' + w : w;
      if (ctx.measureText(t).width > maxWidth && line) { lines.push(line); line = w; } else { line = t; }
    });
    if (line) lines.push(line);
    return lines;
  }

  function draw(canvas, d) {
    var W = 1080, H = 1080, ctx = canvas.getContext('2d');
    canvas.width = W; canvas.height = H;
    var c = THEMES[d.theme];
    var g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, c[0]); g.addColorStop(0.55, c[1]); g.addColorStop(1, c[2]);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // soft glows
    [[200, 180, 340], [900, 920, 380]].forEach(function (p) {
      var rg = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], p[2]);
      rg.addColorStop(0, 'rgba(255,255,255,.22)'); rg.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H);
    });
    // deterministic confetti
    var seed = 7;
    function r() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
    var cols = ['#ffffff', '#fde047', '#67e8f9', '#f9a8d4', '#a5b4fc'];
    for (var i = 0; i < 70; i++) {
      ctx.save();
      ctx.translate(r() * W, r() * H);
      ctx.rotate(r() * Math.PI * 2);
      ctx.fillStyle = cols[Math.floor(r() * cols.length)];
      ctx.globalAlpha = 0.35 + r() * 0.5;
      var s = 8 + r() * 14;
      if (i % 3 === 0) { ctx.beginPath(); ctx.arc(0, 0, s / 2, 0, 7); ctx.fill(); } else { ctx.fillRect(-s / 2, -s / 4, s, s / 2); }
      ctx.restore();
    }
    // glass panel
    ctx.fillStyle = 'rgba(6,10,26,.45)';
    ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 3;
    var x = 90, y = 150, w = W - 180, h = H - 300, rad = 48;
    ctx.beginPath();
    ctx.moveTo(x + rad, y); ctx.arcTo(x + w, y, x + w, y + h, rad); ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad); ctx.arcTo(x, y, x + w, y, rad); ctx.closePath(); ctx.fill(); ctx.stroke();

    ctx.textAlign = 'center'; ctx.fillStyle = '#fff';
    ctx.font = '700 40px system-ui, "Segoe UI", Arial, sans-serif';
    ctx.globalAlpha = 0.85; ctx.fillText('✦  C E L E B R A T E  ✦', W / 2, 250); ctx.globalAlpha = 1;
    ctx.font = '800 92px system-ui, "Segoe UI", Arial, sans-serif';
    var hl = wrap(ctx, d.headline, w - 100), yy = 380;
    hl.forEach(function (l) { ctx.fillText(l, W / 2, yy); yy += 100; });
    ctx.font = '700 70px system-ui, "Segoe UI", Arial, sans-serif';
    var nm = d.name, fs = 70;
    while (ctx.measureText(nm).width > w - 100 && fs > 30) { fs -= 4; ctx.font = '700 ' + fs + 'px system-ui, "Segoe UI", Arial, sans-serif'; }
    ctx.fillStyle = '#fde68a'; ctx.fillText(nm, W / 2, yy + 20);
    ctx.fillStyle = 'rgba(255,255,255,.95)'; ctx.font = '400 38px system-ui, "Segoe UI", Arial, sans-serif';
    var lines = wrap(ctx, d.message, w - 140), ly = yy + 110;
    lines.slice(0, 7).forEach(function (l) { ctx.fillText(l, W / 2, ly); ly += 54; });
    if (d.from) {
      ctx.font = 'italic 600 38px system-ui, "Segoe UI", Arial, sans-serif'; ctx.fillStyle = '#fff';
      ctx.fillText('With love, ' + d.from, W / 2, H - 205);
    }
    ctx.font = '600 26px system-ui, Arial, sans-serif'; ctx.fillStyle = 'rgba(255,255,255,.7)';
    ctx.fillText('Made with Toolzyro', W / 2, H - 75);
  }

  var api = { build: build, suffix: suffix, MESSAGES: MESSAGES };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof document === 'undefined') return;

  document.addEventListener('DOMContentLoaded', function () {
    var TZ = root.TZ, canvas = TZ.$('#card'), last = null, idx = null;
    var wrapEl = TZ.$('#card-wrap');
    function val(id) { return TZ.$('#' + id).value; }
    function run(keepIndex) {
      TZ.clearError();
      var d = build({ name: val('name'), age: val('age'), from: val('from'), style: val('style'), theme: val('theme'), index: keepIndex ? idx : null });
      if (d.error) { TZ.error(d.error); return; }
      idx = d.index; last = d;
      wrapEl.classList.remove('hidden');
      draw(canvas, d);
      TZ.$('#btn-download').disabled = false;
      TZ.$('#msg-out').textContent = d.message;
    }
    TZ.$('#btn-generate').addEventListener('click', function () { run(false); });
    TZ.$('#btn-newmsg').addEventListener('click', function () { if (!last) { TZ.error('Create a card first.'); return; } run(false); });
    ['theme', 'style'].forEach(function (id) { TZ.$('#' + id).addEventListener('change', function () { if (last) run(id === 'theme'); }); });
    TZ.$('#btn-download').addEventListener('click', function () {
      if (!last) { TZ.error('Create a card first.'); return; }
      canvas.toBlob(function (blob) {
        if (!blob) { TZ.error('Could not export the card image.'); return; }
        var a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'birthday-card-' + last.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '.png';
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
      }, 'image/png');
    });
    TZ.bindActions({
      title: 'Birthday Greeting Card Generator',
      getText: function () { return last ? last.headline + ', ' + last.name + '!\n' + last.message : ''; },
      reset: function () {
        ['name', 'age', 'from'].forEach(function (id) { TZ.$('#' + id).value = ''; });
        TZ.$('#style').value = 'heartfelt'; TZ.$('#theme').value = 'aurora';
        last = null; idx = null; wrapEl.classList.add('hidden'); TZ.$('#btn-download').disabled = true; TZ.$('#msg-out').textContent = '';
      }
    });
  });
})(typeof window !== 'undefined' ? window : globalThis);
