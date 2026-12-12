// Dance along with שאלולי: an original song (core/music.js) plays, שאלולי calls each move on the beat and shows it,
// the children copy it. Freeze game: when the music stops, everybody freezes. Tempo and length by age band.
// Everything follows the audio clock (FB.Music.pos), so the moves stay on the beat even on a slow TV.
FB.DanceScene = class extends Phaser.Scene {
  constructor() { super('Dance'); }
  create(data) {
    var self = this;
    this.worldId = data.world; this.levelIdx = data.level;
    this.w = FB.world(data.world); this.lv = this.w.levels[data.level];
    this.profile = FB.Save.profile();
    this.band = FB.band(this.profile);
    var B = FB.DANCE_BAND[this.band], song = FB.SONGS[this.lv.song];
    this.spb = 60 / B.bpm;
    this.bars = this.makePlan(song, B);
    this.cameras.main.fadeIn(250, 27, 15, 74);

    FB.BG.add(this, 'dance');
    this.partyLights();
    // stage floor
    var fl = this.add.graphics();
    fl.fillStyle(0x000000, 0.25).fillEllipse(620, 1010, 900, 120);

    FB.text(this, FB.W / 2, 70, this.lv.name, 52, '#ffffff', { stroke: FB.hex(FB.C.ink), strokeThickness: 10 });
    // שאלולי (the approved image as is, only moved)
    this.base = { x: 620, y: 1000 };
    this.img = this.add.image(this.base.x, this.base.y, 'shaalooli').setOrigin(0.5, 1);
    this.s = 680 / this.img.height;
    this.img.setScale(this.s);

    // the move: big label + "do like me"
    this.label = FB.text(this, 1380, 330, '', 104, FB.hex(FB.C.yellow), { stroke: FB.hex(FB.C.ink), strokeThickness: 16, wordWrap: { width: 900, useAdvancedWrap: true } });
    this.sub = FB.text(this, 1380, 470, '', 46, '#ffffff', { fontStyle: '700', stroke: FB.hex(FB.C.ink), strokeThickness: 8 });
    // the four beats of the bar
    this.dots = [];
    for (var i = 0; i < 4; i++) this.dots.push(this.add.circle(1380 + (1.5 - i) * 120, 600, 30, 0xffffff, 0.25));
    // progress along the song
    this.add.rectangle(FB.W / 2, 1050, 1500, 16, 0xffffff, 0.2);
    this.prog = this.add.rectangle(FB.W / 2 - 750, 1050, 1500, 16, FB.C.yellow).setOrigin(0, 0.5).setScale(0, 1);
    this.bubbleAt = { x: 1380, y: 800, w: 820 };

    this.lastBeat = -1; this.lastBar = -1; this.done = false;
    FB.Remote.set(function (a) {
      if (a === 'BACK') { FB.Audio.sfx('back'); self.leave('Levels', { world: self.worldId }); }
    });
    this.events.once('shutdown', function () { FB.Music.stop(); });
    this.time.delayedCall(400, function () { FB.Music.start({ key: song.key, lead: song.lead, sound: song.sound, plan: self.bars.map(function (b) { return b.part; }) }, B.bpm); });
  }

  // bars of the song: intro, then for each move a "call" bar (שאלולי says it) and the move bars; a chorus every three moves.
  makePlan(song, B) {
    var bars = [], n = 0, chorus = 0;
    bars.push({ part: 'intro', say: FB.DANCE_LINES.intro }, { part: 'intro' });
    for (var i = 0; i < B.moves; i++) {
      var id = song.moves[i % song.moves.length], m = FB.MOVES[id];
      if (m.anim === 'freeze') {
        bars.push({ part: 'call', move: id, say: m.call }, { part: 'move', move: 'shake', groove: true });
        bars.push({ part: 'freeze', move: id }, { part: 'freeze', move: id });
        bars.push({ part: 'chorus', say: FB.DANCE_LINES.unfreeze, groove: true });
        continue;
      }
      bars.push({ part: 'call', move: id, say: m.call });
      for (var k = 0; k < B.bars; k++) bars.push({ part: 'move', move: id, k: k });
      if (++n % 3 === 0 && i < B.moves - 1) {
        bars.push({ part: 'chorus', say: FB.DANCE_LINES.chorus[chorus++ % FB.DANCE_LINES.chorus.length], groove: true }, { part: 'chorus', groove: true });
      }
    }
    bars.push({ part: 'end', say: FB.DANCE_LINES.end });
    return bars;
  }

  update() {
    if (this.done) return;
    var b = FB.Music.pos();
    if (b < 0) { if (this.lastBar >= this.bars.length - 1) this.finish(); return; }   // the song has ended
    var beat = Math.floor(b), bar = Math.floor(b / 4);
    if (bar >= this.bars.length) { this.finish(); return; }
    if (bar !== this.lastBar) { this.lastBar = bar; this.onBar(bar); }
    if (beat !== this.lastBeat) { this.lastBeat = beat; this.onBeat(bar, beat % 4); }
    this.prog.setScale(Math.min(1, b / (this.bars.length * 4)), 1);
  }

  onBar(i) {
    var bar = this.bars[i], m = bar.move && FB.MOVES[bar.move];
    if (bar.say) {
      FB.Music.duck(this.spb * 3);
      FB.Audio.lines([bar.say]);
      this.say(bar.say, this.spb * 4 * 1000);
    }
    if (bar.part === 'call' && m) this.setLabel(m.label, m.anim === 'freeze' ? 'הקשיבו למוזיקה!' : 'עשו כמוני!');
    if (bar.part === 'freeze' && (i === 0 || this.bars[i - 1].part !== 'freeze')) this.freeze(true);
    if (bar.part !== 'freeze' && this.frozen) this.freeze(false);
    if (bar.part === 'chorus') this.setLabel('רוקדים חופשי!', 'זזים איך שבא לכם!');
    if (bar.part === 'end') { this.setLabel('כל הכבוד!', ''); this.party(); }
  }

  onBeat(i, k) {
    var bar = this.bars[i];
    this.dots.forEach(function (d, j) { d.setFillStyle(j === k ? FB.C.yellow : 0xffffff, j === k ? 1 : 0.25).setRadius(j === k ? 38 : 30); });
    this.pulse(k);
    if (bar.part === 'freeze' || bar.part === 'end') return;
    if (bar.part === 'move' && !bar.groove) this.move(FB.MOVES[bar.move].anim, (bar.k || 0) * 4 + k);
    else this.move(bar.part === 'move' ? 'shake' : 'groove', k);
    if (bar.part === 'chorus') this.confetti(8);
  }

  // ---- שאלולי's moves (one call per beat; t = beat number inside the move) ----
  move(anim, t) {
    var img = this.img, s = this.s, b = this.base, d = this.spb * 1000, tw = this.tweens;
    tw.killTweensOf(img);
    img.setPosition(b.x, b.y).setAngle(0).setScale(s);
    switch (anim) {
      case 'groove':                                   // easy bounce while listening
        tw.add({ targets: img, scaleY: s * 0.94, scaleX: s * 1.03, angle: t % 2 ? 4 : -4, duration: d * 0.25, yoyo: true, ease: 'Quad.easeOut' }); break;
      case 'jump':
        tw.add({ targets: img, y: b.y - 120, scaleY: s * 1.05, duration: d * 0.4, yoyo: true, ease: 'Quad.easeOut' }); break;
      case 'clap':
        tw.add({ targets: img, scaleX: s * 0.9, scaleY: s * 1.03, duration: d * 0.15, yoyo: true });
        this.clapBurst(); break;
      case 'spin':                                    // a full turn every two beats (flip, flip back) with a small hop
        tw.add({ targets: img, scaleX: t % 2 ? s : -s, duration: d * 0.45, ease: 'Sine.easeInOut' });
        img.setScale(t % 2 ? -s : s, s);
        tw.add({ targets: img, y: b.y - 40, duration: d * 0.22, yoyo: true }); break;
      case 'wave':
        tw.add({ targets: img, angle: t % 2 ? 12 : -12, duration: d * 0.45, yoyo: true, ease: 'Sine.easeInOut' }); break;
      case 'stomp':
        img.x = b.x + (t % 2 ? 30 : -30);
        tw.add({ targets: img, y: b.y + 18, scaleY: s * 0.92, duration: d * 0.12, yoyo: true });
        this.dust(img.x); break;
      case 'reach':
        tw.add({ targets: img, scaleY: s * (t % 2 ? 1 : 1.2), y: b.y - (t % 2 ? 0 : 40), duration: d * 0.45, yoyo: !!(t % 2), ease: 'Back.easeOut' }); break;
      case 'squat':
        tw.add({ targets: img, scaleY: s * (t % 2 ? 1 : 0.75), scaleX: s * (t % 2 ? 1 : 1.12), duration: d * 0.45, ease: 'Quad.easeOut' });
        if (t % 2) img.setScale(s * 1.12, s * 0.75); break;
      case 'shake':
        tw.add({ targets: img, x: { from: b.x - 18, to: b.x + 18 }, angle: { from: -5, to: 5 }, duration: d / 8, yoyo: true, repeat: 3 }); break;
      case 'sway':
        tw.add({ targets: img, x: b.x + (t % 2 ? 70 : -70), angle: t % 2 ? 9 : -9, duration: d * 0.9, ease: 'Sine.easeInOut' });
        img.x = b.x + (t % 2 ? -70 : 70); img.angle = t % 2 ? -9 : 9; break;
      case 'float':                                    // slow, weightless
        tw.add({ targets: img, y: b.y - (t % 2 ? 20 : 90), angle: t % 2 ? -3 : 3, duration: d * 0.95, ease: 'Sine.easeInOut' });
        img.y = b.y - (t % 2 ? 90 : 20); break;
      case 'star':
        tw.add({ targets: img, scaleX: s * (t % 2 ? 1 : 1.18), scaleY: s * (t % 2 ? 1 : 1.08), y: b.y - (t % 2 ? 0 : 60), duration: d * 0.35, ease: 'Back.easeOut' });
        if (!(t % 2)) this.sparkle(); break;
    }
  }

  freeze(on) {
    this.frozen = on;
    if (on) {
      this.tweens.killTweensOf(this.img);
      this.img.setTint(0xBFE9FF);
      this.setLabel('קופאים!', 'לא זזים... כמו פסל!');
      this.ice = this.add.rectangle(FB.W / 2, FB.H / 2, FB.W, FB.H, 0x9AD8FF, 0.18);
    } else {
      this.img.clearTint();
      if (this.ice) { this.ice.destroy(); this.ice = null; }
    }
  }

  setLabel(t, sub) {
    this.label.setText(t); this.sub.setText(sub || '');
    this.label.setScale(0.6).setAlpha(0);
    this.tweens.add({ targets: this.label, scale: 1, alpha: 1, duration: 260, ease: 'Back.easeOut' });
  }
  say(text, ms) {
    var self = this, at = this.bubbleAt;
    if (this.bubble) this.bubble.destroy();
    this.bubble = FB.Bubble(this, at.x, at.y, at.w, text, 'left', 0, 40);
    var c = this.bubble;
    this.time.delayedCall(ms, function () { if (self.bubble === c) { c.destroy(); self.bubble = null; } });
  }

  // ---- party effects ----
  partyLights() {
    var cols = [0xFF4FA3, 0x4FD1FF, 0xFFD23F, 0x7CFF6B, 0xB07CFF];
    this.spots = [];
    for (var i = 0; i < 5; i++) {
      var l = this.add.circle(200 + i * 380, 160 + (i % 2) * 90, 260, cols[i], 0.16).setBlendMode(Phaser.BlendModes.ADD);
      this.spots.push(l);
    }
  }
  pulse(k) {
    var self = this;
    this.spots.forEach(function (l, i) {
      var on = (i + k) % 2 === 0;
      l.setAlpha(on ? 0.34 : 0.1).setScale(on ? 1.15 : 1);
      self.tweens.add({ targets: l, alpha: 0.12, scale: 1, duration: self.spb * 900 });
    });
  }
  confetti(n) {
    var cols = [0xFF4FA3, 0x4FD1FF, 0xFFD23F, 0x7CFF6B, 0xffffff];
    for (var i = 0; i < n; i++) {
      var p = this.add.rectangle(Math.random() * FB.W, -20, 16, 26, cols[i % cols.length]).setAngle(Math.random() * 180);
      this.tweens.add({ targets: p, y: FB.H + 30, x: p.x + (Math.random() - 0.5) * 300, angle: p.angle + 360, duration: 2200 + Math.random() * 1200,
        onComplete: function (tw, t) { t[0].destroy(); } });
    }
  }
  clapBurst() {
    var x = this.base.x, y = this.base.y - 430;
    for (var i = 0; i < 6; i++) {
      var a = i * Math.PI / 3, l = this.add.rectangle(x, y, 8, 34, 0xFFF3A0).setAngle(a * 57.3 + 90);
      this.tweens.add({ targets: l, x: x + Math.cos(a) * 140, y: y + Math.sin(a) * 140, alpha: 0, duration: 380, onComplete: function (tw, t) { t[0].destroy(); } });
    }
  }
  dust(x) {
    for (var i = 0; i < 4; i++) {
      var p = this.add.circle(x + (i - 1.5) * 60, this.base.y - 10, 22, 0xffffff, 0.35);
      this.tweens.add({ targets: p, y: p.y - 40, x: p.x + (i - 1.5) * 40, scale: 1.8, alpha: 0, duration: 500, onComplete: function (tw, t) { t[0].destroy(); } });
    }
  }
  sparkle() {
    for (var i = 0; i < 5; i++) {
      var st = FB.Icon(this, 'star', this.base.x + (Math.random() - 0.5) * 500, this.base.y - 300 - Math.random() * 400, 40);
      this.tweens.add({ targets: st, scale: 0, angle: 180, duration: 700, onComplete: function (tw, t) { t[0].destroy(); } });
    }
  }
  party() {
    var self = this;
    this.confetti(40);
    this.tweens.killTweensOf(this.img);
    this.img.setPosition(this.base.x, this.base.y).setAngle(0).setScale(this.s);
    this.tweens.add({ targets: this.img, y: this.base.y - 90, duration: 260, yoyo: true, repeat: 3, ease: 'Quad.easeOut' });
    FB.Audio.sfx('win');
    this.time.delayedCall(1200, function () { self.confetti(30); });
  }

  finish() {
    if (this.done) return;
    this.done = true;
    var self = this;
    this.time.delayedCall(2600, function () {
      self.leave('Result', { world: self.worldId, level: self.levelIdx, score: 300, firstTry: 1, recovered: 0, total: 1, dance: true });
    });
  }
  leave(key, data) { this.done = true; FB.Music.stop(); FB.go(this, key, data); }
};
