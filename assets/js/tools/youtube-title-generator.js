/* Tool: YouTube Title Generator */
(function (root) {
  'use strict';

  var STYLES = {
    howto: [
      'How to {T} (Step by Step Guide)',
      'How to {T} in {N} Easy Steps',
      'How to {T} Even If You Are a Beginner',
      'The Easiest Way to {T} in {Y}',
      '{T}: A Complete Beginner’s Guide',
      'Learn {T} in Under 10 Minutes'
    ],
    listicle: [
      '{N} {T} Tips You Need to Know',
      '{N} Mistakes to Avoid in {T}',
      'Top {N} {T} Ideas for {Y}',
      '{N} Secrets of {T} Nobody Tells You',
      '{N} Best {T} Hacks That Actually Work',
      '{N} Things I Wish I Knew Before {T}'
    ],
    curiosity: [
      'Why Nobody Talks About {T}',
      'The Truth About {T} (Watch Before You Start)',
      'I Tried {T} for 30 Days. Here Is What Happened',
      'This Changed How I Think About {T}',
      'What Happens When You Try {T}?',
      'Stop Doing {T} Wrong'
    ],
    review: [
      '{T} Honest Review: Is It Worth It in {Y}?',
      '{T}: Pros, Cons and My Verdict',
      '{T} vs The Rest: Which One Wins?',
      'I Tested {T} So You Do Not Have To',
      '{T} Review After 1 Month of Use',
      'Should You Buy {T}? Real Experience'
    ],
    story: [
      'My {T} Journey: From Zero to Results',
      'How {T} Changed My Life',
      'I Spent a Week on {T}. Here Is the Result',
      'The Story Behind My {T} Success',
      'A Day in My Life With {T}',
      'What {T} Taught Me in One Year'
    ]
  };

  function clean(s) { return String(s == null ? '' : s).trim().replace(/\s+/g, ' '); }
  function titleCase(s) { return s.replace(/\w\S*/g, function (w) { return w.charAt(0).toUpperCase() + w.slice(1); }); }
  function rating(len) {
    if (len <= 60) return 'Great length';
    if (len <= 70) return 'Good, may be cut on mobile';
    if (len <= 100) return 'Long, shorten if you can';
    return 'Too long (max 100)';
  }

  function generate(topic, style, year) {
    topic = clean(topic);
    if (!topic) return { error: 'Please enter your video topic.' };
    if (topic.length < 2) return { error: 'Topic is too short. Add a few more characters.' };
    if (topic.length > 60) return { error: 'Please keep the topic under 60 characters.' };
    var keys = STYLES[style] ? [style] : Object.keys(STYLES);
    var T = titleCase(topic), Y = String(year || new Date().getFullYear());
    var nums = [3, 5, 7, 10];
    var out = [], seen = {};
    keys.forEach(function (k) {
      STYLES[k].forEach(function (tpl, i) {
        var t = tpl.replace(/\{T\}/g, T).replace(/\{Y\}/g, Y).replace(/\{N\}/g, String(nums[i % nums.length]));
        if (t.length <= 100 && !seen[t]) { seen[t] = 1; out.push(t); }
      });
    });
    if (!out.length) return { error: 'Topic is too long to fit in a 100 character title. Please shorten it.' };
    if (keys.length > 1) {
      // mix evenly across styles: take two titles from each style
      var mixed = [];
      for (var n = 0; n < 2; n++) {
        keys.forEach(function (k) {
          var tpl = STYLES[k][n * 3 % STYLES[k].length];
          var t = tpl.replace(/\{T\}/g, T).replace(/\{Y\}/g, Y).replace(/\{N\}/g, String(nums[(n + 1) % nums.length]));
          if (t.length <= 100 && mixed.indexOf(t) < 0) mixed.push(t);
        });
      }
      if (mixed.length) out = mixed;
    }
    return { list: out.slice(0, 12) };
  }

  var api = { generate: generate, rating: rating };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof document === 'undefined') return;

  document.addEventListener('DOMContentLoaded', function () {
    var TZ = root.TZ, out = TZ.$('#out'), current = [];
    var empty = '<div class="placeholder">Your YouTube titles will appear here.</div>';
    function run() {
      TZ.clearError();
      var r = generate(TZ.$('#topic').value, TZ.$('#style').value);
      if (r.error) { TZ.error(r.error); out.innerHTML = empty; current = []; return; }
      current = r.list;
      TZ.renderList(out, current, { meta: function (t) { return t.length + ' chars • ' + rating(t.length); } });
    }
    TZ.$('#btn-generate').addEventListener('click', run);
    TZ.$('#topic').addEventListener('keydown', function (e) { if (e.key === 'Enter') run(); });
    TZ.bindActions({
      title: 'YouTube Title Generator',
      getText: function () { return current.join('\n'); },
      reset: function () { TZ.$('#topic').value = ''; TZ.$('#style').value = 'all'; current = []; out.innerHTML = empty; }
    });
  });
})(typeof window !== 'undefined' ? window : globalThis);
