/* Tool: Funny Caption Generator */
(function (root) {
  'use strict';

  var POOLS = {
    selfie: [
      'I woke up like this. Then I woke up again with filters.',
      'Not a model, but this angle is working for me.',
      'Selfie game strong, battery level weak.',
      'Smile is on, brain is still buffering.',
      'Face card never declines.'
    ],
    food: [
      'I am on a seafood diet. I see food and I eat it.',
      'Life is short. Eat the dessert first.',
      'Calories do not count when the food is this good.',
      'My love language is second helpings.',
      'Food is my happy place and this plate is the address.'
    ],
    travel: [
      'Collecting memories, not things. Also collecting extra luggage.',
      'My bank account said no, my wanderlust said yes.',
      'Not lost, just exploring with no plan.',
      'Out of office, into the wild.',
      'Take me anywhere except my inbox.'
    ],
    gym: [
      'Gym ho gaya, now where is the biryani?',
      'I do not sweat, my fat cries.',
      'Squats now, snacks later.',
      'Leg day survivors, we salute you.',
      'Fit in progress. Please wait.'
    ],
    friends: [
      'Friends who laugh together, argue about food together.',
      'We are not a gang, just a bunch of professionals at doing nothing.',
      'Good friends, bad decisions, great stories.',
      'Squad goals: more snacks, fewer responsibilities.',
      'Our group chat is louder than this photo.'
    ],
    coffee: [
      'But first, coffee. Then maybe a personality.',
      'Coffee is my emotional support beverage.',
      'Running on caffeine and questionable decisions.',
      'Decaf? I do not know her.',
      'Chai over everything, forever.'
    ],
    work: [
      'Meetings that could have been emails are my cardio.',
      'Working hard or hardly working? Yes.',
      'Monday called, I let it go to voicemail.',
      'My to-do list and I are not on speaking terms.',
      'Sending positive vibes and negative replies to emails.'
    ],
    general: [
      'Plot twist: I did not read the instructions.',
      'Adulting is a scam, I want a refund.',
      'I am not lazy, I am on energy-saving mode.',
      'Life is better when you are laughing at yourself.',
      'Stay weird, stay awesome.'
    ]
  };

  var TEMPLATES = [
    '{T}: because adulting is hard.',
    'Just me and my {t} against the world.',
    'I came, I saw, I {t}ed. Mostly I just posed.',
    'Keep calm and love {t}.',
    '{T} is my cardio.',
    'Life is short. Do more {t}.',
    'Me: I will be good today. Also me: {t}.',
    'They said follow your dreams, so I followed {t}.',
    'Dear {t}, you complete me.',
    'Professional {t} enthusiast, amateur everything else.',
    'No {t}, no happiness.',
    'This is my sign to do more {t}.'
  ];

  var TONES = {
    funny: function (s) { return s; },
    sarcastic: function (s) { return s.replace(/\.$/, '') + '. Totally fine. Absolutely not dramatic.'; },
    wholesome: function (s) { return s.replace(/\.$/, '') + ' (and I am grateful for it).'; }
  };

  function clean(s) { return String(s == null ? '' : s).trim().replace(/\s+/g, ' '); }

  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }

  function generate(category, topic, tone, count) {
    topic = clean(topic);
    if (topic.length > 40) return { error: 'Topic must be 40 characters or fewer.' };
    if (!POOLS[category]) category = 'general';
    count = Math.min(Math.max(parseInt(count, 10) || 8, 3), 15);
    var tf = TONES[tone] || TONES.funny;
    var list = POOLS[category].slice();
    if (topic) {
      var t = topic.toLowerCase();
      var T = topic.charAt(0).toUpperCase() + topic.slice(1);
      TEMPLATES.forEach(function (tpl) { list.push(tpl.replace(/\{T\}/g, T).replace(/\{t\}/g, t)); });
    } else {
      list = list.concat(POOLS.general);
    }
    var seen = {}, out = [];
    shuffle(list).forEach(function (s) { if (!seen[s]) { seen[s] = 1; out.push(tf(s)); } });
    return { list: out.slice(0, count) };
  }

  var api = { generate: generate, POOLS: POOLS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof document === 'undefined') return;

  document.addEventListener('DOMContentLoaded', function () {
    var TZ = root.TZ, out = TZ.$('#out'), current = [];
    var empty = '<div class="placeholder">Your captions will appear here.</div>';
    function run() {
      TZ.clearError();
      var r = generate(TZ.$('#category').value, TZ.$('#topic').value, TZ.$('#tone').value, TZ.$('#count').value);
      if (r.error) { TZ.error(r.error); return; }
      current = r.list; TZ.renderList(out, current);
    }
    TZ.$('#btn-generate').addEventListener('click', run);
    TZ.$('#topic').addEventListener('keydown', function (e) { if (e.key === 'Enter') run(); });
    TZ.bindActions({
      title: 'Funny Caption Generator',
      getText: function () { return current.join('\n'); },
      reset: function () { TZ.$('#topic').value = ''; TZ.$('#category').value = 'general'; TZ.$('#tone').value = 'funny'; TZ.$('#count').value = '8'; current = []; out.innerHTML = empty; }
    });
  });
})(typeof window !== 'undefined' ? window : globalThis);
