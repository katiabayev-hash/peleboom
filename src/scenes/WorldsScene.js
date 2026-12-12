FB.WorldsScene = class extends Phaser.Scene {
  constructor() { super('Worlds'); }
  create(data) {
    var self = this;
    this.cameras.main.fadeIn(250, 27, 15, 74);
    FB.BG.add(this, 'worlds');
    FB.text(this, FB.W / 2, 140, 'בחרו עולם', 80, FB.hex(FB.C.yellow), { stroke: FB.hex(FB.C.ink), strokeThickness: 12 });

    // total stars (top-left)
    FB.Icon(this, 'star', 300, 72, 64);   // right of the corner buttons
    FB.text(this, 350, 76, String(FB.Save.totalStars()), 52, '#ffffff').setOrigin(0, 0.5);

    var start = 0;
    var items = FB.WORLDS.map(function (w, i) {
      // up to 6 worlds: one row. More: two rows (the top row gets the extra one), so names never break mid-word.
      var n = FB.WORLDS.length, rows = n > 6 ? 2 : 1, per = Math.ceil(n / rows);
      var row = Math.floor(i / per), col = i - row * per, inRow = row === 0 ? per : n - per;
      var gap = rows === 2 ? 360 : Math.min(318, 1740 / n), cw = rows === 2 ? 320 : gap - 28, ch = rows === 2 ? 300 : 420;
      var x = FB.W / 2 + ((inRow - 1) / 2 - col) * gap;       // first world on the right (RTL)
      var y = rows === 2 ? 400 + row * 340 : 540;
      var it = FB.Card(self, x, y, cw, ch, { color: w.color, icon: w.icon, iconSize: rows === 2 ? 110 : 130, label: w.name, labelSize: 36,
        sub: w.open ? '' : 'בקרוב', locked: !w.open, iconOpt: { bg: w.color } });
      it.world = w;
      if (data && data.world === w.id) start = i;
      else if (!data || !data.world) { if (w.open && !start) start = i; }
      return it;
    });
    this.focus = new FB.Focus(items, { start: start, onSelect: function (it) { self.open(it.world); } }).bindPointer();
    this.hero = FB.Character(this, 260, 1065, 290, { bubbleAt: { x: 760, y: FB.WORLDS.length > 6 ? 985 : 900, w: 700 }, bubbleSize: 38 });
    this.time.delayedCall(400, function () { self.hero.say('לאן נצא היום? בחרו עולם!', 3200); });
    FB.CornerBar.touch(this, ['home', 'sound']);                   // small corner buttons (touch / mouse)
    FB.Remote.set(function (a) {
      if (a === 'BACK') { FB.Audio.sfx('back'); FB.go(self, 'Title'); return; }
      self.focus.handle(a);
    });
  }
  open(w) {
    if (!w.open) {
      FB.Audio.sfx('locked');
      this.focus.current().shake();
      this.hero.say(w.name + ' ייפתח בקרוב! בינתיים נסו את העולמות הפתוחים.', 2600);
      this.hero.think();
      return;
    }
    FB.Audio.sfx('select');
    FB.go(this, 'Levels', { world: w.id });
  }
};
