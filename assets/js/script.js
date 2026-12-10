/* TOOLZYRO core script: shared helpers used by every page and every tool. */
(function (root) {
  'use strict';
  var TZ = (root.TZ = root.TZ || {});
  var doc = root.document;


  TZ.$ = function (s, c) { return (c || doc).querySelector(s); };
  TZ.$$ = function (s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); };
  TZ.esc = function (s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  TZ.rand = function (n) { return Math.floor(Math.random() * n); };
  TZ.pick = function (a) { return a[TZ.rand(a.length)]; };
  TZ.shuffle = function (a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = TZ.rand(i + 1), t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  };
  TZ.pickN = function (a, n) { return TZ.shuffle(a).slice(0, n); };
  TZ.titleCase = function (s) {
    return String(s).toLowerCase().replace(/(^|\s|-)([a-zÀ-ɏ])/g, function (m, a, b) { return a + b.toUpperCase(); });
  };
  TZ.cap = function (s) { s = String(s); return s.charAt(0).toUpperCase() + s.slice(1); };
  TZ.inr = function (n) {
    try { return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(n); }
    catch (e) { return '₹' + (Math.round(n * 100) / 100); }
  };
  TZ.num = function (n, d) {
    try { return new Intl.NumberFormat('en-IN', { maximumFractionDigits: d == null ? 2 : d }).format(n); }
    catch (e) { return String(n); }
  };
  TZ.bytes = function (b) {
    if (b < 1024) return b + ' B';
    if (b < 1048576) return (b / 1024).toFixed(1) + ' KB';
    return (b / 1048576).toFixed(2) + ' MB';
  };

  /* ---------- Toast ---------- */
  var toastTimer;
  TZ.toast = function (msg) {
    var t = TZ.$('#toast');
    if (!t) { t = doc.createElement('div'); t.id = 'toast'; t.className = 'toast'; t.setAttribute('role', 'status'); t.setAttribute('aria-live', 'polite'); doc.body.appendChild(t); }
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2200);
  };

  /* ---------- Clipboard / share ---------- */
  TZ.copy = function (text) {
    text = String(text == null ? '' : text);
    function fallback() {
      return new Promise(function (resolve, reject) {
        try {
          var ta = doc.createElement('textarea');
          ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
          doc.body.appendChild(ta); ta.select();
          var ok = doc.execCommand('copy');
          doc.body.removeChild(ta);
          ok ? resolve() : reject(new Error('copy failed'));
        } catch (e) { reject(e); }
      });
    }
    if (root.navigator && navigator.clipboard && root.isSecureContext) {
      return navigator.clipboard.writeText(text).catch(fallback);
    }
    return fallback();
  };
  TZ.copyWithToast = function (text, okMsg) {
    TZ.copy(text).then(function () { TZ.toast(okMsg || 'Copied to clipboard'); })
      .catch(function () { TZ.toast('Copy failed. Please select the text and copy manually.'); });
  };
  TZ.pageUrl = function () { return root.location.href.split('#')[0]; };
  TZ.waUrl = function (text) { return 'https://wa.me/?text=' + encodeURIComponent(text); };
  TZ.shareText = function (text) { return (text ? text + '\n\n' : '') + 'Made with Toolzyro: ' + TZ.pageUrl(); };

  TZ.nativeShare = function (title, text) {
    var payload = { title: title, text: text, url: TZ.pageUrl() };
    if (navigator.share) {
      navigator.share(payload).catch(function (e) { if (e && e.name !== 'AbortError') TZ.copyWithToast(TZ.shareText(text), 'Link and result copied'); });
    } else {
      TZ.copyWithToast(TZ.shareText(text), 'Share link and result copied to clipboard');
    }
  };

  /* ---------- Errors ---------- */
  TZ.error = function (msg) {
    var el = TZ.$('#tool-error');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
  };
  TZ.clearError = function () {
    var el = TZ.$('#tool-error');
    if (el) { el.textContent = ''; el.classList.remove('show'); }
  };

  /* ---------- Result list with per-item copy ---------- */
  TZ.renderList = function (container, items, opts) {
    opts = opts || {};
    container.innerHTML = '';
    items.forEach(function (text, i) {
      var row = doc.createElement('div');
      row.className = 'result-item';
      row.style.animationDelay = Math.min(i * 40, 400) + 'ms';
      var span = doc.createElement('span');
      span.textContent = text;
      row.appendChild(span);
      if (opts.meta) {
        var m = doc.createElement('small');
        m.className = 'hint';
        m.textContent = opts.meta(text);
        row.appendChild(m);
      }
      var b = doc.createElement('button');
      b.type = 'button'; b.className = 'btn btn-sm'; b.textContent = 'Copy';
      b.setAttribute('aria-label', 'Copy result ' + (i + 1));
      b.addEventListener('click', function () { TZ.copyWithToast(text); });
      row.appendChild(b);
      container.appendChild(row);
    });
  };

  /* ---------- Standard action buttons: Copy / Reset / Share / WhatsApp ---------- */
  TZ.bindActions = function (cfg) {
    var title = cfg.title || doc.title;
    function text() { return String(cfg.getText ? cfg.getText() : '').trim(); }
    function bind(id, fn) { var b = TZ.$(id); if (b) b.addEventListener('click', fn); }
    bind('#btn-copy', function () {
      var t = text();
      if (!t) { TZ.toast('Nothing to copy yet. Generate a result first.'); return; }
      TZ.copyWithToast(t);
    });
    bind('#btn-reset', function () {
      TZ.clearError();
      if (cfg.reset) cfg.reset();
      TZ.toast('Tool reset');
    });
    bind('#btn-share', function () {
      var t = text();
      TZ.nativeShare(title, t || 'Check out this free tool: ' + title);
    });
    bind('#btn-wa', function () {
      var t = text();
      var msg = TZ.shareText(t || 'Check out this free tool: ' + title);
      root.open(TZ.waUrl(msg), '_blank', 'noopener');
    });
  };

  /* ---------- Recently used tools ---------- */
  var RK = 'toolzyro_recent_v1';
  TZ.getRecent = function () {
    try { var a = JSON.parse(localStorage.getItem(RK) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; }
  };
  TZ.trackRecent = function (slug) {
    try {
      var a = TZ.getRecent().filter(function (s) { return s !== slug; });
      a.unshift(slug);
      localStorage.setItem(RK, JSON.stringify(a.slice(0, 8)));
    } catch (e) { /* storage unavailable: ignore */ }
  };

  /* ---------- Card rendering (used for recent + search) ---------- */
  function rootPrefix() { return doc.documentElement.getAttribute('data-root') || ''; }
  function arrow() {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>';
  }
  function iconSvg(key) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ((root.TZ_ICONS || {})[key] || '') + '</svg>';
  }
  function cardHtml(t) {
    return '<a class="card" href="' + rootPrefix() + 'tools/' + t.slug + '.html">' +
      '<div class="icon-box">' + iconSvg(t.icon) + '</div>' +
      '<span class="tag cat">' + TZ.esc(t.catName) + '</span>' +
      '<h3>' + TZ.esc(t.name) + '</h3><p>' + TZ.esc(t.desc) + '</p>' +
      '<span class="go">Open tool ' + arrow() + '</span></a>';
  }
  TZ.cardHtml = cardHtml;

  function initRecent() {
    var grid = TZ.$('#recent-grid');
    if (!grid || !root.TZ_TOOLS) return;
    var slugs = TZ.getRecent();
    var tools = slugs.map(function (s) { return root.TZ_TOOLS.filter(function (t) { return t.slug === s; })[0]; }).filter(Boolean).slice(0, 4);
    if (!tools.length) {
      /* Empty state is present in the initial HTML to avoid a post-load layout shift. */
      return;
    }
    grid.innerHTML = tools.map(cardHtml).join('');
    var clr = TZ.$('#clear-recent');
    if (clr) {
      clr.classList.remove('hidden');
      clr.addEventListener('click', function () {
        try { localStorage.removeItem(RK); } catch (e) {}
        initRecent();
        clr.classList.add('hidden');
      });
    }
  }

  /* ---------- Search + category filter ---------- */
  function initSearch() {
    var input = TZ.$('#tool-search');
    if (!input || !root.TZ_TOOLS) return;
    var box = TZ.$('#search-results');
    function run() {
      var q = input.value.trim().toLowerCase();
      if (!q) { box.classList.remove('open'); box.innerHTML = ''; return; }
      var hits = root.TZ_TOOLS.filter(function (t) {
        return (t.name + ' ' + t.desc + ' ' + t.catName + ' ' + (t.keywords || '')).toLowerCase().indexOf(q) > -1;
      }).slice(0, 6);
      if (!hits.length) {
        box.innerHTML = '<div style="padding:16px;color:var(--muted)">No tools found for &ldquo;' + TZ.esc(input.value) + '&rdquo;. Try another keyword.</div>';
      } else {
        box.innerHTML = hits.map(function (t) {
          return '<a href="' + rootPrefix() + 'tools/' + t.slug + '.html"><span class="icon-box" style="width:36px;height:36px;margin:0;border-radius:10px">' + iconSvg(t.icon).replace('<svg', '<svg style="width:18px;height:18px"') + '</span><span><strong>' + TZ.esc(t.name) + '</strong><small>' + TZ.esc(t.catName) + '</small></span></a>';
        }).join('');
      }
      box.classList.add('open');
    }
    input.addEventListener('input', run);
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { box.classList.remove('open'); }
      if (e.key === 'Enter') { var a = TZ.$('a', box); if (a) root.location.href = a.href; }
    });
    doc.addEventListener('click', function (e) { if (!e.target.closest('.search')) box.classList.remove('open'); });
  }

  function initFilter() {
    var chips = TZ.$$('.chip[data-filter]');
    if (!chips.length) return;
    var cards = TZ.$$('#all-grid .card');
    chips.forEach(function (c) {
      c.addEventListener('click', function () {
        chips.forEach(function (x) { x.classList.remove('active'); x.setAttribute('aria-pressed', 'false'); });
        c.classList.add('active'); c.setAttribute('aria-pressed', 'true');
        var f = c.getAttribute('data-filter');
        cards.forEach(function (card) {
          card.classList.toggle('hidden', f !== 'all' && card.getAttribute('data-cat') !== f);
        });
      });
    });
  }

  /* ---------- Nav, reveal, year ---------- */
  function initChrome() {
    var logo = TZ.$('.logo');
    if (logo && !logo.querySelector('.india-flag')) {
      var flag = doc.createElement('span');
      flag.className = 'india-flag';
      flag.setAttribute('role', 'img');
      flag.setAttribute('aria-label', 'Indian national flag');
      flag.title = 'Proudly Indian';
      flag.innerHTML = '<svg viewBox="0 0 36 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><rect width="36" height="8" fill="#FF9933"/><rect y="8" width="36" height="8" fill="#FFFFFF"/><rect y="16" width="36" height="8" fill="#138808"/><circle cx="18" cy="12" r="3.35" fill="none" stroke="#000080" stroke-width=".65"/><circle cx="18" cy="12" r=".55" fill="#000080"/><g stroke="#000080" stroke-width=".35">' + Array.from({length:24}, function(_, i) { var a=i*Math.PI/12, x1=18+Math.cos(a)*.7, y1=12+Math.sin(a)*.7, x2=18+Math.cos(a)*3.1, y2=12+Math.sin(a)*3.1; return '<line x1="'+x1.toFixed(2)+'" y1="'+y1.toFixed(2)+'" x2="'+x2.toFixed(2)+'" y2="'+y2.toFixed(2)+'"/>'; }).join('') + '</g></svg>';
      logo.appendChild(flag);
    }
    var tgl = TZ.$('.nav-toggle'), links = TZ.$('.nav-links');
    if (tgl && links) {
      tgl.addEventListener('click', function () {
        var open = links.classList.toggle('open');
        tgl.setAttribute('aria-expanded', String(open));
      });
    }
    var y = TZ.$('#year'); if (y) y.textContent = new Date().getFullYear();

    /* ---------- Live India date and clock ---------- */
    var nav = TZ.$('.nav');
    if (nav && !TZ.$('#tz-live-clock', nav)) {
      var clock = doc.createElement('div');
      clock.id = 'tz-live-clock';
      clock.className = 'live-clock';
      clock.setAttribute('role', 'group');
      clock.setAttribute('aria-label', 'Current date and time in India');
      clock.innerHTML = '<span class="live-clock-date"></span><span class="live-clock-time"></span><span class="live-clock-zone">IST</span>';
      nav.appendChild(clock);
      var dateNode = TZ.$('.live-clock-date', clock);
      var timeNode = TZ.$('.live-clock-time', clock);
      var dateFormat = new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', day: '2-digit', month: 'short', year: 'numeric' });
      var timeFormat = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' });
      function updateLiveClock() {
        var now = new Date();
        dateNode.textContent = dateFormat.format(now);
        timeNode.textContent = timeFormat.format(now);
        clock.setAttribute('datetime', now.toISOString());
      }
      updateLiveClock();
      root.setInterval(updateLiveClock, 1000);

      /* Small animated Spider-Man mascot beside the live clock. */
      if (!TZ.$('.clock-spidey', nav)) {
        var spidey = doc.createElement('span');
        spidey.className = 'clock-spidey';
        spidey.setAttribute('role', 'img');
        spidey.setAttribute('aria-label', 'Animated Spider-Man mascot');
        spidey.title = 'Friendly neighbourhood Spider-Man';
        spidey.innerHTML = '<svg viewBox="0 0 48 58" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path class="spidey-web" d="M24 0V12M24 2L16 12M24 2L32 12"/><path class="spidey-line" d="M24 10L24 18"/><path class="spidey-arm" d="M17 27L7 36L3 31M31 27L41 36L45 31"/><path class="spidey-body" d="M17 25Q24 21 31 25L34 41L29 44H19L14 41Z"/><path class="spidey-leg" d="M19 41L15 52L9 54M29 41L33 52L39 54"/><path class="spidey-head" d="M24 9C15 9 11 16 12 23C13 30 18 34 24 34C30 34 35 30 36 23C37 16 33 9 24 9Z"/><path class="spidey-eye" d="M15 21Q19 16 22 21L20 26Q17 27 15 21ZM26 21Q29 16 33 21Q31 27 28 26Z"/><path class="spidey-mark" d="M24 28L21 31L24 30L27 31Z"/></svg>';
        clock.insertAdjacentElement('afterend', spidey);
      }
    }
    /* Reveal animations are disabled in the performance stylesheet.
       Avoid observing elements that are already visible. */
  }

  doc.addEventListener('DOMContentLoaded', function () {
    initChrome(); initSearch(); initFilter(); initRecent();
    var slug = doc.documentElement.getAttribute('data-tool');
    if (slug) TZ.trackRecent(slug);
    var cf = TZ.$('#contact-form');
    if (cf) initContact(cf);
  });

  /* ---------- Contact form: opens the visitor's own mail app (no backend needed) ---------- */
  function initContact(form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      TZ.clearError();
      var n = form.elements.name.value.trim(), em = form.elements.email.value.trim(), m = form.elements.message.value.trim();
      if (!n || !em || !m) { TZ.error('Please fill in your name, email and message.'); return; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) { TZ.error('Please enter a valid email address.'); return; }
      var to = form.getAttribute('data-to');
      var subject = 'Toolzyro contact: ' + (form.elements.topic.value || 'General');
      var body = 'Name: ' + n + '\nEmail: ' + em + '\n\n' + m;
      root.location.href = 'mailto:' + to + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
      TZ.toast('Opening your email app...');
    });
  }
})(typeof window !== 'undefined' ? window : globalThis);
