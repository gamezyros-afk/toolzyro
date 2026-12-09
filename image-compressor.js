/* Tool: Image Compressor (client side, multiple images, nothing is uploaded) */
(function (root) {
  'use strict';

  var MAX_FILES = 10;
  var MAX_BYTES = 25 * 1024 * 1024;
  var TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/bmp', 'image/gif'];

  function validate(files) {
    if (!files || !files.length) return { error: 'Please choose at least one image.' };
    if (files.length > MAX_FILES) return { error: 'You can compress up to ' + MAX_FILES + ' images at a time.' };
    var ok = [], skipped = [];
    for (var i = 0; i < files.length; i++) {
      var f = files[i];
      if (TYPES.indexOf(f.type) < 0) skipped.push(f.name + ' (unsupported type)');
      else if (f.size > MAX_BYTES) skipped.push(f.name + ' (over 25 MB)');
      else ok.push(f);
    }
    if (!ok.length) return { error: 'None of the selected files can be compressed: ' + skipped.join(', ') + '.' };
    return { files: ok, skipped: skipped };
  }

  function savings(orig, now) {
    if (!orig) return 0;
    return Math.round((1 - now / orig) * 1000) / 10;
  }

  function targetSize(w, h, maxW) {
    maxW = Number(maxW);
    if (!maxW || maxW >= w) return { width: w, height: h };
    return { width: Math.round(maxW), height: Math.max(1, Math.round(h * maxW / w)) };
  }

  var api = { validate: validate, savings: savings, targetSize: targetSize };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof document === 'undefined') return;

  document.addEventListener('DOMContentLoaded', function () {
    var TZ = root.TZ, out = TZ.$('#out'), results = [], urls = [];
    var fileEl = TZ.$('#file'), qEl = TZ.$('#quality'), qLabel = TZ.$('#q-label');
    qEl.addEventListener('input', function () { qLabel.textContent = qEl.value + '%'; });

    function load(f) {
      return new Promise(function (resolve, reject) {
        var url = URL.createObjectURL(f), im = new Image();
        im.onload = function () { URL.revokeObjectURL(url); resolve(im); };
        im.onerror = function () { URL.revokeObjectURL(url); reject(new Error('unreadable')); };
        im.src = url;
      });
    }
    function toBlob(c, type, q) { return new Promise(function (r) { c.toBlob(r, type, q); }); }

    function compress(f) {
      var fmt = TZ.$('#format').value;
      var type = fmt === 'auto' ? (f.type === 'image/jpeg' ? 'image/jpeg' : 'image/webp') : fmt;
      return load(f).then(function (im) {
        var s = targetSize(im.naturalWidth, im.naturalHeight, TZ.$('#maxw').value);
        var c = document.createElement('canvas'); c.width = s.width; c.height = s.height;
        var ctx = c.getContext('2d');
        if (type === 'image/jpeg') { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height); }
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(im, 0, 0, s.width, s.height);
        return toBlob(c, type, Number(qEl.value) / 100).then(function (blob) {
          if (!blob) throw new Error('encode');
          if (blob.type !== type) { // browser fell back to PNG: webp unsupported
            return toBlob(c, 'image/jpeg', Number(qEl.value) / 100);
          }
          return blob;
        }).then(function (blob) { return { file: f, blob: blob, w: s.width, h: s.height }; });
      });
    }

    function ext(t) { return t === 'image/jpeg' ? 'jpg' : t === 'image/webp' ? 'webp' : 'png'; }

    function render(skipped) {
      urls.forEach(URL.revokeObjectURL); urls = [];
      var totalO = 0, totalN = 0;
      var h = '<div class="results">';
      results.forEach(function (r, i) {
        totalO += r.file.size; totalN += Math.min(r.blob.size, r.file.size);
        var u = URL.createObjectURL(r.blob); urls.push(u);
        var worse = r.blob.size >= r.file.size;
        h += '<div class="result-item" style="flex-wrap:wrap"><span><strong>' + TZ.esc(r.file.name) + '</strong><br><small class="hint">' + TZ.bytes(r.file.size) + ' → ' + TZ.bytes(r.blob.size) + ' • ' + r.w + '×' + r.h + ' px • ' +
          (worse ? 'already well optimised' : 'saved ' + savings(r.file.size, r.blob.size) + '%') + '</small></span>' +
          '<a class="btn btn-sm btn-primary" download="' + TZ.esc(r.file.name.replace(/\.[^.]+$/, '') + '-compressed.' + ext(r.blob.type)) + '" href="' + u + '">Download</a></div>';
      });
      h += '</div>';
      var tot = '<div class="stats" style="margin-bottom:14px"><div class="stat big"><small>Total saved</small><b>' + savings(totalO, totalN) + '%</b></div><div class="stat"><small>Before</small><b>' + TZ.bytes(totalO) + '</b></div><div class="stat"><small>After</small><b>' + TZ.bytes(totalN) + '</b></div></div>';
      out.innerHTML = tot + h + (skipped && skipped.length ? '<p class="hint" style="margin-top:12px">Skipped: ' + TZ.esc(skipped.join(', ')) + '</p>' : '');
    }

    TZ.$('#btn-generate').addEventListener('click', function () {
      TZ.clearError();
      var v = validate(fileEl.files);
      if (v.error) { TZ.error(v.error); return; }
      var mw = TZ.$('#maxw').value;
      if (mw !== '' && (!isFinite(Number(mw)) || Number(mw) < 16)) { TZ.error('Maximum width must be a number of at least 16 pixels, or leave it empty.'); return; }
      out.innerHTML = '<div class="placeholder">Compressing ' + v.files.length + ' image(s)...</div>';
      Promise.all(v.files.map(function (f) { return compress(f).catch(function () { return { fail: f.name }; }); })).then(function (rs) {
        results = rs.filter(function (r) { return !r.fail; });
        var failed = rs.filter(function (r) { return r.fail; }).map(function (r) { return r.fail + ' (could not be read)'; });
        if (!results.length) { out.innerHTML = ''; TZ.error('None of the images could be compressed. Please try other files.'); return; }
        render(v.skipped.concat(failed));
      });
    });

    TZ.bindActions({
      title: 'Image Compressor',
      getText: function () {
        if (!results.length) return '';
        var o = 0, n = 0; results.forEach(function (r) { o += r.file.size; n += Math.min(r.blob.size, r.file.size); });
        return 'Compressed ' + results.length + ' image(s): ' + TZ.bytes(o) + ' to ' + TZ.bytes(n) + ' (' + savings(o, n) + '% smaller)';
      },
      reset: function () { fileEl.value = ''; results = []; urls.forEach(URL.revokeObjectURL); urls = []; qEl.value = 75; qLabel.textContent = '75%'; TZ.$('#maxw').value = ''; TZ.$('#format').value = 'auto'; out.innerHTML = '<div class="placeholder">Your compressed images will appear here.</div>'; }
    });
  });
})(typeof window !== 'undefined' ? window : globalThis);
