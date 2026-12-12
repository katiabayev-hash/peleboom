// A world's level map: nodes on a winding path, stars earned, locks.
FB.LevelsScene = class extends Phaser.Scene {
  constructor() { super('Levels'); }
  create(data) {
    var self = this;
    this.w = FB.world(data.world);
    this.cameras.main.fadeIn(250, 27, 15, 74);
    FB.BG.add(this, this.w.bg || 'worlds');
    FB.text(this, FB.W / 2, 120, this.w.name, 76, '#ffffff', { stroke: FB.hex(FB.C.ink), strokeThickness: 12 });
    if (this.w.episode) FB.text(this, FB.W / 2, 200, 'מבוסס על ' + this.w.episode, 36, '#fff4c2', { fontStyle: '700' });

    // 3 levels on an arch, 4 levels on a wider one (first level on the right: RTL)
    var four = this.w.levels.length > 3, size = four ? 300 : 330;
    var pos = this.pos = four ? [[1620, 570], [1180, 440], [740, 440], [300, 570]] : [[1500, 560], [960, 430], [420, 560]];
    var curve = new Phaser.Curves.Spline(four ? [1620, 570, 1400, 480, 1180, 440, 960, 425, 740, 440, 520, 480, 300, 570]
                                               : [1500, 560, 1230, 470, 960, 430, 690, 470, 420, 560]);
    this.trail(curve);

    var start = 0;
    var items = this.w.levels.map(function (lv, i) {
      var open = FB.Save.unlocked(self.w.id, i), res = FB.Save.level(self.w.id, i);
      var it = FB.Card(self, pos[i][0], pos[i][1], size, size, { color: open ? FB.C.orange : 0x6b6b8a, icon: lv.icon, iconSize: 130,
        label: lv.name, labelSize: 36, locked: !open, radius: 60 });
      it.level = i; it.open = open;
      for (var s = 0; s < 3; s++) {
        var st = FB.Icon(self, 'star', pos[i][0] + (1 - s) * 70, pos[i][1] + size * 0.5 + 65, 60);
        st.setAlpha(res && res.stars > s ? 1 : 0.25);
      }
      if (open) start = i;
      return it;
    });
    this.focus = new FB.Focus(items, { start: start, onSelect: function (it) { self.play(it); } }).bindPointer();
    this.hero = FB.Character(this, 1700, 1065, 260, { bubbleAt: { x: 1100, y: 930, w: 760 }, bubbleSize: 38 });
    this.time.delayedCall(400, function () { self.hero.say(start === 0 ? (self.w.intro || 'מוכנים? יוצאים לדרך!') : 'כל הכבוד! שלב חדש נפתח!', 3000); });
    FB.CornerBar.touch(this, ['home', 'sound']);                   // small corner buttons (touch / mouse)
    FB.Remote.set(function (a) {
      if (a === 'BACK') { FB.Audio.sfx('back'); FB.go(self, 'Worlds', { world: self.w.id }); return; }
      self.focus.handle(a);
    });
  }
  // The path between the levels, in the world's own style: paw prints (nature), twinkling stars (space),
  // bubbles (science), music notes (dance). A soft wave runs along it toward the next level.
  trail(curve) {
    var self = this, kind = { nature: 'paw', space: 'star', science: 'bubble', dance: 'note', words: 'card', balloons: 'balloon', adventure: 'map', body: 'bubble' }[this.w.id] || 'dot';
    var pts = curve.getSpacedPoints(this.pos.length > 3 ? 34 : 26), marks = [], cards = this.pos;
    pts.forEach(function (pt, i) {
      if (i === 0 || i === pts.length - 1) return;
      var near = Math.min.apply(null, cards.map(function (p) { return Math.abs(p[0] - pt.x); }));
      if (near < 190) return;                                  // hidden under the level cards anyway
      var nx = pts[Math.min(i + 1, pts.length - 1)], ang = Math.atan2(nx.y - pt.y, nx.x - pt.x);
      var c = self.add.container(pt.x, pt.y), g = self.add.graphics(); c.add(g);
      if (kind === 'paw') {                                    // left/right steps walking toward the next level
        var side = i % 2 ? 1 : -1;
        c.y += side * 16; c.setRotation(ang + Math.PI / 2);
        g.fillStyle(0xFFF4D6, 0.9).fillEllipse(0, 6, 26, 22);
        [[-13, -10], [-4, -16], [5, -16], [14, -10]].forEach(function (t) { g.fillEllipse(t[0], t[1], 9, 11); });
      } else if (kind === 'star') {
        var R = i % 3 === 0 ? 17 : 11, p = [];
        for (var k = 0; k < 10; k++) { var a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? R * 0.42 : R; p.push(new Phaser.Geom.Point(Math.cos(a) * rr, Math.sin(a) * rr)); }
        g.fillStyle(i % 4 === 0 ? 0xFFE38A : 0xffffff, 1).fillPoints(p, true);
        c.setBlendMode(Phaser.BlendModes.ADD);
      } else if (kind === 'bubble') {
        var br = 8 + (i % 3) * 4;
        g.fillStyle(0xCFF4FF, 0.25).fillCircle(0, 0, br).lineStyle(3, 0xE8FBFF, 0.9).strokeCircle(0, 0, br);
        g.fillStyle(0xffffff, 0.9).fillCircle(-br * 0.35, -br * 0.35, br * 0.25);
      } else if (kind === 'note') {
        var col = [0xFFD23F, 0xFF6FA8, 0x7FE3FF][i % 3];
        g.fillStyle(col, 1).fillEllipse(-6, 10, 18, 13).fillRect(1, -18, 4, 28);
        if (i % 2) g.fillRect(1, -18, 14, 5);
        c.setAngle(-12);
      } else if (kind === 'card') {                           // little face-down memory cards
        g.fillStyle(i % 2 ? 0xB07CFF : 0xFF6FA8, 1).fillRoundedRect(-11, -14, 22, 28, 5);
        g.lineStyle(3, 0xffffff, 0.9).strokeRoundedRect(-11, -14, 22, 28, 5);
        c.setAngle(i % 2 ? 10 : -10);
      } else if (kind === 'map') {                            // a treasure-map trail: brown dashes, a little x now and then
        c.setRotation(ang);
        if (i % 5 === 2) { g.lineStyle(5, 0xC0392B, 1).lineBetween(-9, -9, 9, 9).lineBetween(-9, 9, 9, -9); c.setRotation(0); }
        else g.fillStyle(0xF4DFA8, 1).fillRoundedRect(-12, -4, 24, 8, 4);
      } else if (kind === 'balloon') {                        // little balloons on strings, swaying up and down
        var bc = [0xF0524D, 0xFFD23F, 0x48B4FF, 0x3FC26B, 0xFF6FA8][i % 5];
        g.lineStyle(2, 0xffffff, 0.8).lineBetween(0, 12, (i % 2 ? 4 : -4), 30);
        g.fillStyle(bc, 1).fillEllipse(0, 0, 22, 26).fillTriangle(-3, 14, 3, 14, 0, 10);
        g.fillStyle(0xffffff, 0.5).fillEllipse(-4, -5, 5, 8);
      } else g.fillStyle(0xffffff, 0.5).fillCircle(0, 0, 9);
      c.setAlpha(0.75);
      marks.push(c);
    });
    // a wave of light that walks along the path, start to end, again and again
    marks.forEach(function (c, i) {
      var base = { y: c.y, s: c.scale };
      self.tweens.add({ targets: c, alpha: 1, scale: 1.35, duration: 260, yoyo: true, delay: i * 140, repeat: -1, repeatDelay: marks.length * 140 + 600, ease: 'Sine.easeOut' });
      if (kind === 'bubble' || kind === 'note' || kind === 'balloon')
        self.tweens.add({ targets: c, y: base.y - 10, duration: 900 + (i % 3) * 200, yoyo: true, repeat: -1, ease: 'Sine.easeInOut', delay: i * 90 });
      if (kind === 'star')
        self.tweens.add({ targets: c, angle: 360, duration: 6000 + (i % 3) * 1500, repeat: -1 });
    });
  }
  play(it) {
    if (!it.open) {
      FB.Audio.sfx('locked'); it.shake(); this.hero.think();
      this.hero.say('סיימו את השלב הקודם, והשלב הזה ייפתח!', 2600);
      return;
    }
    FB.Audio.sfx('select');
    var type = this.w.levels[it.level].type;
    FB.go(this, FB.sceneFor(type), { world: this.w.id, level: it.level });
  }
};
