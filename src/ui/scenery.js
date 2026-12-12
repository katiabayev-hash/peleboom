// Living backgrounds for questions: the sky behind the question shows what it is about
// (sun + rain + rainbow, sunset over the sea, night, the moon's black sky, Mars, a prism splitting light...).
// The question panel and the answer cards cover the centre, so the main picture sits in the free space on the left
// (x 0-400, y 380-760) and the atmosphere (sky colour, rain, stars, rainbow, clouds) fills the whole screen.
// Usage: this.scenery = new FB.Scenery(scene); this.scenery.set('sunrain');
FB.Scenery = function (scene) {
  FB.BG.fx(scene);
  FB.RealTex.make(scene);
  this.scene = scene;
  this.cur = null; this.name = null;
};
FB.Scenery.SKIES = {
  day: ['#2E8BF0', '#9FD8FF'], sunset: ['#3B2A8C', '#FF8A3D'], night: ['#0B0830', '#2A1E6E'], rain: ['#4D5F86', '#9AAAC6'],
  sunrain: ['#3C8FE8', '#B8E2FF'], rainbow: ['#3C8FE8', '#C9ECFF'], hot: ['#3A9BF0', '#FFE7A0'], lab: ['#141038', '#2C1F6B'],
  moon: ['#000000', '#0C0C1E'], savanna: ['#F28A3C', '#FFD98A'], deep: ['#0A3D7A', '#0B1E44'], storm: ['#1E2233', '#4A5068'],
  snow: ['#8FA8C8', '#E3ECF7'], volcano: ['#2A0F1E', '#8A2E1E'], mars: ['#C98A4B', '#E8C089'], clouds: ['#4FA3F2', '#CDEBFF'], sea: ['#2E8BF0', '#BFE6FF']
};
// which sky + which actors each scene uses; reveal = what appears only after the right answer (never give it away)
FB.Scenery.SCENES = {
  day:     { sky: 'day', sun: true, clouds: 2 },
  sunheat: { sky: 'hot', sun: 'big', clouds: 1 },
  sunset:  { sky: 'sunset', sunset: true, sea: true },
  night:   { sky: 'night', stars: 8, reveal: { moon: true, stars: 40 } },
  rain:    { sky: 'rain', clouds: 4, dark: true, rain: 1 },
  raincloud: { sky: 'rain', clouds: 4, dark: true, rain: 1 },
  sunrain: { sky: 'sunrain', sun: true, clouds: 3, dark: true, rain: 0.8, reveal: { rainbow: 1 } },
  rainbow: { sky: 'rainbow', sun: true, clouds: 1, rainbow: 1 },
  double:  { sky: 'rain', sun: true, clouds: 1, rain: 0.3, rainbow: 2 },
  prism:   { sky: 'lab', prism: true, stars: 12 },
  body:    { sky: 'lab', stars: 14 },
  drop:    { sky: 'lab', drop: true, stars: 12 },
  scatter: { sky: 'day', sun: true, air: true },
  sea:     { sky: 'sea', sun: true, sea: true, clouds: 1 },
  moon:    { sky: 'moon', sun: 'small', stars: 60, moonGround: true, earth: true },
  mars:    { sky: 'mars', sun: 'small', marsGround: true, dust: true },
  clouds:  { sky: 'clouds', sun: true, clouds: 4, big: true },
  meadow:  { sky: 'day', sun: true, clouds: 2, hills: 'green', flowers: true, butterflies: true },
  farm:    { sky: 'day', sun: true, clouds: 2, hills: 'green', farm: true },   // farm animals: barn + fence (no flowers)
  pond:    { sky: 'day', sun: true, clouds: 1, hills: 'green', pond: true, butterflies: true },
  savanna: { sky: 'savanna', sun: 'big', hills: 'gold', acacia: true },
  underwater: { sky: 'deep', rays: true, bubbles: true, seaweed: true },
  wind:    { sky: 'day', clouds: 3, fast: true, hills: 'green', leaves: true },
  storm:   { sky: 'storm', clouds: 4, dark: true, rain: 1.2, lightning: true },
  snow:    { sky: 'snow', clouds: 2, hills: 'snow', snowfall: true },
  volcano: { sky: 'volcano', stars: 10, volcano: true },
  space:   { sky: 'moon', stars: 80, earth: true },
  sunspace: { sky: 'moon', stars: 40, sun: 'big' },
  saturn:  { sky: 'moon', stars: 90 },
  iss:     { sky: 'moon', stars: 60, earth: true },
  rocket:  { sky: 'day', clouds: 2 }
};
FB.Scenery.prototype.sky = function (name) {
  var key = 'sky_' + name, s = this.scene;
  if (!s.textures.exists(key)) {
    var c = FB.Scenery.SKIES[name], t = s.textures.createCanvas(key, 4, 256), x = t.getContext();
    var g = x.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, c[0]); g.addColorStop(1, c[1]);
    x.fillStyle = g; x.fillRect(0, 0, 4, 256); t.refresh();
  }
  return s.add.image(FB.W / 2, FB.H / 2, key).setDisplaySize(FB.W, FB.H);
};
// Real filmed nature (assets/video, Pexels, see assets/sfx/CREDITS.md) replaces the drawn picture for these scenes;
// if a clip cannot play the drawn scene is used instead.
FB.Scenery.VIDEO = { meadow: 1, pond: 1, savanna: 1, underwater: 1, wind: 1, storm: 1, rain: 1, snow: 1, volcano: 1,
  sea: 'sky_sea', day: 'sky_day', scatter: 'sky_scatter', clouds: 'sky_clouds', sunheat: 'sky_sunheat', sunset: 'sky_sunset',
  raincloud: 'sky_rain', rainbow: 'sky_rainbow', double: 'sky_double', prism: 'sky_prism', drop: 'sky_drop',
  night: 'sp_stars', space: 'sp_earth', sunspace: 'sp_sun', saturn: 'sp_saturn', iss: 'sp_iss', rocket: 'sp_rocket' };
