// The channel banner, alive: the approved YouTube banner art (logo as its own layer) glides slowly,
// with glowing antennae, twinkling stars, volcano embers, rocket exhaust, water sparkles, flask bubbles
// and a light sweep over the logo. Positions below are in banner pixels (art is 1672 x 438).
FB.Banner = function (scene, height, opt) {
  opt = opt || {};
  FB.BG.fx(scene);
  var ART_W = 1672, ART_H = 438;
  var s = height / ART_H, w = ART_W * s;
  var travel = Math.max(0, w - FB.W);
  var root = scene.add.container(0, 0);
  var art = scene.add.image(0, 0, 'banner_world').setOrigin(0, 0);
  art.setScale(height / art.height);   // banner_world = left part of the banner art (x 0-800, before the AI-drawn logo), upscaled with Real-ESRGAN
  root.add(art);
  function P(x, y) { return { x: x * s, y: y * s }; }
  function add(o) { root.add(o); return o; }
  var ADD = Phaser.BlendModes.ADD;

  // the turtle dives: its own layer (the whole turtle + soft water margin over the untouched art) dips nose-first, bubbles rise
  var tp = P(187.6, 349.2);
  var turtle = add(scene.add.image(tp.x, tp.y, 'turtle'));
  turtle.setScale(s / 2.4498);                                       // turtle.png was cut at 2.4498 px per art px: the whole turtle + a soft margin of water
  scene.tweens.add({ targets: turtle, x: tp.x - 3 * s, y: tp.y + 5 * s, angle: -3, duration: 2600, yoyo: true, repeat: -1, hold: 500, ease: 'Sine.easeInOut' });
  scene.time.addEvent({ delay: 330, loop: true, callback: function () {
    var r = turtle.rotation, hx = turtle.x + (-94 * Math.cos(r) + 19 * Math.sin(r)) * s, hy = turtle.y + (-94 * Math.sin(r) - 19 * Math.cos(r)) * s;
    var b = add(scene.add.circle(hx + (Math.random() - 0.5) * 8 * s, hy, (1.5 + Math.random() * 2.5) * s, 0xE6FBFF, 0.85).setStrokeStyle(1, 0xffffff, 0.9));
    scene.tweens.add({ targets: b, y: P(0, 300).y + Math.random() * 6 * s, x: b.x + (Math.random() - 0.5) * 14 * s, alpha: 0.2, duration: 1400 + Math.random() * 600,
      onComplete: function () { b.destroy(); } });
  } });
  // glowing "?" antennae + the two floating "?" in the art
  [[395, 62, 0xFFA640, 1.3], [612, 46, 0xFFA640, 1.3], [313, 148, 0xFFC04D, 0.9], [796, 74, 0xFFC04D, 0.9]].forEach(function (g, i) {
    var p = P(g[0], g[1]);
    var o = add(scene.add.image(p.x, p.y, 'fx_glow').setTint(g[2]).setBlendMode(ADD).setScale(g[3] * s).setAlpha(0.25));
    scene.tweens.add({ targets: o, alpha: 0.75, scale: g[3] * s * 1.25, duration: 900 + i * 170, yoyo: true, repeat: -1, ease: 'Sine.easeInOut', delay: i * 260 });
  });
  // volcano glow + embers
  var vp = P(168, 128);
  var vg = add(scene.add.image(vp.x, vp.y, 'fx_glow').setTint(0xFF5A1F).setBlendMode(ADD).setScale(1.6 * s).setAlpha(0.3));
  scene.tweens.add({ targets: vg, alpha: 0.7, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  function ember() {
    var e = add(scene.add.image(vp.x + (Math.random() - 0.5) * 30 * s, vp.y, 'fx_glow').setTint(0xFF8A2A).setBlendMode(ADD).setScale(0.12 * s));
    scene.tweens.add({ targets: e, x: e.x + (Math.random() - 0.3) * 60 * s, y: e.y - (60 + Math.random() * 60) * s, alpha: 0, duration: 1400 + Math.random() * 800,
      onComplete: function () { e.destroy(); } });
  }
  scene.time.addEvent({ delay: 260, loop: true, callback: ember });
  // rocket exhaust
  var rp = P(1452, 172);
  var rg = add(scene.add.image(rp.x, rp.y, 'fx_glow').setTint(0xFFB347).setBlendMode(ADD).setScale(0.9 * s));
  scene.tweens.add({ targets: rg, scale: 1.25 * s, alpha: 0.6, duration: 120, yoyo: true, repeat: -1 });
  scene.time.addEvent({ delay: 140, loop: true, callback: function () {
    var e = add(scene.add.image(rp.x, rp.y, 'fx_glow').setTint(0xFFE0A0).setBlendMode(ADD).setScale(0.25 * s).setAlpha(0.8));
    scene.tweens.add({ targets: e, x: e.x - (30 + Math.random() * 30) * s, y: e.y + (50 + Math.random() * 40) * s, scale: 0.6 * s, alpha: 0, duration: 900,
      onComplete: function () { e.destroy(); } });
  } });
  // twinkling stars in the night sky + sparkles on the water
  var spots = [];
  for (var i = 0; i < 16; i++) spots.push([1300 + Math.random() * 370, 10 + Math.random() * 150]);
  for (i = 0; i < 8; i++) spots.push([700 + Math.random() * 500, 8 + Math.random() * 40]);
  for (i = 0; i < 4; i++) spots.push([250 + Math.random() * 100, 10 + Math.random() * 80]);
  for (i = 0; i < 10; i++) spots.push(i % 2 ? [5 + Math.random() * 40, 300 + Math.random() * 120] : [310 + Math.random() * 80, 395 + Math.random() * 35]);   // water, around the turtle
  spots.forEach(function (p0) {
    var p = P(p0[0], p0[1]);
    var t = add(scene.add.image(p.x, p.y, 'fx_twinkle').setBlendMode(ADD).setScale(0).setAngle(Math.random() * 45));
    scene.tweens.add({ targets: t, scale: (0.25 + Math.random() * 0.35) * s, duration: 500 + Math.random() * 500, yoyo: true, repeat: -1,
      repeatDelay: 800 + Math.random() * 2600, delay: Math.random() * 3000, ease: 'Sine.easeInOut' });
  });
  // flask bubbles
  var fp = P(1432, 405);
  scene.time.addEvent({ delay: 380, loop: true, callback: function () {
    var b = add(scene.add.circle(fp.x + (Math.random() - 0.5) * 34 * s, fp.y, (2 + Math.random() * 3) * s, 0xBFF6FF, 0.9));
    scene.tweens.add({ targets: b, y: b.y - (45 + Math.random() * 25) * s, alpha: 0, duration: 1300, onComplete: function () { b.destroy(); } });
  } });

  // approved logo on its own layer (same place as on the YouTube banner): gentle bounce + light sweep
  var lw = opt.logo ? opt.logo.w : 860 * s;
  var logo = opt.logo ? scene.add.image(opt.logo.x, opt.logo.y, 'logo').setOrigin(0.5, 0).setDepth(50)   // fixed on screen
                      : add(scene.add.image(P(633, -50).x + lw / 2, P(633, -50).y, 'logo').setOrigin(0.5, 0));
  logo.setScale(lw / logo.width);
  var ls = logo.scale;
  scene.tweens.add({ targets: logo, scale: ls * 1.035, duration: 1500, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  if (scene.sys.game.renderer.type === Phaser.WEBGL) {
    var band = scene.add.rectangle(0, logo.y + logo.displayHeight / 2, 70 * s, logo.displayHeight * 1.6, 0xffffff, 0.55).setAngle(18).setBlendMode(ADD);
    if (opt.logo) band.setDepth(51); else add(band);
    band.setMask(logo.createBitmapMask());
    var x0 = logo.x - lw / 2 - 100, x1 = logo.x + lw / 2 + 100;
    band.x = x0;
    scene.tweens.add({ targets: band, x: x1, duration: 1300, repeat: -1, repeatDelay: 2600, ease: 'Quad.easeInOut',
      onRepeat: function () { band.x = x0; } });
  }

  // slow glide across the art (it is wider than the screen) + a very slight breathing zoom
  if (opt.drift) {   // the art is a bit taller than the screen: drift slowly up and down instead of sideways
    scene.tweens.add({ targets: root, y: -opt.drift, duration: opt.glide || 16000, yoyo: true, repeat: -1, hold: 2500, repeatDelay: 2500, ease: 'Sine.easeInOut' });
  } else if (travel > 0) {
    var from = opt.from === undefined ? 0 : -opt.from * s, to = opt.to === undefined ? -travel : -Math.min(travel / s, opt.to) * s;
    root.x = from;
    scene.tweens.add({ targets: root, x: to, duration: opt.glide || 26000, yoyo: true, repeat: -1, hold: 2500, repeatDelay: 2500, ease: 'Sine.easeInOut' });
  }
  return { root: root, height: height, logo: logo };
};
