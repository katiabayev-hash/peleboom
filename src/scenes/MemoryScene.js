// Memory game: find the pairs. Cards are the same 3D pictures as the quiz (assets/pic).
// How many pairs depends on the player's age AND the chosen difficulty (FB.MEMORY_PAIRS).
// Remote: arrows move between cards, OK turns a card. Mouse / touch also work.
FB.MEMORY_PAIRS = {            // [easy, normal, challenge]
  little: [2, 3, 4],
  kids:   [3, 4, 6],
  big:    [4, 6, 8],
  pro:    [6, 8, 10]
};
FB.MEMORY_PEEK = { little: 2600, kids: 1900, big: 1200, pro: 0 };   // all cards shown face up for a moment at the start
// Picture sets (key in FB.PICS -> Hebrew name, said when a pair is found)
FB.MEMORY_SETS = {
  animals: { a_dog: 'כלב', a_cat: 'חתול', a_cow: 'פרה', a_rooster: 'תרנגול', a_duck: 'ברווז', a_pig: 'חזיר', a_horse: 'סוס', a_sheep: 'כבשה',
    a_frog: 'צפרדע', a_owl: 'ינשוף', a_lion: 'אריה', a_monkey: 'קוף', a_elephant: 'פיל', a_bee: 'דבורה', a_wolf: 'זאב', a_peacock: 'טווס',
    a_dolphin: 'דולפין', a_whale: 'לווייתן', a_parrot: 'תוכי', a_fish: 'דג', a_snake: 'נחש', a_bird: 'ציפור', a_gorilla: 'גורילה' },
  nature: { p_rain: 'גשם', p_wind: 'רוח', p_storm: 'סערה', p_snow: 'שלג', p_sun: 'שמש', p_rainbow: 'קשת', p_volcano: 'הר געש',
    p_rock: 'סלע', p_drop: 'טיפה', p_mountain: 'הר', p_wave: 'גל', p_fire: 'אש' },
  space: { s_moon: 'ירח', s_star: 'כוכב', s_earth: 'כדור הארץ', s_saturn: 'שבתאי', s_rocket: 'טיל', s_astronaut: 'אסטרונאוט',
    s_bike: 'אופניים', s_boat: 'סירה', s_bulb: 'נורה', p_sun: 'שמש', a_bird: 'ציפור' }
};

