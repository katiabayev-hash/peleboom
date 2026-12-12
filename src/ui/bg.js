// Backgrounds: gradient canvas texture (works in WebGL and Canvas) + slow floating sparkles for depth.
FB.BG = {
  PALETTES: {
    title:   ['#2a1677', '#4A2BB0', '#7a4fd6'],
    worlds:  ['#14104a', '#2b1c86', '#3f6fd0'],
    science: ['#0f2a5c', '#1f5fae', '#59b9f0'],
    nature:  ['#0c3b2a', '#1f7a4c', '#7fd18a'],
    space:   ['#05051a', '#1b1550', '#4a3aa8'],
    dance:   ['#2a0b4a', '#7a1f8c', '#ff5f8f'],
    balloon: ['#2a6fd6', '#6cb8ff', '#d6f0ff'],
    adventure: ['#123a22', '#2f6b2f', '#c9963a'],
    body:    ['#0b3a47', '#137a86', '#7fd6c8'],
    quiz:    ['#1a1150', '#33208f', '#4d7fdc'],
    result:  ['#3a1a7a', '#6a35c9', '#ff9a6e']
  },
  texture: function (scene, name) {
    var key = 'bg_' + name;
    if (scene.textures.exists(key)) return key;
    var t = scene.textures.createCanvas(key, FB.W, FB.H), ctx = t.getContext();
    var p = this.PALETTES[name] || this.PALETTES.title;
    var g = ctx.createLinearGradient(0, 0, 0, FB.H);
    g.addColorStop(0, p[0]); g.addColorStop(0.55, p[1]); g.addColorStop(1, p[2]);
    ctx.fillStyle = g; ctx.fillRect(0, 0, FB.W, FB.H);
    // soft light blobs
    [[0.15, 0.2, 420, 'rgba(255,210,63,0.10)'], [0.85, 0.75, 520, 'rgba(95,216,196,0.12)'], [0.6, 0.1, 380, 'rgba(255,111,168,0.08)']]
      .forEach(function (b) {
        var r = ctx.createRadialGradient(b[0] * FB.W, b[1] * FB.H, 0, b[0] * FB.W, b[1] * FB.H, b[2]);
        r.addColorStop(0, b[3]); r.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = r; ctx.fillRect(0, 0, FB.W, FB.H);
      });
    t.refresh();
    return key;
  },
  // Soft round glow (white, tint it) and a 4-point twinkle, drawn once into textures.
  fx: function (scene) {
    if (!scene.textures.exists('fx_glow')) {
      var t = scene.textures.createCanvas('fx_glow', 128, 128), c = t.getContext();
      var g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
      g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,0.45)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = g; c.fillRect(0, 0, 128, 128); t.refresh();
    }
    if (!scene.textures.exists('fx_twinkle')) {
      var u = scene.textures.createCanvas('fx_twinkle', 64, 64), d = u.getContext();
      var r = d.createRadialGradient(32, 32, 0, 32, 32, 14);
      r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(1, 'rgba(255,255,255,0)');
      d.fillStyle = r; d.fillRect(0, 0, 64, 64);
      d.fillStyle = 'rgba(255,255,255,0.95)';
      d.beginPath(); d.moveTo(32, 0); d.lineTo(35, 29); d.lineTo(64, 32); d.lineTo(35, 35); d.lineTo(32, 64); d.lineTo(29, 35); d.lineTo(0, 32); d.lineTo(29, 29); d.closePath(); d.fill();
      u.refresh();
    }
  },
  add: function (scene, name, sparkles) {
    scene.add.image(FB.W / 2, FB.H / 2, this.texture(scene, name));
    var n = sparkles === undefined ? 34 : sparkles;
    for (var i = 0; i < n; i++) {
      var x = Math.random() * FB.W, y = Math.random() * FB.H, r = 2 + Math.random() * 5;
      var dot = scene.add.circle(x, y, r, Math.random() < 0.5 ? FB.C.yellow : FB.C.white, 0.15 + Math.random() * 0.35);
      scene.tweens.add({ targets: dot, y: y - 40 - Math.random() * 60, alpha: 0.05, duration: 3000 + Math.random() * 4000,
        yoyo: true, repeat: -1, ease: 'Sine.easeInOut', delay: Math.random() * 2000 });
    }
  }
};
