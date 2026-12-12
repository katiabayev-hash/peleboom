// Start: wait for the Hebrew font (so text is drawn with Rubik), then launch Phaser.
(function () {
  // Which renderer: WebGL when it works well, otherwise Canvas (draws the same game, a bit slower).
  // ?canvas=1 / ?webgl=1 force one. Old TV browsers (legacy build) and GPUs with small textures get Canvas.
  FB.renderer = function () {
    var q = location.search;
    if (/[?&]canvas=1/.test(q)) return Phaser.CANVAS;
    if (/[?&]webgl=1/.test(q)) return Phaser.WEBGL;
    if (window.PB && PB.mode === 'legacy') return Phaser.CANVAS;
    try {
      var c = document.createElement('canvas'), g = c.getContext('webgl') || c.getContext('experimental-webgl');
      if (!g || g.getParameter(g.MAX_TEXTURE_SIZE) < 2048) return Phaser.CANVAS;
    } catch (e) { return Phaser.CANVAS; }
    return Phaser.AUTO;
  };
  // Screen fit. Phones and computers: the game fills the window (Phaser FIT keeps 16:9, centred).
  // TVs: many TV browsers report a page wider than the picture they show, and TVs crop the edges (overscan),
  // so the right side was cut. In TV mode the stage is measured from the smallest reliable size and kept
  // inside a safe frame (default 92% of the screen, centred). ?safe=80..100 changes it and is remembered.
  FB.safeArea = function () {
    var m = /[?&]safe=(\d+)/.exec(location.search), v = null;
    try {
      if (m) { v = Math.max(70, Math.min(100, +m[1])); localStorage.setItem('pb_safe', String(v)); }
      else if (localStorage.getItem('pb_safe')) v = +localStorage.getItem('pb_safe');
    } catch (e) { if (m) v = Math.max(70, Math.min(100, +m[1])); }
    if (v) return v / 100;
    return FB.isTV ? 0.92 : 1;
  };
  FB.fitStage = function () {
    var el = document.getElementById('game'), k = FB.safeArea();
    if (!el) return;
    if (k >= 1 && !FB.isTV) { el.style.left = '0px'; el.style.top = '0px'; el.style.width = '100%'; el.style.height = '100%'; return; }
    var de = document.documentElement, big = 100000;
    var vw = Math.min(window.innerWidth || big, de.clientWidth || big), vh = Math.min(window.innerHeight || big, de.clientHeight || big);
    // a TV browser that says the page is wider than the screen: trust the screen (CSS pixels on most TVs)
    if (window.screen && screen.width && screen.width < vw && screen.width >= 640) vw = screen.width;
    if (window.screen && screen.height && screen.height < vh && screen.height >= 360) vh = screen.height;
    var w = Math.floor(vw * k), h = Math.floor(vh * k);
    el.style.width = w + 'px'; el.style.height = h + 'px';
    el.style.left = Math.floor((vw - w) / 2) + 'px'; el.style.top = Math.floor((vh - h) / 2) + 'px';
  };
  function refit() {
    FB.fitStage();
    if (FB.game && FB.game.scale) FB.game.scale.refresh();
  }
  // Phones: the game is wide. Held upright -> a "turn the phone" screen; the first tap asks for full screen in landscape
  // (works on Android; iPhone ignores it, then the turn screen stays until the phone is turned). TVs and computers never see it.
  var phone = ('ontouchstart' in window || navigator.maxTouchPoints > 0) && !FB.isTV && Math.min(screen.width, screen.height) < 820;
  var skipped = false;
  function checkTurn() {
    var box = document.getElementById('pb-rotate');
    if (!box) return;
    box.style.display = phone && !skipped && window.innerHeight > window.innerWidth ? 'block' : 'none';
  }
  if (phone) {
    var askLandscape = function () {
      document.removeEventListener('touchend', askLandscape, true);
      var de = document.documentElement, fs = de.requestFullscreen || de.webkitRequestFullscreen;
      try {
        var p = fs && fs.call(de);
        var lock = function () { try { var q = screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape'); if (q && q.catch) q.catch(function () {}); } catch (e) {} };
        if (p && p.then) p.then(lock, function () {}); else lock();
      } catch (e) {}
    };
    document.addEventListener('touchend', askLandscape, true);
    var skip = document.getElementById('pb-rotate-skip');
    if (skip) skip.addEventListener('click', function (e) { e.stopPropagation(); skipped = true; checkTurn(); });
  }
  checkTurn();
  window.addEventListener('resize', function () { checkTurn(); });
  window.addEventListener('resize', refit);
  try { if (localStorage.getItem('pb_sound') === '0') FB.Audio.on = false; } catch (e) {}
  window.addEventListener('orientationchange', function () { setTimeout(refit, 300); });

  function start() {
    FB.fitStage();
    var el = document.getElementById('loading');
    if (el) el.parentNode.removeChild(el);
    FB.platform.init();
    FB.Remote.init();
    FB.game = new Phaser.Game({
      type: FB.renderer(),
      parent: 'game',
      width: FB.W, height: FB.H,
      backgroundColor: '#1b0f4a',
      scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
      input: { keyboard: false },          // keys go through FB.Remote / the platform layer
      render: { antialias: true },
      fps: { forceSetTimeOut: /[?&]loop=timeout/.test(location.search), target: 60 },   // test aid for hidden previews
      scene: [FB.BootScene, FB.TitleScene, FB.ProfileScene, FB.WorldsScene, FB.LevelsScene, FB.QuizScene, FB.DanceScene, FB.MemoryScene, FB.BalloonScene, FB.MazeScene, FB.BodyScene, FB.ResultScene]
    });
    // ?fps=1 : frame-rate counter in the corner, to check how smooth the game runs on a real TV (60 = smooth, under 30 = heavy)
    if (/[?&]fps=1/.test(location.search)) {
      var box = document.createElement('div');
      box.style.cssText = 'position:fixed;left:8px;top:8px;z-index:99;background:rgba(0,0,0,.7);color:#7f7;font:bold 28px monospace;padding:4px 10px;border-radius:6px';
      document.body.appendChild(box);
      setInterval(function () { box.textContent = 'FPS ' + Math.round(FB.game.loop.actualFps); }, 500);
    }
  }
  var done = false;
  function go() { if (!done) { done = true; start(); } }
  if (document.fonts && document.fonts.load) {
    try { Promise.all(['500', '700', '800'].map(function (w) { return document.fonts.load(w + ' 40px Rubik', 'אבג 123'); })).then(go, go); }
    catch (e) { go(); }
    setTimeout(go, 2500);          // never block on a slow TV
  } else go();
})();
