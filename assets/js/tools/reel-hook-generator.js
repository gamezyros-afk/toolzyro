/* Tool: Reel Hook Generator */
(function (root) {
  'use strict';

  var HOOKS = {
    curiosity: [
      'Nobody tells you this about {T}, but it changes everything.',
      'I wish I knew this about {T} a year ago.',
      'Here is the {T} secret most people never find out.',
      'Wait until you see what happens with {T}.',
      'This one {T} trick took me 2 minutes to learn.'
    ],
    shock: [
      'Stop scrolling. You are doing {T} completely wrong.',
      'This {T} mistake is costing you more than you think.',
      'I cannot believe this works for {T}.',
      'Please do not make this {T} mistake.',
      'Everything you know about {T} is a lie.'
    ],
    story: [
      'A year ago I knew nothing about {T}. Today, this happened.',
      'I tried {T} for 7 days and this is the honest result.',
      'Three months of {T}. Here is the truth.',
      'My biggest {T} failure taught me this.',
      'Story time: how {T} changed my routine.'
    ],
    educational: [
      '3 things every beginner should know about {T}.',
      'Here is how to start {T} from zero in 60 seconds.',
      'The 30 second guide to {T}.',
      'If you want better {T}, do this first.',
      'Save this for later: the simplest {T} checklist.'
    ],
    challenge: [
      'Can I master {T} in just one day? Let us find out.',
      'I challenge you to try {T} for 3 days. Ready?',
      'Try {T} with me and watch what happens.',
      'Day 1 of {T}. Follow along to see the results.',
      'Beat this {T} challenge and comment your score.'
    ]
  };

  function clean(s) { return String(s == null ? '' : s).trim().replace(/\s+/g, ' '); }

  function generate(topic, style, count) {
    topic = clean(topic);
    if (!topic) return { error: 'Please enter your reel topic or niche.' };
    if (topic.length > 50) return { error: 'Topic must be 50 characters or fewer.' };
    count = Math.min(Math.max(parseInt(count, 10) || 8, 3), 15);
    var keys = HOOKS[style] ? [style] : Object.keys(HOOKS);
    var t = topic.toLowerCase();
    var out = [];
    keys.forEach(function (k) { HOOKS[k].forEach(function (h) { out.push(h.replace(/\{T\}/g, t)); }); });
    for (var i = out.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = out[i]; out[i] = out[j]; out[j] = x; }
    return { list: out.slice(0, count) };
  }

  var api = { generate: generate, HOOKS: HOOKS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof document === 'undefined') return;

  document.addEventListener('DOMContentLoaded', function () {
    var TZ = root.TZ, out = TZ.$('#out'), current = [];
    var empty = '<div class="placeholder">Your reel hooks will appear here.</div>';
    function run() {
      TZ.clearError();
      var r = generate(TZ.$('#topic').value, TZ.$('#style').value, TZ.$('#count').value);
      if (r.error) { TZ.error(r.error); out.innerHTML = empty; current = []; return; }
      current = r.list; TZ.renderList(out, current);
    }
    TZ.$('#btn-generate').addEventListener('click', run);
    TZ.$('#topic').addEventListener('keydown', function (e) { if (e.key === 'Enter') run(); });
    TZ.bindActions({
      title: 'Reel Hook Generator',
      getText: function () { return current.join('\n'); },
      reset: function () { TZ.$('#topic').value = ''; TZ.$('#style').value = 'all'; TZ.$('#count').value = '8'; current = []; out.innerHTML = empty; }
    });
  });
})(typeof window !== 'undefined' ? window : globalThis);
