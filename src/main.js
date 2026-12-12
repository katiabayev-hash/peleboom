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
  function start() {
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
      scene: [FB.BootScene, FB.TitleScene, FB.ProfileScene, FB.WorldsScene, FB.LevelsScene, FB.QuizScene, FB.DanceScene, FB.MemoryScene, FB.BalloonScene, FB.ResultScene]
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
