// Balloon game: שאלולי says which balloon to pop (a shape or an animal), balloons float up from the bottom.
// Remote: arrows jump to the nearest balloon in that direction, OK pops it. Mouse / touch: tap a balloon.
// Difficulty = FB.band(profile): more balloons, faster, and for the big ones a sideways drift (FB.BALLOON_BANDS).
// Written in ES2017 like the rest of src/ (tools/build_legacy.js makes the ES5 copy for old TVs).
FB.BalloonScene = class extends Phaser.Scene {
  constructor() { super('Balloon'); }
  create(data) {
    var self = this;
    this.worldId = data.world; this.levelIdx = data.level;
    this.w = FB.world(data.world); this.lv = this.w.levels[data.level];
    this.profile = FB.Save.profile();
    this.band = FB.band(this.profile);
    this.cfg = FB.BALLOON_BANDS[this.band] || FB.BALLOON_BANDS.kids;
    this.R = this.cfg.count > 4 ? 74 : 86;                  // balloon radius
    this.round = 0; this.misses = 0; this.cleanRounds = 0; this.popped = 0;
    this.balloons = []; this.sel = null; this.done = false; this.busy = true;
    this.pool = this.makePool(this.lv.set);

    this.cameras.main.fadeIn(250, 27, 15, 74);
    FB.BG.add(this, 'balloon', 10);
    this.clouds();
    FB.text(this, FB.W - 120, 80, this.lv.name, 44, '#ffffff', { fontStyle: '700', stroke: FB.hex(FB.C.ink), strokeThickness: 8 }).setOrigin(1, 0.5);
    this.info = FB.text(this, 260, 80, '', 40, '#ffffff', { fontStyle: '700', stroke: FB.hex(FB.C.ink), strokeThickness: 8 }).setOrigin(0, 0.5);

    this.ring = this.add.graphics().setDepth(40);
    this.hero = FB.Character(this, 210, 1065, 300, { bubbleAt: { x: 250, y: 470, w: 440 }, bubbleSize: 34 });
    this.hero.img && this.hero.img.setDepth(60);

    FB.CornerBar.touch(this, ['home', 'sound']);                   // small corner buttons (touch / mouse)
    FB.Remote.set(function (a) {
      if (a === 'BACK') { self.askExit(); return; }
      if (self.done || self.busy) return;
      if (a === 'OK') { if (self.sel) self.pop(self.sel); return; }
      self.move(a);
    });

    this.hero.say(FB.BALLOON_LINES.start, 3600);
    this.time.delayedCall(3200, function () { self.nextRound(); });
  }

  // pictures to ask for: shapes, animals, or both
  makePool(set) {
    var out = [], k;
    if (set !== 'animals') for (k in FB.BALLOON_SHAPES) out.push({ key: k, name: FB.BALLOON_SHAPES[k], kind: 'shape' });
    if (set !== 'shapes') for (k in FB.BALLOON_ANIMALS) out.push({ key: k, name: FB.BALLOON_ANIMALS[k], kind: 'animal' });
    return out;
  }

  clouds() {
    for (var i = 0; i < 5; i++) {
      var c = this.add.container(Math.random() * FB.W, 180 + Math.random() * 650).setAlpha(0.55 + Math.random() * 0.3);
      var g = this.add.graphics(), s = 0.6 + Math.random() * 0.8;
      g.fillStyle(0xffffff, 1).fillEllipse(0, 0, 220 * s, 90 * s).fillEllipse(-70 * s, 12 * s, 140 * s, 70 * s).fillEllipse(80 * s, 10 * s, 160 * s, 74 * s).fillEllipse(10 * s, -30 * s, 130 * s, 80 * s);
      c.add(g);
      this.tweens.add({ targets: c, x: c.x + (Math.random() < 0.5 ? -1 : 1) * (200 + Math.random() * 200), duration: 16000 + Math.random() * 10000, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    }
  }

  nextRound() {
    var self = this;
    if (this.round >= this.cfg.rounds) { this.win(); return; }
    this.round++; this.roundMiss = false;
    var last = this.target;
    do { this.target = FB.pick(this.pool); } while (last && this.pool.length > 1 && this.target.key === last.key);
    this.left = this.cfg.targets;
    this.updateInfo();
    this.showTarget();
    var prompt = FB.BALLOON_PROMPT(this.target.name);
    this.hero.say(prompt, 2600);
    this.launch();
    this.time.delayedCall(700, function () { self.busy = false; });
  }

  // the card at the top: the picture to look for, so even children who cannot read know what to pop
  showTarget() {
    if (this.card) this.card.destroy();
    var c = this.card = this.add.container(FB.W / 2 + 120, 80).setDepth(45);
    var g = this.add.graphics();
    g.fillStyle(0x000000, 0.18).fillRoundedRect(-200, -52, 400, 112, 40);
    g.fillStyle(0xffffff, 1).fillRoundedRect(-200, -60, 400, 112, 40);
    g.lineStyle(6, FB.C.yellow, 1).strokeRoundedRect(-200, -60, 400, 112, 40);
    c.add(g);
    var pic = this.add.container(130, -4), pg = this.add.graphics(); pic.add(pg);
    if (this.target.kind === 'shape') this.drawShape(pg, this.target.key, 80, FB.C.violet, true);
    else pic.add(FB.Icon(this, this.target.key, 0, 0, 92));
    c.add(pic);
    c.add(FB.text(this, -50, -4, this.target.name, 46, FB.hex(FB.C.ink), { fontStyle: '800' }));
    c.setScale(0); this.tweens.add({ targets: c, scale: 1, duration: 320, ease: 'Back.easeOut' });
  }

  // a wave of balloons: the targets plus other pictures, in shuffled lanes
  launch() {
    var self = this, cfg = this.cfg, n = cfg.count;
    var others = FB.shuffle(this.pool.filter(function (p) { return p.key !== self.target.key; }));
    var items = [];
    for (var i = 0; i < cfg.targets; i++) items.push(this.target);
    while (items.length < n) items.push(others[(items.length - cfg.targets) % others.length]);
    items = FB.shuffle(items);
    var x0 = 560, x1 = 1800, colors = FB.shuffle(FB.BALLOON_COLORS);
    items.forEach(function (it, i) {
      var x = n === 1 ? (x0 + x1) / 2 : x0 + (x1 - x0) * i / (n - 1);
      var b = self.makeBalloon(x, FB.H + self.R * 1.4 + Math.random() * 260 + i * 60, colors[i % colors.length], it);
      self.balloons.push(b);
      self.fly(b, true);
    });
  }

  fly(b, first) {
    var self = this, cfg = this.cfg;
    if (!first) { b.c.y = FB.H + this.R * 1.4 + Math.random() * 200; }
    var dur = cfg.rise * (0.88 + Math.random() * 0.24) * (b.c.y + this.R * 3) / (FB.H + this.R * 4);
    b.rise = this.tweens.add({ targets: b.c, y: -this.R * 2.6, duration: dur, onComplete: function () { if (b.alive) self.fly(b, false); } });
  }

  makeBalloon(x, y, color, it) {
    var R = this.R, c = this.add.container(x, y).setDepth(20), g = this.add.graphics();
    g.lineStyle(4, 0xffffff, 0.85);
    var p = new Phaser.Curves.Spline([0, R * 1.18, 10, R * 1.6, -8, R * 2.0, 6, R * 2.45]);
    p.draw(g, 24);
    g.fillStyle(color, 1).fillEllipse(0, 0, R * 2, R * 2.3);
    g.fillTriangle(-R * 0.14, R * 1.24, R * 0.14, R * 1.24, 0, R * 1.08);
    g.fillStyle(0x000000, 0.12).fillEllipse(R * 0.22, R * 0.28, R * 1.4, R * 1.6);
    g.fillStyle(color, 1).fillEllipse(-R * 0.06, -R * 0.08, R * 1.7, R * 1.95);
    g.fillStyle(0xffffff, 0.4).fillEllipse(-R * 0.42, -R * 0.55, R * 0.42, R * 0.7);
    c.add(g);
    var sym = this.add.container(0, 0), sg = this.add.graphics(); sym.add(sg);
    if (it.kind === 'shape') this.drawShape(sg, it.key, R * 1.05, 0xffffff, false);
    else { sg.fillStyle(0xffffff, 0.92).fillCircle(0, 0, R * 0.7); sym.add(FB.Icon(this, it.key, 0, 0, R * 1.2)); }
    c.add(sym);
    var b = { c: c, key: it.key, name: it.name, alive: true, sway: x };
    var self = this;
    c.setSize(R * 2, R * 2.3).setInteractive({ useHandCursor: true });
    c.on('pointerdown', function () { if (!self.done && !self.busy) { self.select(b, true); self.pop(b); } });
    // gentle side-to-side wobble (bigger drift for older players)
    var amp = 12 + this.cfg.drift;
    this.tweens.add({ targets: c, x: x + (Math.random() < 0.5 ? -amp : amp), angle: { from: -4, to: 4 }, duration: 1600 + Math.random() * 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    return b;
  }

  // white shape with a dark outline (on the balloon), or a coloured one (in the target card)
  drawShape(g, key, s, fill, card) {
    var self = this;
    function paint(scale, color) {
      var r = s * 0.42 * scale;
      g.fillStyle(color, 1);
      if (key === 'circle') g.fillCircle(0, 0, r);
      else if (key === 'square') g.fillRect(-r * 0.88, -r * 0.88, r * 1.76, r * 1.76);
      else if (key === 'triangle') g.fillTriangle(0, -r * 1.05, r * 1.05, r * 0.8, -r * 1.05, r * 0.8);
      else if (key === 'diamond') g.fillPoints([new Phaser.Geom.Point(0, -r * 1.1), new Phaser.Geom.Point(r * 0.8, 0), new Phaser.Geom.Point(0, r * 1.1), new Phaser.Geom.Point(-r * 0.8, 0)], true);
      else if (key === 'heart') {
        g.fillCircle(-r * 0.48, -r * 0.3, r * 0.56).fillCircle(r * 0.48, -r * 0.3, r * 0.56);
        g.fillTriangle(-r * 1.02, -r * 0.12, r * 1.02, -r * 0.12, 0, r * 1.0);
      } else if (key === 'star') {
        var pts = [];
        for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.48 : r * 1.12; pts.push(new Phaser.Geom.Point(Math.cos(a) * rr, Math.sin(a) * rr)); }
        g.fillPoints(pts, true);
      }
    }
    if (!card) paint(1.16, FB.C.ink);
    paint(1, fill);
  }

  visible(b) { return b.alive && b.c.y < FB.H - this.R * 0.6 && b.c.y > this.R * 1.4; }

  select(b, quiet) {
    if (this.sel === b) return;
    this.sel = b;
    if (b && !quiet) FB.Audio.sfx('move');
  }

  // arrows: the nearest balloon in that direction (by its position on the screen)
  move(a) {
    var self = this, cur = this.sel && this.visible(this.sel) ? this.sel : null;
    var list = this.balloons.filter(function (b) { return self.visible(b) && b !== cur; });
    if (!list.length) { FB.Audio.sfx('edge'); return; }
    if (!cur) { this.select(this.nearest(list, FB.W / 2 + 200, FB.H / 2)); return; }
    var dx = { LEFT: -1, RIGHT: 1 }[a] || 0, dy = { UP: -1, DOWN: 1 }[a] || 0, best = null, bestD = 1e9;
    list.forEach(function (b) {
      var vx = b.c.x - cur.c.x, vy = b.c.y - cur.c.y;
      var along = dx ? vx * dx : vy * dy, across = dx ? Math.abs(vy) : Math.abs(vx);
      if (along <= 10) return;
      var d = along + across * 0.6;
      if (d < bestD) { bestD = d; best = b; }
    });
    if (best) this.select(best); else FB.Audio.sfx('edge');
  }

  nearest(list, x, y) {
    var best = null, bestD = 1e12;
    list.forEach(function (b) { var d = (b.c.x - x) * (b.c.x - x) + (b.c.y - y) * (b.c.y - y); if (d < bestD) { bestD = d; best = b; } });
    return best;
  }

  update() {
    var self = this, g = this.ring;
    g.clear();
    if (this.done || this.busy && !this.sel) return;
    // keep a balloon selected: when the chosen one flies away or pops, jump to the nearest one still on screen
    if (!this.sel || !this.visible(this.sel)) {
      var from = this.sel ? this.sel.c : { x: FB.W / 2 + 200, y: FB.H * 0.6 };
      var list = this.balloons.filter(function (b) { return self.visible(b); });
      this.sel = list.length ? this.nearest(list, from.x, from.y) : null;
    }
    if (!this.sel) return;
    var c = this.sel.c, R = this.R, t = this.time.now / 1000, pulse = 1 + Math.sin(t * 7) * 0.04;
    g.lineStyle(10, FB.C.yellow, 1).strokeEllipse(c.x, c.y, R * 2.4 * pulse, R * 2.7 * pulse);
    g.lineStyle(4, 0xffffff, 0.9).strokeEllipse(c.x, c.y, R * 2.62 * pulse, R * 2.92 * pulse);
    // a little arrow under the balloon
    var ay = c.y + R * 1.55 + Math.sin(t * 6) * 6;
    g.fillStyle(FB.C.yellow, 1).fillTriangle(c.x - 22, ay + 30, c.x + 22, ay + 30, c.x, ay);
  }

  pop(b) {
    if (!b.alive || this.done || this.busy) return;
    var self = this;
    if (b.key !== this.target.key) {                   // wrong balloon: it wobbles, nothing bursts
      this.misses++; this.roundMiss = true;
      FB.Audio.sfx('wrong');
      this.tweens.add({ targets: b.c, scaleX: 1.15, scaleY: 0.88, duration: 90, yoyo: true, repeat: 1 });
      this.hero.think();
      this.hero.say(FB.BALLOON_LINES.wrong, 2200, [FB.BALLOON_LINES.wrong, FB.BALLOON_PROMPT(this.target.name)]);
      return;
    }
    b.alive = false; this.popped++;
    if (b.rise) b.rise.stop();
    this.tweens.killTweensOf(b.c);
    FB.Audio.sfx('pop');
    this.burst(b);
    this.tweens.add({ targets: b.c, scale: 1.35, alpha: 0, duration: 120, ease: 'Quad.easeOut', onComplete: function () { b.c.destroy(); } });
    this.left--;
    this.updateInfo();
    if (this.left > 0) {
      this.time.delayedCall(120, function () { FB.Audio.sfx('correct'); });
      this.hero.say(FB.BALLOON_LINES.more, 1800);
      return;
    }
    // round done: the other balloons float away fast, then the next round
    this.busy = true; this.sel = null;
    if (!this.roundMiss) this.cleanRounds++;
    this.time.delayedCall(150, function () { FB.Audio.sfx('correct'); });
    this.hero.cheer();
    FB.Audio.speak(this.target.name);
    if (this.target.kind === 'animal') { var snd = this.target.key.slice(2); this.time.delayedCall(900, function () { FB.Sounds.play(snd, null, 0.6); }); }
    this.balloons.forEach(function (o) {
      if (!o.alive) return;
      o.alive = false;
      if (o.rise) o.rise.stop();
      self.tweens.add({ targets: o.c, y: -self.R * 3, duration: 900, ease: 'Quad.easeIn', onComplete: function () { o.c.destroy(); } });
    });
    this.balloons = [];
    if (this.round < this.cfg.rounds) this.time.delayedCall(700, function () { self.hero.say(FB.pick(FB.PRAISE), 1500, []); });
    this.time.delayedCall(2300, function () { self.nextRound(); });
  }

  // confetti pieces in the balloon's colour + white stars
  burst(b) {
    var x = b.c.x, y = b.c.y;
    for (var i = 0; i < 14; i++) {
      var a = Math.PI * 2 * i / 14 + Math.random() * 0.3, d = 90 + Math.random() * 90;
      var p = this.add.rectangle(x, y, 14, 22, FB.pick(FB.BALLOON_COLORS)).setDepth(50).setAngle(Math.random() * 180);
      this.tweens.add({ targets: p, x: x + Math.cos(a) * d, y: y + Math.sin(a) * d + 60, angle: p.angle + 360, alpha: 0, duration: 750, ease: 'Quad.easeOut', onComplete: function (tw, t) { t[0].destroy(); } });
    }
    for (var k = 0; k < 4; k++) {
      var st = FB.Icon(this, 'star', x + (Math.random() - 0.5) * 80, y + (Math.random() - 0.5) * 80, 40).setDepth(51);
      this.tweens.add({ targets: st, y: st.y - 70, scale: 0, angle: 180, duration: 700, delay: k * 50, onComplete: function (tw, t) { t[0].destroy(); } });
    }
  }

  win() {
    var self = this;
    this.done = true; this.ring.clear();
    if (this.card) this.tweens.add({ targets: this.card, scale: 0, duration: 200 });
    FB.Audio.sfx('win');
    this.hero.cheer();
    this.hero.say(FB.BALLOON_LINES.win, 2800);
    for (var i = 0; i < 10; i++) {   // a last bunch of balloons flies up, just for joy
      var it = FB.pick(this.pool), b = this.makeBalloon(560 + Math.random() * 1240, FB.H + 120 + Math.random() * 300, FB.pick(FB.BALLOON_COLORS), it);
      b.c.disableInteractive();
      this.tweens.add({ targets: b.c, y: -300, duration: 2600 + Math.random() * 1200, delay: i * 120 });
    }
    var rounds = this.cfg.rounds;
    var score = Math.max(rounds * 30, rounds * 100 - this.misses * 15);
    this.time.delayedCall(3400, function () {
      FB.go(self, 'Result', { world: self.worldId, level: self.levelIdx, score: score, firstTry: self.cleanRounds, recovered: self.misses > 0 ? 1 : 0,
        total: rounds, balloon: { popped: self.popped } });
    });
  }

  updateInfo() { this.info.setText('סיבוב ' + Math.max(1, this.round) + ' / ' + this.cfg.rounds + '   ·   בלונים: ' + this.popped); }

  askExit() {
    var self = this;
    FB.Audio.hush();
    FB.Dialog(this, 'לצאת מהמשחק?', [{ id: 'stay', label: 'להמשיך לשחק', color: FB.C.green }, { id: 'exit', label: 'לצאת', color: FB.C.violet }], function (id) {
      if (id === 'exit') FB.go(self, 'Levels', { world: self.worldId });
    });
  }
};
