// "Where is it?" body game: a drawn child stands in the middle, שאלולי asks "where is the heart?",
// a few glowing spots appear on the body and the child picks one. Parts inside the body turn on an X-ray view
// (a skeleton, never the organ itself, so the answer is not given away). Found parts show their picture and,
// from age 6, שאלולי tells one fact and the game waits until she has finished.
// Remote: arrows jump to the nearest spot in that direction, OK chooses. Mouse / touch: tap a spot.
FB.BodyScene = class extends Phaser.Scene {
  constructor() { super('Body'); }
  create(data) {
    var self = this;
    this.worldId = data.world; this.levelIdx = data.level;
    this.w = FB.world(data.world); this.lv = this.w.levels[data.level];
    this.profile = FB.Save.profile();
    this.band = FB.band(this.profile);
    this.cfg = FB.BODY_BANDS[this.band] || FB.BODY_BANDS.kids;
    this.round = 0; this.misses = 0; this.cleanRounds = 0; this.found = 0;
    this.spots = []; this.sel = null; this.done = false; this.busy = true; this.xrayOn = false;
    this.order = FB.shuffle(this.cfg.parts.slice());
    this.saidInner = false;                                       // "now we peek inside" is said once

    this.cameras.main.fadeIn(250, 27, 15, 74);
    FB.BG.add(this, 'body', 10);
    FB.text(this, FB.W - 120, 80, this.lv.name, 44, '#fff4c2', { fontStyle: '700' }).setOrigin(1, 0.5);
    this.info = FB.text(this, 260, 80, '', 38, '#ffffff', { fontStyle: '700' }).setOrigin(0, 0.5);

    // a soft spotlight on the floor
    this.add.ellipse(1100, 1012, 520, 70, 0x000000, 0.22);
    this.drawChild();
    this.xray = this.drawXray().setAlpha(0);
    this.marks = this.add.container(0, 0).setDepth(30);
    this.ring = this.add.graphics().setDepth(40);

    this.hero = FB.Character(this, 210, 1065, 300, { bubbleAt: { x: 300, y: 600, w: 460 }, bubbleSize: 34 });
    FB.CornerBar.touch(this, ['home', 'sound']);
    FB.Remote.set(function (a) {
      if (a === 'BACK') { self.askExit(); return; }
      if (self.done || self.busy) return;
      if (a === 'OK') { if (self.sel) self.choose(self.sel); return; }
      self.move(a);
    });

    this.hero.say(FB.BODY_LINES.start, 0);
    FB.afterTalk(this, 2600, 4200, [FB.BODY_LINES.start], function () { self.nextRound(); });
  }

  // ---- the child (drawn, friendly, in the game's colours) ----
  drawChild() {
    var g = this.add.graphics().setDepth(5);
    var skin = 0xF4C7A1, line = FB.C.ink, shirt = 0x3FA7F5, shorts = 0x5B4BD6, hair = 0x6B3E1F, shoe = 0xE5484D;
    function limb(pts, w, color) {
      g.lineStyle(w + 10, line, 1).beginPath().moveTo(pts[0][0], pts[0][1]);
      for (var i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
      g.strokePath();
      g.lineStyle(w, color, 1).beginPath().moveTo(pts[0][0], pts[0][1]);
      for (var j = 1; j < pts.length; j++) g.lineTo(pts[j][0], pts[j][1]);
      g.strokePath();
      pts.forEach(function (p) { g.fillStyle(color, 1).fillCircle(p[0], p[1], w / 2); });
    }
    // legs and feet
    limb([[1045, 770], [1040, 880], [1035, 975]], 52, skin);
    limb([[1155, 770], [1162, 880], [1168, 975]], 52, skin);
    g.fillStyle(line, 1).fillEllipse(1010, 1000, 112, 56).fillEllipse(1192, 1002, 112, 56);
    g.fillStyle(shoe, 1).fillEllipse(1010, 996, 100, 46).fillEllipse(1192, 998, 100, 46);
    g.fillStyle(0xffffff, 0.35).fillEllipse(992, 986, 40, 14).fillEllipse(1174, 988, 40, 14);
    // arms (behind the shirt) and hands
    limb([[990, 485], [942, 585], [902, 690]], 46, skin);
    limb([[1210, 485], [1268, 590], [1322, 700]], 46, skin);
    g.fillStyle(line, 1).fillCircle(898, 700, 38).fillCircle(1326, 710, 38);
    g.fillStyle(skin, 1).fillCircle(898, 700, 32).fillCircle(1326, 710, 32);
    // shorts and shirt
    g.fillStyle(line, 1).fillRoundedRect(985, 690, 230, 100, 22);
    g.fillStyle(shorts, 1).fillRoundedRect(991, 696, 218, 88, 18);
    g.fillStyle(line, 1).fillRoundedRect(977, 448, 246, 266, 50);
    g.fillStyle(shirt, 1).fillRoundedRect(983, 454, 234, 254, 46);
    g.fillStyle(0xffffff, 0.16).fillRoundedRect(995, 464, 210, 70, 30);
    // sleeves
    g.fillStyle(line, 1).fillCircle(990, 492, 44).fillCircle(1210, 492, 44);
    g.fillStyle(shirt, 1).fillCircle(990, 492, 38).fillCircle(1210, 492, 38);
    // a star on the shirt
    var st = [];
    for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 14 : 32; st.push(new Phaser.Geom.Point(1100 + Math.cos(a) * r, 600 + Math.sin(a) * r)); }
    g.fillStyle(FB.C.yellow, 1).fillPoints(st, true);
    // neck
    g.fillStyle(line, 1).fillRect(1072, 400, 56, 60);
    g.fillStyle(skin, 1).fillRect(1078, 400, 44, 58);
    // ears and head
    g.fillStyle(line, 1).fillCircle(982, 305, 30).fillCircle(1218, 305, 30);
    g.fillStyle(skin, 1).fillCircle(982, 305, 24).fillCircle(1218, 305, 24);
    g.fillStyle(line, 1).fillCircle(1100, 300, 121);
    g.fillStyle(skin, 1).fillCircle(1100, 300, 115);
    // hair
    g.fillStyle(hair, 1).slice(1100, 300, 117, Math.PI * 1.03, Math.PI * 1.97, false).fillPath();
    g.fillStyle(hair, 1).fillEllipse(1060, 205, 120, 60).fillEllipse(1140, 200, 130, 64);
    // face
    g.fillStyle(0xffffff, 1).fillEllipse(1052, 292, 44, 50).fillEllipse(1148, 292, 44, 50);
    g.fillStyle(0x3B2A1A, 1).fillCircle(1056, 296, 15).fillCircle(1144, 296, 15);
    g.fillStyle(0xffffff, 1).fillCircle(1061, 290, 5).fillCircle(1149, 290, 5);
    g.fillStyle(0xE9A27C, 1).fillEllipse(1100, 330, 30, 22);
    g.fillStyle(0xFF8FA3, 0.55).fillCircle(1028, 345, 18).fillCircle(1172, 345, 18);
    g.lineStyle(7, 0xB4473A, 1).beginPath().arc(1100, 352, 30, 0.25, Math.PI - 0.25, false).strokePath();
    this.child = g;
    // breathing, very gently
    this.tweens.add({ targets: g, y: -4, duration: 1600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }

  // X-ray: a dark glass over the child with a white skeleton (no organs, so it never shows the answer)
  drawXray() {
    var c = this.add.container(0, 0).setDepth(20), g = this.add.graphics(), b = 0xDDEBFF;
    g.fillStyle(0x0B1E44, 0.82).fillCircle(1100, 300, 122).fillRoundedRect(975, 446, 250, 270, 50).fillRoundedRect(983, 688, 234, 104, 22);
    g.fillStyle(0x0B1E44, 0.82).fillRect(1070, 398, 60, 64);
    function bone(pts, w) {
      g.lineStyle(w, b, 0.9).beginPath().moveTo(pts[0][0], pts[0][1]);
      for (var i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
      g.strokePath();
    }
    // a dark band along each arm and leg, with the bone inside
    [[[990, 485], [942, 585], [902, 690]], [[1210, 485], [1268, 590], [1322, 700]], [[1045, 770], [1040, 880], [1035, 975]], [[1155, 770], [1162, 880], [1168, 975]]].forEach(function (pts) {
      g.lineStyle(56, 0x0B1E44, 0.82).beginPath().moveTo(pts[0][0], pts[0][1]).lineTo(pts[1][0], pts[1][1]).lineTo(pts[2][0], pts[2][1]).strokePath();
      bone(pts, 10);
      g.fillStyle(b, 0.9).fillCircle(pts[1][0], pts[1][1], 10);
    });
    // skull, jaw, spine, ribs, pelvis
    g.lineStyle(8, b, 0.9).strokeCircle(1100, 290, 92);
    g.lineStyle(6, b, 0.9).strokeEllipse(1062, 290, 40, 44).strokeEllipse(1138, 290, 40, 44);
    bone([[1100, 400], [1100, 700]], 10);
    for (var i = 0; i < 5; i++) {
      var y = 478 + i * 30, w = 92 - Math.abs(i - 1.5) * 8;
      g.lineStyle(7, b, 0.85).beginPath().arc(1100, y + 30, w, Math.PI * 1.08, Math.PI * 1.92, false).strokePath();
    }
    g.lineStyle(8, b, 0.85).strokeEllipse(1100, 735, 150, 60);
    c.add(g);
    var t = FB.text(this, 1100, 1052, 'צילום רנטגן', 28, '#cfe3ff', { fontStyle: '700' });
    c.add(t);
    return c;
  }

  setXray(on) {
    if (on === this.xrayOn) return;
    this.xrayOn = on;
    this.tweens.add({ targets: this.xray, alpha: on ? 1 : 0, duration: 450 });
    if (on) FB.Audio.sfx('select');
  }

  nextRound() {
    var self = this;
    if (this.round >= this.cfg.rounds) { this.win(); return; }
    this.round++; this.roundMiss = false;
    if (!this.order.length) this.order = FB.shuffle(this.cfg.parts.slice());
    this.key = this.order.shift();
    this.target = FB.BODY_PARTS[this.key];
    this.updateInfo();
    this.makeSpots();
    var first = this.target.inner && !this.saidInner;
    this.setXray(!!this.target.inner);
    this.showTarget();
    var prompt = FB.BODY_PROMPT(this.target.name);
    if (first) {
      this.saidInner = true;
      this.hero.say(FB.BODY_LINES.inner + ' ' + prompt, 0, [FB.BODY_LINES.inner, prompt]);
    } else this.hero.say(prompt, 0);
    this.time.delayedCall(600, function () { self.busy = false; });
  }

  // the target plus some others, never two spots on top of each other
  makeSpots() {
    var self = this;
    this.marks.removeAll(true);
    this.spots = [];
    var keys = [this.key];
    FB.shuffle(this.cfg.parts.slice()).forEach(function (k) {
      if (keys.length >= self.cfg.spots || keys.indexOf(k) >= 0) return;
      var p = FB.BODY_PARTS[k];
      var far = keys.every(function (o) { var q = FB.BODY_PARTS[o]; return Math.abs(q.x - p.x) + Math.abs(q.y - p.y) > 70; });
      if (far) keys.push(k);
    });
    keys.forEach(function (k, i) {
      var p = FB.BODY_PARTS[k], c = self.add.container(p.x, p.y), g = self.add.graphics();
      g.fillStyle(0xffffff, 0.35).fillCircle(0, 0, 34);
      g.fillStyle(0xffffff, 1).fillCircle(0, 0, 22);
      g.lineStyle(6, FB.C.violet, 1).strokeCircle(0, 0, 22);
      g.fillStyle(FB.C.violet, 1).fillCircle(0, 0, 8);
      c.add(g);
      self.marks.add(c);
      var s = { c: c, g: g, key: k, part: p, x: p.x, y: p.y, off: false };
      c.setSize(80, 80).setInteractive({ useHandCursor: true });
      c.on('pointerdown', function () { if (!self.done && !self.busy && !s.off) { self.sel = s; self.choose(s); } });
      c.setScale(0);
      self.tweens.add({ targets: c, scale: 1, duration: 260, delay: i * 70, ease: 'Back.easeOut' });
      self.tweens.add({ targets: c, scale: { from: 1, to: 1.12 }, duration: 700, delay: 400 + i * 120, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      self.spots.push(s);
    });
    // start on the spot nearest the middle of the body
    this.sel = this.nearest(this.spots, 1100, 560);
  }

  // the card at the top: the word, and a picture when there is one (for children who cannot read yet)
  showTarget() {
    if (this.card) this.card.destroy();
    var c = this.card = this.add.container(FB.W / 2 + 120, 80).setDepth(45);
    var g = this.add.graphics(), pic = !!this.target.pic, w = pic ? 440 : 360;
    g.fillStyle(0x000000, 0.18).fillRoundedRect(-w / 2, -52, w, 112, 40);
    g.fillStyle(0xffffff, 1).fillRoundedRect(-w / 2, -60, w, 112, 40);
    g.lineStyle(6, FB.C.yellow, 1).strokeRoundedRect(-w / 2, -60, w, 112, 40);
    c.add(g);
    if (pic) c.add(FB.Icon(this, this.target.pic, w / 2 - 70, -4, 86));
    c.add(FB.text(this, pic ? -40 : 0, -4, FB.BODY_PROMPT(this.target.name), 44, FB.hex(FB.C.ink), { fontStyle: '800' }));
    c.setScale(0); this.tweens.add({ targets: c, scale: 1, duration: 320, ease: 'Back.easeOut' });
  }

  move(a) {
    var cur = this.sel, list = this.spots.filter(function (s) { return !s.off && s !== cur; });
    if (!list.length) { FB.Audio.sfx('edge'); return; }
    if (!cur || cur.off) { this.sel = this.nearest(list, 1100, 560); FB.Audio.sfx('move'); return; }
    var dx = { LEFT: -1, RIGHT: 1 }[a] || 0, dy = { UP: -1, DOWN: 1 }[a] || 0, best = null, bestD = 1e9;
    list.forEach(function (s) {
      var vx = s.x - cur.x, vy = s.y - cur.y;
      var along = dx ? vx * dx : vy * dy, across = dx ? Math.abs(vy) : Math.abs(vx);
      if (along <= 8) return;
      var d = along + across * 0.8;
      if (d < bestD) { bestD = d; best = s; }
    });
    if (best) { this.sel = best; FB.Audio.sfx('move'); } else FB.Audio.sfx('edge');
  }

  nearest(list, x, y) {
    var best = null, bestD = 1e12;
    list.forEach(function (s) { if (s.off) return; var d = (s.x - x) * (s.x - x) + (s.y - y) * (s.y - y); if (d < bestD) { bestD = d; best = s; } });
    return best;
  }

  update() {
    var g = this.ring;
    g.clear();
    if (this.done || this.busy || !this.sel || this.sel.off) return;
    var s = this.sel, t = this.time.now / 1000, p = 1 + Math.sin(t * 7) * 0.06;
    g.lineStyle(9, FB.C.yellow, 1).strokeCircle(s.x, s.y, 42 * p);
    g.lineStyle(4, 0xffffff, 0.95).strokeCircle(s.x, s.y, 50 * p);
    var ay = s.y - 66 + Math.sin(t * 6) * 6;                  // a little arrow above the spot
    g.fillStyle(FB.C.yellow, 1).fillTriangle(s.x - 20, ay - 28, s.x + 20, ay - 28, s.x, ay);
  }

  choose(s) {
    if (this.done || this.busy || s.off) return;
    var self = this;
    if (s.key !== this.key) {                                    // not this one: the spot greys out, try again
      this.misses++; this.roundMiss = true;
      FB.Audio.sfx('wrong');
      s.off = true;
      this.tweens.killTweensOf(s.c);
      this.tweens.add({ targets: s.c, x: { from: s.x - 12, to: s.x }, duration: 60, repeat: 3, yoyo: true, onComplete: function () { s.c.x = s.x; } });
      s.c.setAlpha(0.35);
      this.sel = this.nearest(this.spots, s.x, s.y);
      this.hero.think();
      var again = FB.BODY_PROMPT(this.target.name);
      this.hero.say(FB.BODY_LINES.wrong + ' ' + again, 0, [FB.BODY_LINES.wrong, again]);
      return;
    }
    this.busy = true; this.found++; this.updateInfo();
    if (!this.roundMiss) this.cleanRounds++;
    FB.Audio.sfx('correct');
    this.hero.cheer();
    this.tweens.killTweensOf(s.c);
    s.g.clear();
    s.g.fillStyle(FB.C.green, 1).fillCircle(0, 0, 30);
    s.g.lineStyle(8, 0xffffff, 1).beginPath().moveTo(-12, 0).lineTo(-3, 10).lineTo(14, -10).strokePath();
    s.c.setScale(1);
    this.spots.forEach(function (o) { if (o !== s) self.tweens.add({ targets: o.c, alpha: 0, duration: 250 }); });
    // the part's picture and name next to the spot
    var side = s.x > 1100 ? 1 : -1, lx = s.x + side * 150, ly = Math.max(170, Math.min(980, s.y));
    var tag = this.add.container(lx, ly).setDepth(46), tg = this.add.graphics();
    var tw = this.target.pic ? 300 : 240;
    tg.fillStyle(0xffffff, 1).fillRoundedRect(-tw / 2, -46, tw, 92, 34);
    tg.lineStyle(5, FB.C.green, 1).strokeRoundedRect(-tw / 2, -46, tw, 92, 34);
    tag.add(tg);
    if (this.target.pic) tag.add(FB.Icon(this, this.target.pic, tw / 2 - 52, 0, 72));
    tag.add(FB.text(this, this.target.pic ? -34 : 0, 2, this.target.name, 38, FB.hex(FB.C.ink), { fontStyle: '800' }));
    tag.setScale(0);
    this.tweens.add({ targets: tag, scale: 1, duration: 300, ease: 'Back.easeOut' });
    this.tag = tag;
    var fact = this.cfg.facts ? this.target.why : '';
    var praise = FB.pick(FB.PRAISE);
    this.hero.say(fact ? praise + ' ' + fact : praise, 0, fact ? [praise, fact] : [praise]);
    FB.afterTalk(this, fact ? 2600 : 1600, FB.talkMs(praise + ' ' + fact) + (fact ? 600 : 0), [praise, fact], function () {
      self.tweens.add({ targets: tag, scale: 0, duration: 200, onComplete: function () { tag.destroy(); } });
      self.nextRound();
    });
  }

  win() {
    var self = this;
    this.done = true; this.ring.clear(); this.marks.removeAll(true);
    this.setXray(false);
    if (this.card) this.tweens.add({ targets: this.card, scale: 0, duration: 200 });
    FB.Audio.sfx('win');
    this.hero.cheer();
    this.hero.say(FB.BODY_LINES.win, 0);
    this.tweens.killTweensOf(this.child); this.child.y = 0;
    this.tweens.add({ targets: this.child, y: -60, duration: 260, yoyo: true, repeat: 2, ease: 'Quad.easeOut' });   // the child jumps for joy
    for (var i = 0; i < 18; i++) {
      var st = FB.Icon(this, i % 3 ? 'star' : 'heart', 1100 + (Math.random() - 0.5) * 600, 620, 40 + Math.random() * 30).setDepth(50);
      this.tweens.add({ targets: st, y: 150 + Math.random() * 300, x: st.x + (Math.random() - 0.5) * 300, angle: 360, alpha: 0, duration: 1600 + Math.random() * 800, delay: i * 60 });
    }
    var rounds = this.cfg.rounds;
    var score = Math.max(rounds * 30, rounds * 100 - this.misses * 15);
    FB.afterTalk(this, 2800, 3600, [FB.BODY_LINES.win], function () {
      FB.go(self, 'Result', { world: self.worldId, level: self.levelIdx, score: score, firstTry: self.cleanRounds, recovered: self.misses > 0 ? 1 : 0,
        total: rounds, body: { found: self.found } });
    });
  }

  updateInfo() { this.info.setText('סיבוב ' + Math.max(1, this.round) + ' / ' + this.cfg.rounds + '   ·   מצאתם: ' + this.found); }

  askExit() {
    var self = this;
    FB.Audio.hush();
    FB.Dialog(this, 'לצאת מהמשחק?', [{ id: 'stay', label: 'להמשיך לשחק', color: FB.C.green }, { id: 'exit', label: 'לצאת', color: FB.C.violet }], function (id) {
      if (id === 'exit') FB.go(self, 'Levels', { world: self.worldId });
    });
  }
};
