/* Tool: YouTube Description Generator */
(function (root) {
  'use strict';

  var LIMIT = 5000;
  function clean(s) { return String(s == null ? '' : s).trim(); }

  function parseTimestamps(raw) {
    var lines = clean(raw).split(/\n+/).map(function (l) { return l.trim(); }).filter(Boolean);
    var out = [];
    for (var i = 0; i < lines.length; i++) {
      var m = lines[i].match(/^(\d{1,2}:\d{2}(?::\d{2})?)\s*[-–—:]?\s*(.+)$/);
      if (!m) return { error: 'Timestamp line ' + (i + 1) + ' is not valid. Use the format 00:00 Intro (one per line).' };
      out.push(m[1] + ' ' + m[2].trim());
    }
    if (out.length && out[0].indexOf('0:00') !== 0 && out[0].indexOf('00:00') !== 0) {
      return { error: 'YouTube chapters must start at 00:00. Please make your first timestamp 00:00.' };
    }
    if (out.length && out.length < 3) return { error: 'YouTube needs at least 3 timestamps to create chapters. Add more or leave this box empty.' };
    return { list: out };
  }

  function validUrl(u) { return /^https?:\/\/[^\s]+\.[^\s]+$/i.test(u); }

  function generate(o) {
    var title = clean(o.title), summary = clean(o.summary);
    if (!title) return { error: 'Please enter your video title.' };
    if (!summary) return { error: 'Please write a short summary of the video.' };
    if (title.length > 100) return { error: 'Title must be 100 characters or fewer.' };
    if (summary.length > 1500) return { error: 'Summary must be 1500 characters or fewer.' };
    var keywords = clean(o.keywords).split(',').map(clean).filter(Boolean).slice(0, 10);
    var links = [];
    var linkRaw = clean(o.links).split(/\n+/).map(clean).filter(Boolean);
    for (var i = 0; i < linkRaw.length; i++) {
      var parts = linkRaw[i].split(/\s*[|]\s*/);
      var label = parts.length > 1 ? parts[0] : 'Link';
      var url = parts.length > 1 ? parts[1] : parts[0];
      if (!validUrl(url)) return { error: 'Link ' + (i + 1) + ' is not a valid URL. Start with http:// or https://' };
      links.push(label + ': ' + url);
    }
    var ts = parseTimestamps(o.timestamps);
    if (ts.error) return ts;
    var channel = clean(o.channel);
    var cta = {
      subscribe: 'Subscribe' + (channel ? ' to ' + channel : '') + ' and press the bell icon so you never miss a video.',
      like: 'If this video helped you, please like, comment and share it with a friend.',
      comment: 'Tell me in the comments what you would like to see next.'
    };
    var blocks = [];
    blocks.push(title + '. ' + summary.split(/\n/)[0]);
    if (summary.split(/\n/).length > 1) blocks.push(summary.split(/\n/).slice(1).join('\n').trim());
    var ctaKeys = (o.cta && o.cta.length) ? o.cta : ['subscribe'];
    blocks.push(ctaKeys.filter(function (k) { return cta[k]; }).map(function (k) { return cta[k]; }).join(' '));
    if (ts.list.length) blocks.push('Chapters:\n' + ts.list.join('\n'));
    if (links.length) blocks.push('Useful links:\n' + links.join('\n'));
    if (keywords.length) blocks.push('Topics covered: ' + keywords.join(', ') + '.');
    var tags = keywords.slice(0, 3).map(function (k) { return '#' + k.replace(/[^A-Za-z0-9ऀ-ॿ]/g, ''); }).filter(function (t) { return t.length > 1; });
    if (tags.length) blocks.push(tags.join(' '));
    var text = blocks.filter(Boolean).join('\n\n');
    if (text.length > LIMIT) return { error: 'Generated description is ' + text.length + ' characters, above YouTube’s ' + LIMIT + ' limit. Please shorten the summary.' };
    return { text: text, length: text.length };
  }

  var api = { generate: generate, parseTimestamps: parseTimestamps, LIMIT: LIMIT };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof document === 'undefined') return;

  document.addEventListener('DOMContentLoaded', function () {
    var TZ = root.TZ, out = TZ.$('#out'), count = TZ.$('#char-count'), current = '';
    var empty = 'Your description will appear here.';
    function v(id) { return TZ.$('#' + id).value; }
    function run() {
      TZ.clearError();
      var cta = TZ.$$('input[name=cta]:checked').map(function (c) { return c.value; });
      var r = generate({ title: v('title'), summary: v('summary'), keywords: v('keywords'), links: v('links'), timestamps: v('timestamps'), channel: v('channel'), cta: cta });
      if (r.error) { TZ.error(r.error); return; }
      current = r.text; out.value = current; count.textContent = r.length + ' / ' + LIMIT + ' characters';
    }
    TZ.$('#btn-generate').addEventListener('click', run);
    TZ.bindActions({
      title: 'YouTube Description Generator',
      getText: function () { return out.value.trim() === '' ? '' : out.value; },
      reset: function () {
        ['title', 'summary', 'keywords', 'links', 'timestamps', 'channel'].forEach(function (i) { TZ.$('#' + i).value = ''; });
        TZ.$$('input[name=cta]').forEach(function (c) { c.checked = c.value === 'subscribe'; });
        out.value = ''; current = ''; count.textContent = '0 / ' + LIMIT + ' characters';
      }
    });
  });
})(typeof window !== 'undefined' ? window : globalThis);
