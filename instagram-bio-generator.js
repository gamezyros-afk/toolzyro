/* Tool: Instagram Bio Generator (max 150 characters per bio) */
(function (root) {
  'use strict';

  var LIMIT = 150;
  var SEPS = ['|', '•', '✦', '→', '·'];
  var VIBE = {
    cool: ['Living my own script', 'Not for everyone', 'Quiet mind, loud goals', 'Built different', 'Making moves, not excuses'],
    funny: ['Professional overthinker', 'Powered by chai and chaos', 'Here for the memes', 'Serious about snacks', 'Doing my best (it is a low bar)'],
    professional: ['Helping people grow', 'Quality over quantity', 'Building something meaningful', 'Open to collaborations', 'Turning ideas into results'],
    aesthetic: ['Collecting moments', 'Soft heart, strong vibes', 'Finding beauty in small things', 'Golden hour chaser', 'Made of stardust and coffee'],
    motivational: ['Dream. Plan. Do.', 'Progress over perfection', 'Small steps, big dreams', 'Consistency is the key', 'Rise and grind, then rest']
  };
  var CTA = { none: '', dm: 'DM for collabs', link: 'Link below', follow: 'Follow for more', order: 'DM to order' };

  function clean(s) { return String(s == null ? '' : s).trim().replace(/\s+/g, ' '); }

  function generate(o) {
    var name = clean(o.name), niche = clean(o.niche);
    var interests = clean(o.interests).split(',').map(clean).filter(Boolean).slice(0, 4);
    if (!niche && !name && !interests.length) return { error: 'Please enter at least your niche, name or interests.' };
    if (name.length > 30 || niche.length > 40) return { error: 'Name (30) or niche (40) is too long.' };
    if (interests.some(function (i) { return i.length > 25; })) return { error: 'Each interest must be 25 characters or fewer.' };
    var vibe = VIBE[o.vibe] ? o.vibe : 'cool';
    var cta = CTA[o.cta] != null ? CTA[o.cta] : '';
    var lines = VIBE[vibe];
    var out = [], seen = {};
    function add(parts) {
      for (var s = 0; s < SEPS.length && out.length < 12; s++) {
        var p = parts.filter(Boolean);
        var text = p.join(' ' + SEPS[s] + ' ');
        if (text.length <= LIMIT && !seen[text]) { seen[text] = 1; out.push(text); return; }
      }
      var short = parts.filter(Boolean).slice(0, 2).join(' ' + SEPS[0] + ' ');
      if (short.length <= LIMIT && !seen[short]) { seen[short] = 1; out.push(short); }
    }
    var intStr = interests.join(' ' + '•' + ' ');
    for (var i = 0; i < lines.length; i++) {
      var line = lines[i];
      add([name, niche, line, cta]);
      if (intStr) add([niche || name, intStr, line, cta]);
      if (out.length >= 10) break;
    }
    if (niche) add([niche + ' ' + (name ? 'by ' + name : ''), lines[0], cta]);
    if (!out.length) return { error: 'Could not build a bio within 150 characters. Try shorter inputs.' };
    return { list: out.slice(0, 10) };
  }

  var api = { generate: generate, LIMIT: LIMIT };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof document === 'undefined') return;

  document.addEventListener('DOMContentLoaded', function () {
    var TZ = root.TZ, out = TZ.$('#out'), current = [];
    var empty = '<div class="placeholder">Your Instagram bios will appear here.</div>';
    function v(id) { return TZ.$('#' + id).value; }
    function run() {
      TZ.clearError();
      var r = generate({ name: v('name'), niche: v('niche'), interests: v('interests'), vibe: v('vibe'), cta: v('cta') });
      if (r.error) { TZ.error(r.error); out.innerHTML = empty; current = []; return; }
      current = r.list;
      TZ.renderList(out, current, { meta: function (t) { return t.length + '/' + LIMIT; } });
    }
    TZ.$('#btn-generate').addEventListener('click', run);
    TZ.bindActions({
      title: 'Instagram Bio Generator',
      getText: function () { return current.join('\n\n'); },
      reset: function () { ['name', 'niche', 'interests'].forEach(function (i) { TZ.$('#' + i).value = ''; }); TZ.$('#vibe').value = 'cool'; TZ.$('#cta').value = 'none'; current = []; out.innerHTML = empty; }
    });
  });
})(typeof window !== 'undefined' ? window : globalThis);
