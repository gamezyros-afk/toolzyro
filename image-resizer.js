/* Tool: Image Resizer (runs fully in the browser, images never leave the device) */
(function (root) {
  'use strict';

  var MAX_DIM = 8000;
  var MAX_BYTES = 25 * 1024 * 1024;
  var TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/bmp'];
  var EXT = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };

  function computeSize(o) {
    var ow = Number(o.origW), oh = Number(o.origH);
    if (!ow || !oh) return { error: 'Please upload an image first.' };
    var w, h;
    if (o.unit === 'percent') {
      var p = Number(o.percent);
      if (!isFinite(p) || p <= 0) return { error: 'Enter a percentage greater than 0.' };
      if (p > 500) return { error: 'Percentage must be 500 or less.' };
      w = Math.round(ow * p / 100); h = Math.round(oh * p / 100);
    } else {
      w = Number(o.width); h = Number(o.height);
      if (o.lock) {
        if (o.changed === 'height') { if (!isFinite(h) || h <= 0) return { error: 'Enter a valid height.' }; w = Math.round(h * ow / oh); }
        else { if (!isFinite(w) || w <= 0) return { error: 'Enter a valid width.' }; h = Math.round(w * oh / ow); }
      } else {
        if (!isFinite(w) || w <= 0 || !isFinite(h) || h <= 0) return { error: 'Enter a valid width and height.' };
        w = Math.round(w); h = Math.round(h);
      }
    }
    if (w < 1 || h < 1) return { error: 'The resulting size is too small.' };
    if (w > MAX_DIM || h > MAX_DIM) return { error: 'Maximum supported size is ' + MAX_DIM + ' pixels per side.' };
    return { width: w, height: h };
  }

  function validateFile(f) {
    if (!f) return 'Please choose an image file.';
    if (TYPES.indexOf(f.type) < 0) return 'Unsupported file type. Please upload a JPG, PNG, WEBP, GIF or BMP image.';
    if (f.size > MAX_BYTES) return 'File is too large. Maximum size is 25 MB.';
    return null;
  }

  var api = { computeSize: computeSize, validateFile: validateFile };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof document === 'undefined') return;

  document.addEventListener('DOMContentLoaded', function () {
    var TZ = root.TZ, img = null, file = null, resultBlob = null, resultInfo = '', lastUrl = null;
    var fileEl = TZ.$('#file'), prev = TZ.$('#preview'), out = TZ.$('#out');
    var wEl = TZ.$('#width'), hEl = TZ.$('#height'), lock = TZ.$('#lock'), unit = TZ.$('#unit');
    var emptyPrev = '<span class="hint">Your image preview will appear here.</span>';

    function setUnit() {
      TZ.$$('.u-px').forEach(function (e) { e.classList.toggle('hidden', unit.value !== 'px'); });
      TZ.$$('.u-pc').forEach(function (e) { e.classList.toggle('hidden', unit.value !== 'percent'); });
    }
    unit.addEventListener('change', setUnit); setUnit();
    TZ.$('#format').addEventListener('change', function () { TZ.$('#q-wrap').classList.toggle('hidden', TZ.$('#format').value === 'image/png'); });

    fileEl.addEventListener('change', function () {
      TZ.clearError(); resultBlob = null; out.innerHTML = '';
      TZ.$('#btn-download').disabled = true;
      var f = fileEl.files[0];
      if (!f) return;
      var err = validateFile(f);
      if (err) { TZ.error(err); fileEl.value = ''; img = null; prev.innerHTML = emptyPrev; return; }
      var url = URL.createObjectURL(f);
      var im = new Image();
      im.onload = function () {
        img = im; file = f;
        wEl.value = im.naturalWidth; hEl.value = im.naturalHeight;
        prev.innerHTML = ''; im.alt = 'Uploaded image preview'; prev.appendChild(im);
        TZ.$('#orig-info').textContent = f.name + ' • ' + im.naturalWidth + ' × ' + im.naturalHeight + ' px • ' + TZ.bytes(f.size);
      };
      im.onerror = function () { TZ.error('This image could not be read. It may be corrupted.'); img = null; prev.innerHTML = emptyPrev; };
      im.src = url;
    });

    wEl.addEventListener('input', function () { if (img && lock.checked && unit.value === 'px' && Number(wEl.value) > 0) hEl.value = Math.round(wEl.value * img.naturalHeight / img.naturalWidth); });
    hEl.addEventListener('input', function () { if (img && lock.checked && unit.value === 'px' && Number(hEl.value) > 0) wEl.value = Math.round(hEl.value * img.naturalWidth / img.naturalHeight); });

    TZ.$('#btn-generate').addEventListener('click', function () {
      TZ.clearError();
      if (!img) { TZ.error('Please upload an image first.'); return; }
      var s = computeSize({ origW: img.naturalWidth, origH: img.naturalHeight, unit: unit.value, percent: TZ.$('#percent').value, width: wEl.value, height: hEl.value, lock: false });
      if (s.error) { TZ.error(s.error); return; }
      var type = TZ.$('#format').value, q = Number(TZ.$('#quality').value) / 100;
      var c = document.createElement('canvas'); c.width = s.width; c.height = s.height;
      var ctx = c.getContext('2d');
      if (type === 'image/jpeg') { ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, c.width, c.height); }
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, 0, 0, s.width, s.height);
      c.toBlob(function (blob) {
        if (!blob) { TZ.error('Your browser could not create this format. Try PNG or JPG.'); return; }
        resultBlob = blob; resultInfo = 'Resized to ' + s.width + ' x ' + s.height + ' px (' + TZ.bytes(blob.size) + ')';
        if (lastUrl) URL.revokeObjectURL(lastUrl);
        lastUrl = URL.createObjectURL(blob);
        out.innerHTML = '<div class="stats"><div class="stat big"><small>New size</small><b>' + s.width + ' × ' + s.height + ' px</b></div><div class="stat"><small>File size</small><b>' + TZ.bytes(blob.size) + '</b></div><div class="stat"><small>Original</small><b>' + TZ.bytes(file.size) + '</b></div></div>';
        var im = new Image(); im.src = lastUrl; im.alt = 'Resized image'; im.style.maxHeight = '260px'; im.style.borderRadius = '10px'; im.style.marginTop = '14px';
        out.appendChild(im);
        TZ.$('#btn-download').disabled = false;
      }, type, q);
    });

    TZ.$('#btn-download').addEventListener('click', function () {
      if (!resultBlob) { TZ.error('Resize an image first.'); return; }
      var a = document.createElement('a');
      a.href = lastUrl;
      var base = (file.name || 'image').replace(/\.[^.]+$/, '');
      a.download = base + '-resized.' + (EXT[resultBlob.type] || 'png');
      document.body.appendChild(a); a.click(); a.remove();
    });

    TZ.bindActions({
      title: 'Image Resizer',
      getText: function () { return resultInfo; },
      reset: function () {
        fileEl.value = ''; img = null; file = null; resultBlob = null; resultInfo = '';
        wEl.value = ''; hEl.value = ''; TZ.$('#percent').value = 50; unit.value = 'px'; setUnit();
        TZ.$('#format').value = 'image/jpeg'; TZ.$('#quality').value = 90; TZ.$('#q-wrap').classList.remove('hidden');
        prev.innerHTML = emptyPrev; out.innerHTML = ''; TZ.$('#orig-info').textContent = ''; TZ.$('#btn-download').disabled = true;
      }
    });
  });
})(typeof window !== 'undefined' ? window : globalThis);
