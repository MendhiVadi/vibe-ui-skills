'use strict';

// The bar at the top of each full landing page: back, name, copy the prompt, copy the frames.
// Its styles live in a shadow root, so the page and the bar cannot affect each other.
// ?plain leaves the bar out (used when the frames are captured).
(function () {
  if (/[?&]plain\b/.test(location.search) || window.parent !== window) return;
  var id = (location.pathname.match(/full-([a-z]+)\.html$/) || [])[1];
  if (!id) return;
  document.documentElement.style.setProperty('--bar', '48px');
  document.documentElement.style.scrollPaddingTop = '48px';
  document.body.style.paddingTop = '48px';

  var hostNode = document.createElement('div');
  hostNode.style.cssText = 'all:initial;position:fixed;top:0;left:0;right:0;height:48px;z-index:2147483000';
  var root = hostNode.attachShadow({ mode: 'open' });
  root.innerHTML =
    '<style>*{box-sizing:border-box}div.b{height:48px;display:flex;align-items:center;gap:10px;padding:0 14px;background:#131516;color:#eef0f0;font:600 14px/1 "Segoe UI Variable Text","Segoe UI",system-ui,sans-serif}' +
    'a{color:#b9c0c3;text-decoration:none;white-space:nowrap;padding:10px 0}a:hover{color:#fff}' +
    'b{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:600;padding-left:10px;line-height:1.4}' +
    'button{font:inherit;min-height:34px;padding:0 13px;border-radius:6px;border:1px solid #474e52;background:none;color:#eef0f0;cursor:copy;white-space:nowrap}' +
    'a.v{flex:none;color:#eef0f0;padding:9px 13px;border-radius:6px;border:1px solid #474e52;line-height:14px}a.v:hover{border-color:#eef0f0}' +
    'button:hover{border-color:#eef0f0}button.p{background:#fff;color:#131516;border-color:#fff}button.p:hover{background:#dfe5ff}' +
    'button:disabled{opacity:.5;cursor:default}:focus-visible{outline:2px solid #8fa8ff;outline-offset:2px}' +
    'p{position:absolute;top:56px;right:14px;margin:0;padding:11px 14px;border-radius:8px;background:#131516;color:#fff;font:500 14px/1.35 "Segoe UI",system-ui,sans-serif;max-width:min(360px,calc(100vw - 28px));box-shadow:0 6px 24px rgb(0 0 0/.3)}p:empty{display:none}' +
    '@media(max-width:620px){b,.f{display:none}a{flex:1}a i{display:none}}i{font-style:normal}</style>' +
    '<div class="b"><a href="landing.html">&larr; All<i> landing pages</i></a><b></b>' +
    '<a class="v" download title="Share this video with your AI next to the prompt">Save video</a>' +
    '<button type="button" class="f" title="Copies eight frames as one picture, for an AI that cannot open video">Copy frames</button>' +
    '<button type="button" class="p" disabled>Copy prompt</button></div><p role="status"></p>';
  document.body.prepend(hostNode);

  var note = root.querySelector('p'), main = root.querySelector('.p'), frames = root.querySelector('.f'), timer = 0, text = '';
  var clip = root.querySelector('.v');
  clip.href = 'video/' + id + '.mp4'; clip.setAttribute('download', id + '.mp4');
  clip.addEventListener('click', function () { say('Video saved to your downloads. Attach it next to the prompt.'); });
  function say(msg) { note.textContent = msg; clearTimeout(timer); timer = setTimeout(function () { note.textContent = ''; }, 5000); }

  var script = document.createElement('script');
  script.src = 'prompt.js';
  script.onload = function () {
    InspoPrompt.fetchPage(id).then(function (p) {
      root.querySelector('b').textContent = p.brief.name;
      text = InspoPrompt.page(p);
      main.disabled = false;
    }).catch(function () { say('The prompt for this page could not be read. Reload the page.'); });
  };
  document.body.appendChild(script);

  main.addEventListener('click', function () {
    navigator.clipboard.writeText(text).then(function () {
      say('Prompt copied. In a chat such as ChatGPT, press Save video and attach the video too. The prompt tells it to take its own screenshots from it.');
    }, function () { say('Your browser blocked copying. Allow clipboard access and try again.'); });
  });

  // The clipboard takes PNG only, so the JPEG sheet is redrawn.
  function sheet() {
    return fetch('frames/' + id + '-sheet.jpg').then(function (r) {
      if (!r.ok) throw new Error('missing');
      return r.blob();
    }).then(createImageBitmap).then(function (img) {
      var c = document.createElement('canvas');
      c.width = img.width; c.height = img.height;
      c.getContext('2d').drawImage(img, 0, 0);
      return new Promise(function (done, fail) { c.toBlob(function (b) { b ? done(b) : fail(new Error('empty')); }, 'image/png'); });
    });
  }
  frames.addEventListener('click', function () {
    if (!window.ClipboardItem) { window.open('frames/' + id + '-sheet.jpg', '_blank'); return; }
    navigator.clipboard.write([new ClipboardItem({ 'image/png': sheet() })]).then(function () {
      say('Frames copied as one picture. Paste it next to the prompt.');
    }, function () { say('The picture could not be copied. Open it here instead: frames/' + id + '-sheet.jpg'); });
  });
})();
