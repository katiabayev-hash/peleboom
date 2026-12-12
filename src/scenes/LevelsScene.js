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

    var pos = [[1500, 560], [960, 430], [420, 560]];
    var path = this.add.graphics();
    path.lineStyle(14, 0xffffff, 0.35);
    var curve = new Phaser.Curves.Spline([1500, 560, 1230, 470, 960, 430, 690, 470, 420, 560]);
    curve.getSpacedPoints(40).forEach(function (pt, i) { if (i % 2 === 0) path.fillStyle(0xffffff, 0.5).fillCircle(pt.x, pt.y, 9); });

    var start = 0;
    var items = this.w.levels.map(function (lv, i) {
      var open = FB.Save.unlocked(self.w.id, i), res = FB.Save.level(self.w.id, i);
      var it = FB.Card(self, pos[i][0], pos[i][1], 330, 330, { color: open ? FB.C.orange : 0x6b6b8a, icon: lv.icon, iconSize: 130,
        label: lv.name, labelSize: 36, locked: !open, radius: 60 });
      it.level = i; it.open = open;
      for (var s = 0; s < 3; s++) {
        var st = FB.Icon(self, 'star', pos[i][0] + (1 - s) * 70, pos[i][1] + 230, 60);
        st.setAlpha(res && res.stars > s ? 1 : 0.25);
      }
      if (open) start = i;
      return it;
    });
    this.focus = new FB.Focus(items, { start: start, onSelect: function (it) { self.play(it); } }).bindPointer();
    this.hero = FB.Character(this, 1700, 1065, 260, { bubbleAt: { x: 1100, y: 930, w: 760 }, bubbleSize: 38 });
    this.time.delayedCall(400, function () { self.hero.say(start === 0 ? (self.w.intro || 'מוכנים? יוצאים לדרך!') : 'כל הכבוד! שלב חדש נפתח!', 3000); });
    FB.Remote.set(function (a) {
      if (a === 'BACK') { FB.Audio.sfx('back'); FB.go(self, 'Worlds', { world: self.w.id }); return; }
      self.focus.handle(a);
    });
  }
  play(it) {
    if (!it.open) {
      FB.Audio.sfx('locked'); it.shake(); this.hero.think();
      this.hero.say('סיימו את השלב הקודם, והשלב הזה ייפתח!', 2600);
      return;
    }
    FB.Audio.sfx('select');
    FB.go(this, this.w.levels[it.level].type === 'dance' ? 'Dance' : 'Quiz', { world: this.w.id, level: it.level });
  }
};
