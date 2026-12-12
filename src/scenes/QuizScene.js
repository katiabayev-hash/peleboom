// Generic question game (multiple choice, picture answers for little ones, optional timer).
// Scoring: 100 first try, 50 second try, then שאלולי shows the answer (0, no penalty). Timer = speed bonus only.
FB.QuizScene = class extends Phaser.Scene {
  constructor() { super('Quiz'); }
  create(data) {
    var self = this;
    this.worldId = data.world; this.levelIdx = data.level;
    this.w = FB.world(data.world);
    this.lv = this.w.levels[data.level];
    this.profile = FB.Save.profile();
    this.band = FB.band(this.profile);
    this.qs = this.buildQuestions();
    this.n = 0; this.score = 0; this.firstTry = 0; this.recovered = 0;
    this.busy = false; this.cards = [];

    this.cameras.main.fadeIn(250, 27, 15, 74);
    this.scenery = new FB.Scenery(this);   // the sky changes with every question

    // top bar
    FB.text(this, FB.W - 120, 80, this.lv.name, 40, '#fff4c2', { fontStyle: '700' }).setOrigin(1, 0.5);
    FB.Icon(this, 'star', 300, 80, 64);   // right of the corner buttons
    this.scoreText = FB.text(this, 350, 82, '0', 52, '#ffffff').setOrigin(0, 0.5);
    this.dots = [];
    for (var i = 0; i < this.qs.length; i++) {
      this.dots.push(this.add.circle(FB.W / 2 + ((this.qs.length - 1) / 2 - i) * 46, 80, 15, 0xffffff, 0.3));   // RTL: first dot on the right
    }

    // question panel
    var pg = this.add.graphics();
    pg.fillStyle(0x000000, 0.22).fillRoundedRect(FB.W / 2 - 760 + 8, 145 + 12, 1520, 220, 44);
    pg.fillStyle(0xffffff, 1).fillRoundedRect(FB.W / 2 - 760, 145, 1520, 220, 44);
    this.qText = FB.text(this, FB.W / 2, 255, '', 54, FB.hex(FB.C.ink), { rtl: true, wordWrap: { width: 1400, useAdvancedWrap: true } });

    // timer (time challenge only)
    if (this.lv.type === 'timed') {
      this.add.rectangle(FB.W / 2, 400, 1200, 26, 0xffffff, 0.25);
      this.timerBar = this.add.rectangle(FB.W / 2 + 600, 400, 1200, 26, FB.C.yellow).setOrigin(1, 0.5);   // shrinks toward the right edge (RTL)
      FB.Icon(this, 'clock', FB.W / 2 + 660, 400, 56);
    }

    // "listen again" (sound game): a speaker card in the free space on the left
    this.replay = null;                         // the scene object is reused between levels
    if (this.lv.type === 'sound') {
      this.replay = FB.Card(this, 215, 560, 270, 230, { color: FB.C.orange, icon: 'speaker', iconSize: 120, label: 'שמעו שוב', labelSize: 36 });
      this.replay.isReplay = true;
    }

    this.hero = FB.Character(this, 210, 1065, 300, { bubbleAt: { x: 1060, y: 965, w: 1150 }, bubbleSize: 40 });

    FB.CornerBar.touch(this, ['home', 'sound']);                   // small corner buttons (touch / mouse)
    FB.Remote.set(function (a) {
      if (a === 'BACK') { self.askExit(); return; }
      if (self.busy || !self.focus) return;
      if (a === 'OK') FB.Audio.hush();
      self.focus.handle(a);
    });
    this.time.delayedCall(350, function () { self.show(); });
  }

  buildQuestions() {
    var sets = [].concat(this.lv.set), pool = [], band = this.band;
    sets.forEach(function (s) { pool = pool.concat(FB.QUESTIONS[s][band]); });
    return this.lv.type === 'timed' ? FB.shuffle(pool).slice(0, this.lv.count || 6) : pool;
  }

  show() {
    var self = this, q = this.qs[this.n];
    this.tries = 0;
    this.cards.forEach(function (c) { c.obj.destroy(); });
    this.dots[this.n].setFillStyle(FB.C.yellow, 1).setRadius(19);
    this.scenery.set(q.show || 'day', q.vid);
    this.qText.setText(q.q);
    this.qText.setScale(0.9).setAlpha(0);
    this.tweens.add({ targets: this.qText, scale: 1, alpha: 1, duration: 220, ease: 'Back.easeOut' });

    var answers = FB.shuffle(q.a.map(function (a, i) { return { t: a[0], icon: a[1], color: a[2], right: i === 0 }; }));
    var k = answers.length, pics = answers.some(function (a) { return a.icon; });
    var cw = k === 4 ? 345 : 420, ch = pics ? 360 : 260, gap = 34;
    var cx = 1090, cy = pics ? 650 : 620;
    var cols = [FB.C.purple, FB.C.violet, 0x2E6FD0, FB.C.mintDark];
    this.cards = answers.map(function (a, i) {
      var x = cx + ((k - 1) / 2 - i) * (cw + gap);                     // first answer on the right
      var it = FB.Card(self, x, cy, cw, ch, { color: cols[i % cols.length], icon: a.icon, iconSize: pics ? 170 : 0,
        iconOpt: { color: a.color, bg: cols[i % cols.length] }, label: a.t, labelSize: pics ? 40 : (a.t.length > 26 ? 34 : 42) });
      it.answer = a;
      it.obj.setScale(0.3).setAlpha(0);
      self.tweens.add({ targets: it.obj, scale: 1, alpha: 1, duration: 260, delay: 80 * i, ease: 'Back.easeOut' });
      return it;
    });
    var sound = this.lv.type === 'sound';
    this.focus = new FB.Focus(this.replay ? this.cards.concat([this.replay]) : this.cards, { onSelect: function (it) { self.answer(it); },
      onChange: function (it) {                    // hear the picture (never in the sound game: that would give the answer away)
        if (pics && !self.busy && !sound && !q.snd && it.answer && it.answer.icon && it.answer.icon.indexOf('a_') !== 0) FB.Nature.forIcon(it.answer.icon);
      } }).bindPointer();
    if (this.sfx) this.sfx.stop(0.5);
    this.sfx = q.sfx ? FB.Nature.play(q.sfx, { dur: 7, vol: 0.45 }) : null;   // the question's world, heard
    this.busy = false;

    var readIt = function () { if (FB.readAloud(self.profile)) FB.Audio.read([q.q].concat(answers.map(function (a) { return a.t; }))); };
    FB.Sounds.stop();
    if (q.snd && sound) this.time.delayedCall(500, function () { FB.Sounds.play(q.snd, function () { if (self.qs[self.n] === q && !self.busy) readIt(); }); });   // the riddle: hear it first
    else { if (q.snd) FB.Sounds.play(q.snd, null, 0.55); readIt(); }   // the real sound of the question's world
    if (this.n === 0 && sound) this.hero.say('הקשיבו טוב! אפשר לשמוע שוב בכפתור הרמקול.', 3200, []);   // text only: the sound plays now
    else if (this.n === 0) this.hero.say(this.band === 'little' ? 'בחרו בעזרת החצים, ולחצו OK!' : 'שאלה ראשונה! חשבו רגע, ואז בחרו.', 2600, FB.readAloud(this.profile) ? [] : null);
    else this.hero.hush();

    if (this.timerBar) {
      this.limit = FB.TIMER[this.band] * 1000;
      this.t0 = this.time.now;
      this.timerBar.scaleX = 1;
      this.timerOn = true;
    }
  }

  update() {
    if (!this.timerOn) return;
    var left = Math.max(0, this.limit - (this.time.now - this.t0));
    this.timerBar.scaleX = left / this.limit;
    this.timerBar.setFillStyle(left < this.limit * 0.25 ? FB.C.orange : FB.C.yellow);
    if (left === 0) { this.timerOn = false; this.timeUp(); }
  }

  // about how long שאלולי needs to say a text (Leda speaks ~13 letters a second) + a breath
  talkMs(t) { return t.replace(/\s+/g, '').length * 80 + 1400; }
  // Goes on only after שאלולי has finished the whole explanation (at least minMs, a short breath after the last word).
  // Without sound the text-length estimate is the wait; a stuck voice never holds the game more than 30 s.
  afterTalk(minMs, estMs, texts, cb) {
    var self = this, t0 = this.time.now, quiet = 0;
    var ev = this.time.addEvent({ delay: 200, loop: true, callback: function () {
      var t = self.time.now - t0;
      quiet = FB.Audio.talking() ? 0 : quiet + 200;
      var V = FB.VOICE || {}, heard = FB.Audio.on && !FB.Audio.blocked && texts.every(function (s) { return !s || V[s]; });   // every sentence has a recording
      var done = t >= minMs && (heard ? quiet >= 900 && t >= 1200 : t >= estMs);
      if (done || t > 30000) { ev.remove(false); cb(); }
    } });
  }

  answer(it) {
    if (it.isReplay) {                                          // listen again
      if (this.busy) return;
      FB.Audio.hush(); FB.Sounds.play(this.qs[this.n].snd);
      this.tweens.add({ targets: it.obj, scale: 1.15, duration: 120, yoyo: true });
      return;
    }
    if (this.busy || it.disabled) return;
    if (this.lv.type === 'sound') FB.Sounds.stop();
    var self = this, q = this.qs[this.n];
    if (it.answer.right) {
      this.busy = true; this.timerOn = false;
      var pts = this.tries === 0 ? 100 : 50;
      if (this.timerBar) pts += Math.round(50 * this.timerBar.scaleX);
      if (this.tries === 0) this.firstTry++; else this.recovered++;
      this.addScore(pts);
      FB.Audio.sfx('correct');
      it.paint(FB.C.green);
      it.obj.add(FB.Icon(this, 'check', it.w / 2 - 40, -it.h / 2 + 40, 76));
      this.hero.cheer();
      this.scenery.reveal(); this.clearStage(q);
      var first = this.tries > 0 ? FB.pick(FB.AFTER_RETRY) : FB.pick(FB.PRAISE);
      var why = q.why && q.why.indexOf('נכון') !== 0 ? q.why : (q.why || '');
      this.hero.say(q.why && q.why.indexOf('נכון') === 0 ? q.why : first + (why ? ' ' + why : ''), 0,
        q.why && q.why.indexOf('נכון') === 0 ? [q.why] : [first, why]);
      this.floatPoints(it, '+' + pts);
      this.afterTalk(q.why ? 2600 : 1800, Math.max(q.why ? 4200 : 2200, this.talkMs(first + ' ' + why)), [first, why], function () { self.nextQ(); });   // let שאלולי finish
    } else {
      this.tries++;
      FB.Audio.sfx('wrong');
      it.shake(); it.paint(0x55557a, 0.55); it.disabled = true; it.blur();
      this.hero.think();
      var left = this.cards.filter(function (c) { return !c.disabled; });
      if (this.tries >= 2 || left.length === 1) { this.reveal(FB.pick(FB.SHOW)); return; }
      this.hero.say(FB.pick(FB.RETRY), 2400);
      this.focus.set(this.cards.indexOf(left[0]), true);
    }
  }

  reveal(msg) {
    var self = this, q = this.qs[this.n];
    this.busy = true; this.timerOn = false;
    var right = this.cards.filter(function (c) { return c.answer.right; })[0];
    this.cards.forEach(function (c) { if (c !== right) c.obj.setAlpha(0.35); });
    right.paint(FB.C.green); this.focus.set(this.cards.indexOf(right), true);
    right.obj.add(FB.Icon(this, 'check', right.w / 2 - 40, -right.h / 2 + 40, 76));
    this.scenery.reveal(); this.clearStage(q);
    this.hero.say(msg + (q.why ? ' ' + q.why : ''), 0, [msg, q.why]);
    this.afterTalk(q.why ? 3000 : 2200, Math.max(q.why ? 5200 : 3000, this.talkMs(msg + ' ' + (q.why || '')) + 1500), [msg, q.why], function () { self.nextQ(); });
  }

  // After the answer a real clip may appear (the animal that made the sound, the rainbow, the night sky): move the cards out of its way.
  clearStage(q) {
    if (!this.scenery.shown) return;
    var objs = this.cards.map(function (c) { return c.obj; });
    this.tweens.add({ targets: objs, alpha: 0, y: '+=60', delay: 900, duration: 500 });
  }

  timeUp() {
    if (this.busy) return;
    FB.Audio.sfx('wrong');
    this.reveal('נגמר הזמן! הנה התשובה.');
  }

  nextQ() {
    this.dots[this.n].setRadius(15);
    this.n++;
    if (this.n < this.qs.length) { this.show(); return; }
    FB.Audio.hush();
    if (this.sfx) this.sfx.stop(0.3);
    FB.go(this, 'Result', { world: this.worldId, level: this.levelIdx, score: this.score, firstTry: this.firstTry,
      recovered: this.recovered, total: this.qs.length });
  }

  addScore(pts) {
    var self = this, from = this.score;
    this.score += pts;
    this.tweens.addCounter({ from: from, to: this.score, duration: 500, onUpdate: function (tw) { self.scoreText.setText(String(Math.round(tw.getValue()))); } });
    this.tweens.add({ targets: this.scoreText, scale: 1.3, duration: 150, yoyo: true });
  }

  floatPoints(it, txt) {
    var t = FB.text(this, it.x, it.y - it.h / 2 - 20, txt, 64, FB.hex(FB.C.yellow), { stroke: FB.hex(FB.C.ink), strokeThickness: 10 });
    this.tweens.add({ targets: t, y: t.y - 110, alpha: 0, duration: 1200, ease: 'Quad.easeOut', onComplete: function () { t.destroy(); } });
  }

  askExit() {
    var self = this, wasOn = this.timerOn, pausedAt = this.time.now;
    this.timerOn = false;
    FB.Audio.hush();
    FB.Dialog(this, 'לצאת מהשלב?', [{ id: 'stay', label: 'להמשיך לשחק', color: FB.C.green }, { id: 'exit', label: 'לצאת', color: FB.C.violet }], function (id) {
      if (id === 'exit') { FB.go(self, 'Levels', { world: self.worldId }); return; }
      if (wasOn) { self.t0 += self.time.now - pausedAt; self.timerOn = true; }
    });
  }
};
