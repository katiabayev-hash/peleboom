// Who is playing: age band, difficulty and read-aloud. Saved locally.
FB.ProfileScene = class extends Phaser.Scene {
  constructor() { super('Profile'); }
  create(data) {
    var self = this;
    this.next = (data && data.next) || 'Worlds';
    this.cameras.main.fadeIn(250, 27, 15, 74);
    FB.BG.add(this, 'worlds');
    var old = FB.Save.profile();
    this.p = old ? { age: old.age, diff: old.diff, read: old.read } : { age: null, diff: 1, read: true };

    FB.text(this, 1060, 120, 'מי משחק היום?', 72, FB.hex(FB.C.yellow), { stroke: FB.hex(FB.C.ink), strokeThickness: 10 });
    FB.text(this, 1060, 205, 'בחרו גיל', 38, '#ffffff', { fontStyle: '700' });

    var cols = [FB.C.pink, FB.C.orange, FB.C.mintDark, FB.C.violet];
    this.ages = FB.AGES.map(function (a, i) {
      var x = 1060 + (1.5 - i) * 336;                               // first age on the right
      var it = FB.Card(self, x, 430, 300, 320, { color: cols[i], icon: a.icon, iconSize: 120, label: a.range, labelSize: 64, sub: a.name, subSize: 32 });
      it.kind = 'age'; it.value = a.id;
      return it;
    });
    FB.text(this, 1060, 640, 'רמת קושי', 38, '#ffffff', { fontStyle: '700' });
    this.diffs = FB.DIFFS.map(function (d, i) {
      var it = FB.Button(self, 1060 + (1 - i) * 330, 760, d.name, { w: 290, h: 110, color: FB.C.purple });
      it.kind = 'diff'; it.value = d.id;
      return it;
    });
    this.readBtn = FB.Button(this, 1300, 930, 'הקראה בקול', { w: 460, h: 110, color: FB.C.sky, size: 40 });
    this.readBtn.kind = 'read';
    this.goBtn = FB.Button(this, 800, 930, 'יאללה!', { w: 380, h: 120, color: FB.C.green, size: 56 });
    this.goBtn.kind = 'go';

    this.marks = [];
    this.hero = FB.Character(this, 220, 1060, 300, { bubbleAt: { x: 300, y: 650, w: 300 }, bubbleSize: 34 });

    var items = this.ages.concat(this.diffs, [this.readBtn, this.goBtn]);
    var start = 0;
    if (this.p.age) { start = items.indexOf(this.goBtn); }
    this.focus = new FB.Focus(items, { start: start, onSelect: function (it) { self.pick(it); } }).bindPointer();
    this.refresh();
    FB.CornerBar.touch(this, ['home', 'sound']);                   // small corner buttons (touch / mouse)
    FB.Remote.set(function (a) {
      if (a === 'BACK') { FB.Audio.sfx('back'); FB.go(self, 'Title'); return; }
      self.focus.handle(a);
    });
  }
  refresh() {
    var self = this;
    this.marks.forEach(function (m) { m.destroy(); });
    this.marks = [];
    function mark(it) {
      var m = FB.Icon(self, 'check', it.w / 2 - 34, -it.h / 2 + 34, 64);
      it.obj.add(m); self.marks.push(m);
    }
    this.ages.forEach(function (it) { if (it.value === self.p.age) mark(it); });
    this.diffs.forEach(function (it) { if (it.value === self.p.diff) mark(it); });
    var always = this.p.age === 'little';                             // ages 3-5: read-aloud is always on
    this.readBtn.label.setText(always ? 'הקראה בקול: תמיד' : 'הקראה בקול: ' + (this.p.read ? 'פועלת' : 'כבויה'));
    this.goBtn.obj.setAlpha(this.p.age ? 1 : 0.5);
  }
  pick(it) {
    FB.Audio.sfx('select');
    var p = this.p;
    if (it.kind === 'age') {
      p.age = it.value;
      p.read = (it.value === 'little') ? true : p.read;               // little ones get read-aloud by default
      this.focus.set(this.focus.items.indexOf(this.diffs[p.diff]));
    } else if (it.kind === 'diff') {
      p.diff = it.value;
      this.focus.set(this.focus.items.indexOf(this.goBtn));
    } else if (it.kind === 'read') {
      if (p.age === 'little') { it.shake(); this.hero.say('בגיל הזה אני תמיד מקריא לכם!', 2200); return; }
      p.read = !p.read;
    } else if (it.kind === 'go') {
      if (!p.age) { this.hero.say('קודם בחרו גיל!', 2000); this.hero.think(); this.focus.set(0); return; }
      FB.Save.setProfile({ age: p.age, diff: p.diff, read: p.age === 'little' ? true : p.read });
      FB.go(this, this.next);
      return;
    }
    this.refresh();
  }
};