// scenes drawn while the question is asked, with a real clip that appears only after the answer (it would give it away)
FB.Scenery.REVEAL = { night: 'rev_night', sunrain: 'rev_sunrain' };
FB.Scenery.prototype.set = function (name, vid) {
  if (!FB.Scenery.SCENES[name]) name = 'day';
  if (name === this.name && !this.shown) { this.vid = vid; return; }
  var s = this.scene, old = this.cur, self = this;
  if (old) {
    s.tweens.add({ targets: old, alpha: 0, duration: 500, onComplete: function () { old.list.forEach(function (o) { if (o._ev) o._ev.remove(); }); old.destroy(); } });
  }
  var c = s.add.container(0, 0).setDepth(-10).setAlpha(0);
  this.cur = c; this.name = name; this.vid = vid; this.shown = false;
  var film = FB.Scenery.VIDEO[name];
  if (film) this.film(c, film === 1 ? name : film, function () { self.build(c, FB.Scenery.SCENES[name], true); });
  else this.build(c, FB.Scenery.SCENES[name], true);
  s.tweens.add({ targets: c, alpha: 1, duration: 600 });
};
// A looping, silent, full-screen clip that covers the screen (cropped, never stretched), slightly dimmed so the question stays readable.
FB.Scenery.prototype.film = function (c, key, fail) {
  var s = this.scene, v = s.add.video(FB.W / 2, FB.H / 2), dim = s.add.rectangle(0, 0, FB.W, FB.H, 0x000000, 0.18).setOrigin(0);
  c.add([v, dim]);
  var fit = function () {
    var w = v.video && v.video.videoWidth, h = v.video && v.video.videoHeight;
    if (w && h) { var k = Math.max(FB.W / w, FB.H / h); v.setDisplaySize(w * k, h * k); }
  };
  v.on('created', fit);
  v.on('metadata', fit);
  v.on('error', function () { v.destroy(); dim.destroy(); if (fail) fail(); });
  v.loadURL('assets/video/' + key + '.mp4', true);
  v.play(true);
  return v;
};
// The right answer was found: show what the question was about (e.g. the rainbow after sun + rain,
// or the real animal that made the sound).
FB.Scenery.prototype.reveal = function () {
  var d = this.name && FB.Scenery.SCENES[this.name];
  if (!this.cur) return;
  var r, vid = this.vid || FB.Scenery.REVEAL[this.name];
  if (vid) {
    r = this.scene.add.container(0, 0).setAlpha(0);
    this.cur.add(r);
    this.film(r, vid, function () { r.destroy(); });
    this.shown = true;
  } else if (d && d.reveal) {
    r = this.scene.add.container(0, 0).setAlpha(0);
    this.cur.add(r);
    this.build(r, d.reveal, false);
  } else return;
  this.scene.tweens.add({ targets: r, alpha: 1, duration: 900 });
};
FB.Scenery.prototype.build = function (c, d, withSky) {
  var s = this.scene, ADD = Phaser.BlendModes.ADD;
  function add(o) { c.add(o); return o; }
  function every(ms, fn) { var h = add(s.add.zone(0, 0, 1, 1)); h._ev = s.time.addEvent({ delay: ms, loop: true, callback: fn }); }
  if (withSky) add(this.sky(d.sky));

  if (d.stars) for (var i = 0; i < d.stars; i++) {
    var st = add(s.add.image(Math.random() * FB.W, Math.random() * FB.H * 0.85, 'fx_twinkle').setBlendMode(ADD).setScale(0.1 + Math.random() * 0.25));
    s.tweens.add({ targets: st, alpha: 0.2, duration: 600 + Math.random() * 1400, yoyo: true, repeat: -1, delay: Math.random() * 2000 });
  }
  if (d.rainbow) this.rainbow(c, FB.W / 2, 1320, 1180, 1, 0);
  if (d.rainbow === 2) this.rainbow(c, FB.W / 2, 1320, 1420, 0.55, 1);   // the second bow: fainter, colours reversed
  if (d.sun) {
    var big = d.sun === 'big', small = d.sun === 'small';
    var sx = small ? 1840 : 150, sy = small ? 470 : 150, sz = big ? 340 : (small ? 110 : 230);
    var rays = add(s.add.image(sx, sy, 'rt_rays').setBlendMode(ADD).setScale(sz / 170).setAlpha(small ? 0.4 : 0.8));
    s.tweens.add({ targets: rays, angle: 360, duration: 90000, repeat: -1 });
    s.tweens.add({ targets: rays, alpha: small ? 0.2 : 0.5, duration: 2600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    var sun = add(s.add.image(sx, sy, 'rt_sun').setBlendMode(ADD).setScale(sz / 140));
    s.tweens.add({ targets: sun, scale: sz / (big ? 125 : 133), duration: big ? 900 : 2200, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }
  if (d.sunset) {
    var hs = add(s.add.image(200, 640, 'fx_glow').setTint(0xFF6A2A).setBlendMode(ADD).setScale(9));
    s.tweens.add({ targets: hs, alpha: 0.6, duration: 2000, yoyo: true, repeat: -1 });
    var disc = add(s.add.image(200, 700, 'rt_sun').setTint(0xFF8A40).setBlendMode(ADD).setScale(2.2));
    s.tweens.add({ targets: disc, y: 745, duration: 9000, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }
  if (d.moon) {
    var mg = add(s.add.image(200, 520, 'fx_glow').setTint(0xFFF4C2).setBlendMode(ADD).setScale(5).setAlpha(0.6));
    s.tweens.add({ targets: mg, alpha: 0.9, duration: 2200, yoyo: true, repeat: -1 });
    var mo = add(s.add.image(200, 520, 'rt_moon').setScale(0.75));
    s.tweens.add({ targets: mo, y: 500, duration: 3000, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }
  if (d.sea) {
    var sea = add(s.add.graphics()), t0 = 0;
    every(60, function () {
      t0 += 0.06; sea.clear();
      sea.fillStyle(d.sunset ? 0x4A2B8C : 0x1F6FD0, 1);
      sea.beginPath(); sea.moveTo(0, FB.H);
      for (var x = 0; x <= FB.W; x += 40) sea.lineTo(x, 760 + Math.sin(x / 120 + t0) * 12);
      sea.lineTo(FB.W, FB.H); sea.closePath(); sea.fillPath();
      sea.fillStyle(0xffffff, 0.25);
      for (var k = 0; k < 8; k++) sea.fillRect((k * 260 + t0 * 40) % FB.W, 800 + (k % 3) * 60, 90, 6);
    });
  }
  if (d.sea && d.sunset) {   // the sun's glittering path on the water
    var path = add(s.add.image(200, 900, 'rt_beam').setAngle(90).setTint(0xFFB070).setBlendMode(ADD).setDisplaySize(300, 140).setAlpha(0.7));
    s.tweens.add({ targets: path, alpha: 0.35, scaleY: path.scaleY * 1.3, duration: 700, yoyo: true, repeat: -1 });
  }
  if (d.moonGround || d.marsGround) {
    var gr = add(s.add.graphics());
    gr.fillStyle(d.moonGround ? 0x8E8E9A : 0xB2552E, 1).fillEllipse(FB.W / 2, FB.H + 240, FB.W * 1.6, 700);
    gr.fillStyle(d.moonGround ? 0x6E6E7A : 0x8E3E1E, 1);
    [[160, 930, 70], [520, 1010, 50], [1500, 960, 80], [1820, 1020, 40], [330, 1050, 34]].forEach(function (k) { gr.fillEllipse(k[0], k[1], k[2] * 2, k[2] * 0.7); });
  }
  if (d.earth) {
    var e = add(s.add.container(220, 520));
    e.add(s.add.image(0, 0, 'fx_glow').setTint(0x5AB4FF).setBlendMode(ADD).setScale(3));
    e.add(s.add.circle(0, 0, 70, 0x2E7DE0));
    e.add(s.add.ellipse(-18, -10, 60, 34, 0x3FC26B)); e.add(s.add.ellipse(26, 26, 40, 22, 0x3FC26B));
    e.add(s.add.ellipse(10, -40, 50, 14, 0xffffff, 0.8));
    s.tweens.add({ targets: e, y: 500, duration: 3000, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }
  if (d.clouds) for (i = 0; i < d.clouds; i++) {
    var cx = [560, 1420, 1800, 140][i], cy = [100, 105, 400, 470][i], cs = d.big ? 300 : 250;
    var cl = add(s.add.image(cx, cy, 'rt_cloud' + (i % 3 + 1)).setScale(cs / 280));
    if (d.dark) cl.setTint(0xAEB8CC);
    s.tweens.add({ targets: cl, x: cx + (i % 2 ? -60 : 60), duration: 7000 + i * 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }
  if (d.rain) every(Math.round(22 / d.rain), function () {
    var x = Math.random() * (FB.W + 200), y = -20, len = 34 + Math.random() * 24;
    var r = add(s.add.image(x, y, 'rt_drop').setAngle(12).setScale(0.8 + Math.random() * 0.6, len / 70).setAlpha(0.6 + Math.random() * 0.4));
    s.tweens.add({ targets: r, x: x - 160, y: FB.H + 30, duration: 900 + Math.random() * 300, onComplete: function () { r.destroy(); } });
    if (Math.random() < 0.25) {
      var sp = add(s.add.ellipse(Math.random() * FB.W, 1000 + Math.random() * 70, 10, 4, 0xD8ECFF, 0.8));
      s.tweens.add({ targets: sp, scaleX: 4, scaleY: 2, alpha: 0, duration: 400, onComplete: function () { sp.destroy(); } });
    }
  });
  if (d.dust) every(90, function () {
    var p = add(s.add.circle(-20, 300 + Math.random() * 700, 3 + Math.random() * 5, 0xF3C99A, 0.6));
    s.tweens.add({ targets: p, x: FB.W + 40, y: p.y - 80 + Math.random() * 160, duration: 3000 + Math.random() * 2000, onComplete: function () { p.destroy(); } });
  });
  if (d.air) {   // air particles jiggle; blue light bounces off them in every direction
    var dots = [];
    for (i = 0; i < 26; i++) {
      var ax = 40 + Math.random() * 360, ay = 380 + Math.random() * 380;
      if (i > 15) { ax = Math.random() * FB.W; ay = 390 + Math.random() * 60; }
      var dt = add(s.add.circle(ax, ay, 9, 0xffffff, 0.85));
      s.tweens.add({ targets: dt, x: ax + (Math.random() - 0.5) * 30, y: ay + (Math.random() - 0.5) * 30, duration: 700 + Math.random() * 600, yoyo: true, repeat: -1 });
      dots.push(dt);
    }
    every(160, function () {
      var dt = dots[Math.floor(Math.random() * dots.length)], a = Math.random() * Math.PI * 2;
      var b = add(s.add.image(dt.x, dt.y, 'fx_glow').setTint(0x3D8BFF).setBlendMode(ADD).setScale(0.22));
      s.tweens.add({ targets: b, x: dt.x + Math.cos(a) * 160, y: dt.y + Math.sin(a) * 160, alpha: 0, duration: 900, onComplete: function () { b.destroy(); } });
    });
  }
  if (d.hills) add(s.add.image(FB.W / 2, FB.H - 210, 'rt_hills_' + d.hills));
  if (d.farm) {                                       // a red barn in the free space on the left, a wooden fence along the field
    var gb = add(s.add.graphics()), bx = 210, by = 800, g = gb;
    g.fillStyle(0x000000, 0.18).fillEllipse(bx, by + 6, 330, 40);
    g.fillStyle(0xB8322A, 1).fillRect(bx - 140, by - 190, 280, 190);
    g.fillStyle(0x8E2420, 1).fillTriangle(bx - 165, by - 185, bx + 165, by - 185, bx, by - 300);
    g.fillStyle(0xF4EDE0, 1).fillTriangle(bx - 140, by - 190, bx + 140, by - 190, bx, by - 282);
    g.fillStyle(0xB8322A, 1).fillTriangle(bx - 118, by - 196, bx + 118, by - 196, bx, by - 268);
    g.fillStyle(0xF4EDE0, 1).fillRect(bx - 60, by - 120, 120, 120).fillStyle(0x7A1E19, 1).fillRect(bx - 50, by - 110, 100, 110);
    g.lineStyle(8, 0xF4EDE0, 1).lineBetween(bx - 50, by - 110, bx + 50, by).lineBetween(bx + 50, by - 110, bx - 50, by);
    g.fillStyle(0xF4EDE0, 1).fillRect(bx - 28, by - 250, 56, 44).fillStyle(0x2B1A12, 1).fillRect(bx - 20, by - 243, 40, 30);
    var fg = add(s.add.graphics());
    fg.fillStyle(0xC89A5E, 1);
    for (var fxp = 0; fxp < FB.W + 80; fxp += 120) fg.fillRoundedRect(fxp - 10, 905, 20, 120, 6);
    fg.fillRect(0, 930, FB.W, 16).fillRect(0, 975, FB.W, 16);
    fg.fillStyle(0x9B7240, 1).fillRect(0, 944, FB.W, 3).fillRect(0, 989, FB.W, 3);
  }
  if (d.flowers) for (i = 0; i < 40; i++) {
    var fx = Math.random() * FB.W, fy = 930 + Math.random() * 140;
    var fl = add(s.add.circle(fx, fy, 5 + Math.random() * 4, [0xFFFFFF, 0xFFD23F, 0xFF6FA8, 0xB98BFF][i % 4], 0.95));
    s.tweens.add({ targets: fl, x: fx + 4, duration: 1200 + Math.random() * 800, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }
  if (d.butterflies) for (i = 0; i < 3; i++) (function (k) {
    var b = add(s.add.container(80 + k * 110, 480 + k * 70)), col = [0xFFB13D, 0x6FC3FF, 0xFF7FB8][k];
    var w1 = s.add.ellipse(-9, 0, 18, 26, col), w2 = s.add.ellipse(9, 0, 18, 26, col);
    b.add([w1, w2, s.add.ellipse(0, 0, 4, 20, 0x3A2A1A)]);
    s.tweens.add({ targets: [w1, w2], scaleX: 0.2, duration: 110, yoyo: true, repeat: -1 });
    var hop = function () { s.tweens.add({ targets: b, x: 40 + Math.random() * 340, y: 400 + Math.random() * 360, duration: 1800 + Math.random() * 1200, ease: 'Sine.easeInOut', onComplete: hop }); };
    hop();
  })(i);
  if (d.pond) {
    add(s.add.ellipse(240, 960, 520, 150, 0x2D7FC4, 0.95));
    add(s.add.ellipse(240, 950, 470, 110, 0x5BB2EC, 0.6));
    [[150, 960], [320, 975]].forEach(function (l) { add(s.add.ellipse(l[0], l[1], 70, 26, 0x3FA34D)); });
    every(900, function () {
      var r = add(s.add.ellipse(120 + Math.random() * 240, 945 + Math.random() * 30, 20, 7).setStrokeStyle(3, 0xffffff, 0.8));
      s.tweens.add({ targets: r, scaleX: 5, scaleY: 5, alpha: 0, duration: 1600, onComplete: function () { r.destroy(); } });
    });
  }
  if (d.acacia) {
    var tr = add(s.add.image(210, 770, 'rt_acacia').setOrigin(0.5, 1).setScale(0.95));
    s.tweens.add({ targets: tr, scaleX: 0.97, duration: 3000, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    var haze = add(s.add.image(FB.W / 2, 880, 'fx_glow').setTint(0xFFE0A0).setBlendMode(ADD).setDisplaySize(FB.W * 1.3, 220).setAlpha(0.35));
    s.tweens.add({ targets: haze, alpha: 0.15, duration: 2500, yoyo: true, repeat: -1 });
  }
  if (d.rays) for (i = 0; i < 6; i++) {
    var ray = add(s.add.image(150 + i * 330, -40, 'rt_beam').setOrigin(0, 0.5).setRotation(1.2 + (i % 3) * 0.1).setDisplaySize(1300, 140).setBlendMode(ADD).setAlpha(0.18));
    s.tweens.add({ targets: ray, alpha: 0.05, duration: 2200 + i * 300, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }
  if (d.bubbles) every(220, function () {
    var bx = Math.random() < 0.6 ? Math.random() * 400 : Math.random() * FB.W;
    var b = add(s.add.circle(bx, FB.H + 10, 3 + Math.random() * 9, 0xCFF4FF, 0.25).setStrokeStyle(2, 0xE8FBFF, 0.8));
    s.tweens.add({ targets: b, y: -20, x: bx + (Math.random() - 0.5) * 80, duration: 4000 + Math.random() * 3000, onComplete: function () { b.destroy(); } });
  });
  if (d.seaweed) {
    var sw = add(s.add.graphics()), st = 0;
    every(70, function () {
      st += 0.07; sw.clear();
      [[60, 0x2E8B57], [140, 0x3FA36B], [230, 0x26734A], [330, 0x3FA36B], [1840, 0x2E8B57], [1890, 0x26734A]].forEach(function (p, k) {
        sw.lineStyle(14, p[1], 0.95); sw.beginPath(); sw.moveTo(p[0], FB.H);
        for (var y = 0; y <= 360; y += 30) sw.lineTo(p[0] + Math.sin(st + y / 70 + k) * (y / 12), FB.H - y);
        sw.strokePath();
      });
    });
  }
  if (d.fast) c.list.forEach(function (o) {                     // wind: the clouds race across
    if (o.texture && o.texture.key && o.texture.key.indexOf('rt_cloud') === 0) {
      s.tweens.killTweensOf(o);
      s.tweens.add({ targets: o, x: { from: -300, to: FB.W + 300 }, duration: 9000 + Math.random() * 5000, repeat: -1, delay: -Math.random() * 9000 });
    }
  });
  if (d.leaves) every(140, function () {
    var lf = add(s.add.ellipse(-30, 200 + Math.random() * 800, 26, 11, [0x5FAE45, 0x8CC63F, 0xD9A23B][Math.floor(Math.random() * 3)]));
    s.tweens.add({ targets: lf, x: FB.W + 40, y: lf.y + (Math.random() - 0.5) * 300, angle: 720 * (Math.random() < 0.5 ? 1 : -1),
      duration: 2500 + Math.random() * 1500, onComplete: function () { lf.destroy(); } });
  });
  if (d.lightning) {
    var flash = add(s.add.rectangle(FB.W / 2, FB.H / 2, FB.W, FB.H, 0xffffff, 0));
    var bolt = add(s.add.graphics());
    var strike = function () {
      bolt.clear();
      var x = 120 + Math.random() * 220, y = 260;
      bolt.lineStyle(9, 0xF4F8FF, 1); bolt.beginPath(); bolt.moveTo(x, y);
      while (y < 900) { x += (Math.random() - 0.5) * 90; y += 60 + Math.random() * 50; bolt.lineTo(x, y); }
      bolt.strokePath(); bolt.setAlpha(1);
      flash.setAlpha(0.55);
      s.tweens.add({ targets: flash, alpha: 0, duration: 380 });
      s.tweens.add({ targets: bolt, alpha: 0, duration: 260, delay: 120 });
    };
    every(4200, function () { strike(); if (Math.random() < 0.5) s.time.delayedCall(180, strike); });
    s.time.delayedCall(700, strike);
  }
  if (d.snowfall) every(60, function () {
    var fx = Math.random() * (FB.W + 300) - 150, r = 3 + Math.random() * 6;
    var f = add(s.add.circle(fx, -10, r, 0xffffff, 0.9));
    s.tweens.add({ targets: f, y: FB.H + 10, duration: 7000 - r * 400, onComplete: function () { f.destroy(); } });
    s.tweens.add({ targets: f, x: fx + 60, duration: 1500 + Math.random() * 1000, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  });
  if (d.volcano) {
    var vx = 220, vtop = 540;   // crater of rt_volcano (anchored at y 900)
    var vglow = add(s.add.image(vx, vtop + 20, 'fx_glow').setTint(0xFF5A1F).setBlendMode(ADD).setScale(6).setAlpha(0.5));
    s.tweens.add({ targets: vglow, alpha: 0.9, scale: 7, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    every(700, function () {                                    // smoke rising from the crater
      var sm = add(s.add.image(vx + (Math.random() - 0.5) * 40, vtop - 10, 'rt_cloud' + (1 + Math.floor(Math.random() * 3))).setTint(0x5A5058).setScale(0.25).setAlpha(0.85));
      s.tweens.add({ targets: sm, y: vtop - 420, x: sm.x + 80 + Math.random() * 80, scale: 0.9, alpha: 0, duration: 6000, onComplete: function () { sm.destroy(); } });
    });
    add(s.add.image(vx, 900, 'rt_volcano').setOrigin(0.5, 1).setScale(1.0));
    every(110, function () {                                    // glowing embers
      var e = add(s.add.image(vx + (Math.random() - 0.5) * 50, vtop + 30, 'fx_glow').setTint(0xFFA040).setBlendMode(ADD).setScale(0.12 + Math.random() * 0.1));
      s.tweens.add({ targets: e, x: e.x + (Math.random() - 0.5) * 260, y: e.y - 120 - Math.random() * 220, alpha: 0, duration: 1200 + Math.random() * 900, ease: 'Quad.easeOut', onComplete: function () { e.destroy(); } });
    });
    add(s.add.rectangle(FB.W / 2, 990, FB.W, 180, 0x1E1214));   // dark ground
  }
  if (d.prism || d.drop) {   // white light goes in, the colours fan out
    var px = 200, py = 570;
    var beam = add(s.add.image(-20, 420, 'rt_beam').setOrigin(0, 0.5).setBlendMode(ADD));
    beam.setRotation(Math.atan2(py - 420, px - 20)).setDisplaySize(Math.sqrt((px + 20) * (px + 20) + 150 * 150), 40);
    add(s.add.image(px, py, d.prism ? 'rt_prism' : 'rt_waterdrop').setScale(d.prism ? 0.75 : 0.62));
    var cols = [0xFF4646, 0xFF9628, 0xFFE13C, 0x46C864, 0x46A0FF, 0x465ADC, 0x9650DC], fans = [];
    cols.forEach(function (col, k) {
      var ang = -0.22 + k * 0.075;
      fans.push(add(s.add.image(px + 30, py + 10, 'rt_beam').setOrigin(0, 0.5).setRotation(ang).setDisplaySize(380, 26).setTint(col).setBlendMode(ADD)));
    });
    s.tweens.add({ targets: fans, alpha: 0.45, duration: 1300, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    s.tweens.add({ targets: beam, alpha: 0.6, duration: 1300, yoyo: true, repeat: -1, ease: 'Sine.easeInOut', delay: 650 });
  }
};
FB.Scenery.prototype.rainbow = function (c, cx, cy, r, alpha, reversed) {
  var s = this.scene, g = s.add.image(cx, cy, 'rt_rainbow').setOrigin(0.5, 1).setScale(r / 760).setAlpha(0);
  if (reversed) g.setFlipY(false).setTint(0xffffff);   // second bow: drawn larger and fainter (see SCENES)
  c.add(g);
  s.tweens.add({ targets: g, alpha: alpha, duration: 2200, delay: reversed ? 1400 : 400 });
  return g;
};