FB.MemoryScene = class extends Phaser.Scene {
  constructor() { super('Memory'); }
  create(data) {
    var self = this;
    this.worldId = data.world; this.levelIdx = data.level;
    this.w = FB.world(data.world); this.lv = this.w.levels[data.level];
    this.profile = FB.Save.profile();
    this.age = this.profile.age || 'kids';
    var row = FB.MEMORY_PAIRS[this.age] || FB.MEMORY_PAIRS.kids;
    this.pairs = row[Math.max(0, Math.min(2, this.profile.diff === undefined ? 1 : this.profile.diff))];
    this.found = 0; this.tries = 0; this.misses = 0; this.open = []; this.busy = true; this.done = false;

    this.cameras.main.fadeIn(250, 27, 15, 74);
    FB.BG.add(this, this.w.bg || 'worlds');
    FB.text(this, FB.W - 120, 80, this.lv.name, 44, '#fff4c2', { fontStyle: '700' }).setOrigin(1, 0.5);
    this.info = FB.text(this, 60, 80, '', 40, '#ffffff', { fontStyle: '700' }).setOrigin(0, 0.5);
    this.updateInfo();

    this.cards = this.deal();
    this.focus = new FB.Focus(this.cards, { onSelect: function (it) { self.flip(it); } }).bindPointer();
    this.hero = FB.Character(this, 210, 1065, 300, { bubbleAt: { x: 240, y: 520, w: 420 }, bubbleSize: 34 });

    FB.Remote.set(function (a) {
      if (a === 'BACK') { self.askExit(); return; }
      if (self.done) return;
      self.focus.handle(a);
    });

    var peek = FB.MEMORY_PEEK[this.age] || 0;
    this.hero.say(peek ? 'הסתכלו טוב וזכרו איפה כל תמונה!' : 'מצאו את כל הזוגות! הפכו שני קלפים בכל פעם.', peek ? peek + 600 : 3200);
    this.time.delayedCall(500, function () {
      if (!peek) { self.busy = false; return; }
      self.cards.forEach(function (c, i) { self.time.delayedCall(i * 40, function () { self.turn(c, true); }); });
      self.time.delayedCall(500 + peek, function () {
        self.cards.forEach(function (c) { self.turn(c, false); });
        self.time.delayedCall(350, function () { self.busy = false; self.hero.say('עכשיו מצאו את הזוגות!', 2200); });
      });
    });
  }

  // lay the cards out in a grid in the space to the right of שאלולי
  deal() {
    var self = this, set = FB.MEMORY_SETS[this.lv.set] || FB.MEMORY_SETS.animals;
    var keys = FB.shuffle(Object.keys(set)).slice(0, this.pairs);
    var deck = FB.shuffle(keys.concat(keys));
    var n = deck.length, cols = { 4: 2, 6: 3, 8: 4, 12: 4, 16: 4, 20: 5 }[n] || Math.ceil(Math.sqrt(n)), rows = Math.ceil(n / cols);
    var x0 = 480, x1 = 1860, y0 = 150, y1 = 1050, gap = n > 12 ? 22 : 30;
    var cw = Math.min(330, (x1 - x0 - gap * (cols - 1)) / cols, ((y1 - y0 - gap * (rows - 1)) / rows) / 1.12), ch = cw * 1.12;
    var cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    return deck.map(function (key, i) {
      var r = Math.floor(i / cols), k = i % cols;
      var x = cx + ((cols - 1) / 2 - k) * (cw + gap), y = cy + (r - (rows - 1) / 2) * (ch + gap);   // RTL: first card on the right
      var it = FB.Card(self, x, y, cw, ch, { color: FB.C.purple, radius: Math.round(cw * 0.12) });
      var back = self.add.container(0, 0), front = self.add.container(0, 0).setVisible(false);
      var q = FB.text(self, 0, 0, '?', Math.round(ch * 0.55), FB.hex(FB.C.yellow), { stroke: FB.hex(FB.C.ink), strokeThickness: Math.round(ch * 0.05) });
      back.add(q);
      front.add(FB.Icon(self, key, 0, -ch * 0.06, cw * 0.72));
      if (self.age !== 'little') front.add(FB.text(self, 0, ch * 0.36, set[key], Math.round(Math.min(40, cw * 0.15)), FB.hex(FB.C.ink), { fontStyle: '700' }));
      it.obj.add([back, front]);
      it.key = key; it.name = set[key]; it.back = back; it.front = front; it.up = false;
      it.obj.setScale(0.2).setAlpha(0);
      self.tweens.add({ targets: it.obj, scale: 1, alpha: 1, duration: 260, delay: 40 * i, ease: 'Back.easeOut' });
      return it;
    });
  }

  // flip animation: the picture side squeezes to nothing, the other side opens up
  turn(it, up) {
    if (it.up === up) return;
    it.up = up;
    var self = this, from = up ? it.back : it.front, to = up ? it.front : it.back;
    FB.Audio.sfx('move');
    this.tweens.add({ targets: from, scaleX: 0, duration: 110, ease: 'Quad.easeIn', onComplete: function () {
      from.setVisible(false).setScale(1);
      it.paint(up ? 0xFFF7E6 : FB.C.purple);
      to.setVisible(true).setScale(0, 1);
      self.tweens.add({ targets: to, scaleX: 1, duration: 130, ease: 'Back.easeOut' });
    } });
  }

  flip(it) {
    if (this.busy || this.done || it.up || it.matched) { if (it.up && !this.busy) it.shake(); return; }
    FB.Audio.hush();
    this.turn(it, true);
    this.open.push(it);
    if (this.open.length < 2) return;
    var self = this, a = this.open[0], b = this.open[1];
    this.open = []; this.tries++; this.busy = true;
    this.updateInfo();
    if (a.key === b.key) {
      this.time.delayedCall(320, function () { self.match(a, b); });
    } else {
      this.misses++;
      this.time.delayedCall(950, function () {
        FB.Audio.sfx('wrong');
        a.shake(); b.shake();
        self.turn(a, false); self.turn(b, false);
        if (self.misses % 4 === 0) { self.hero.think(); self.hero.say('כמעט! נסו לזכור איפה ראיתם כל תמונה.', 2400); }
        self.time.delayedCall(260, function () { self.busy = false; });
      });
    }
  }

  match(a, b) {
    var self = this;
    a.matched = b.matched = true;
    this.found++;
    this.updateInfo();
    FB.Audio.sfx('correct');
    [a, b].forEach(function (c) {
      c.paint(FB.C.green);
      self.tweens.add({ targets: c.front, scale: 1.18, duration: 160, yoyo: true, ease: 'Quad.easeOut' });
      self.sparkle(c);
    });
    this.hero.cheer();
    FB.Audio.speak(a.name);                                   // the recorded voice when there is one, else the device voice
    if (a.key.indexOf('a_') === 0) {                          // animals: also their real sound, if we have the recording
      var snd = a.key.slice(2);
      this.time.delayedCall(900, function () { FB.Sounds.play(snd, null, 0.6); });
    }
    if (this.found === this.pairs) { this.win(); return; }
    if (this.found % 2 === 0) this.hero.say(FB.pick(FB.PRAISE), 2000, []);
    // move the focus to a card that is still in play
    var left = this.cards.filter(function (c) { return !c.matched; });
    left.length && this.cards.forEach(function (c) { c.disabled = !!c.matched; });
    if (this.focus.current().matched) this.focus.set(this.cards.indexOf(left[0]), true);
    this.time.delayedCall(450, function () { self.busy = false; });
  }

  win() {
    var self = this;
    this.done = true;
    this.cards.forEach(function (c, i) { self.tweens.add({ targets: c.obj, y: c.y - 30, duration: 200, yoyo: true, delay: i * 50 }); });
    this.time.delayedCall(700, function () { FB.Audio.sfx('win'); self.hero.say('מצאתם את כל הזוגות! איזה זיכרון!', 2600); });
    var extra = Math.max(0, this.misses - this.pairs);                  // a few misses are part of the game
    var firstTry = Math.max(0, this.pairs - extra);
    var score = Math.max(this.pairs * 30, this.pairs * 100 - this.misses * 15);
    this.time.delayedCall(3200, function () {
      FB.go(self, 'Result', { world: self.worldId, level: self.levelIdx, score: score, firstTry: firstTry, recovered: self.misses > 0 ? 1 : 0,
        total: self.pairs, memory: { pairs: self.pairs, tries: self.tries } });
    });
  }

  updateInfo() { this.info.setText('זוגות: ' + this.found + ' / ' + this.pairs + '   ·   ניסיונות: ' + this.tries); }

  sparkle(c) {
    for (var i = 0; i < 6; i++) {
      var st = FB.Icon(this, 'star', c.x + (Math.random() - 0.5) * c.w, c.y + (Math.random() - 0.5) * c.h, 34);
      this.tweens.add({ targets: st, y: st.y - 60, scale: 0, angle: 180, duration: 700, delay: i * 40, onComplete: function (tw, t) { t[0].destroy(); } });
    }
  }

  askExit() {
    var self = this;
    FB.Audio.hush();
    FB.Dialog(this, 'לצאת מהמשחק?', [{ id: 'stay', label: 'להמשיך לשחק', color: FB.C.green }, { id: 'exit', label: 'לצאת', color: FB.C.violet }], function (id) {
      if (id === 'exit') FB.go(self, 'Levels', { world: self.worldId });
    });
  }
};
