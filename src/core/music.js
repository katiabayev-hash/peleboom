// Original dance music, played live with WebAudio (no files, no licences): drums, bass, chords and a catchy lead hook.
// The song follows the audio clock; scenes ask FB.Music.pos() for the current beat, so moves stay exactly on the beat.
// Usage: FB.Music.start(song, bpm); ... FB.Music.pos() -> beat number (float, -1 before the first beat); FB.Music.stop();
// song = { key: semitones from C, lead: hook index, sound: 'pop'|'bounce'|'space', plan: [ 'intro'|'call'|'move'|'chorus'|'freeze'|'end' per bar ] }
FB.Music = {
  // I-V-vi-IV in C (C G Am F): bright and familiar, but the melodies below are our own.
  CHORDS: [[0, 4, 7], [7, 11, 14], [9, 12, 16], [5, 9, 12]],
  BASS: [0, 7, 9, 5],
  // Lead hooks: one bar = 8 eighth notes, semitones above C5 (null = rest). Four bars each.
  HOOKS: [
    [[4, 7, 9, 7, 4, 2, 0, 2], [2, 7, 7, 9, 7, 4, 2, null], [4, 9, 9, 12, 9, 7, 4, 7], [5, 9, 7, 5, 4, 2, 0, null]],
    [[0, null, 0, 4, 7, null, 4, 7], [11, null, 7, null, 2, 4, 7, null], [9, 9, 7, 4, 9, 9, 12, null], [9, 7, 5, 4, 2, null, 0, null]],
    [[7, 12, 7, 4, 7, 12, 14, 12], [11, 7, 11, 14, 11, 7, 2, null], [9, 12, 16, 12, 9, 12, 16, 19], [17, 16, 12, 9, 5, 9, 12, null]]
  ],
  ctx: null, out: null, timer: null, song: null,

  start: function (song, bpm) {
    this.stop();
    FB.Audio.unlock();
    var c = FB.Audio.ctx; if (!c) return;
    this.ctx = c; this.song = song; this.spb = 60 / bpm;
    var comp = c.createDynamicsCompressor();
    this.out = c.createGain(); this.out.gain.value = FB.Audio.on ? 0.55 : 0;
    this.out.connect(comp); comp.connect(c.destination);
    this.noise = this.noiseBuf();
    this.t0 = c.currentTime + 0.25;          // beat 0
    this.next = 0;                            // next eighth note to schedule
    var self = this;
    this.timer = setInterval(function () { self.tick(); }, 25);
    this.tick();
  },
  stop: function () {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
    if (this.out) {
      var g = this.out, c = this.ctx;
      g.gain.setTargetAtTime(0, c.currentTime, 0.08);
      setTimeout(function () { try { g.disconnect(); } catch (e) {} }, 600);
    }
    this.out = null; this.song = null;
  },
  playing: function () { return !!this.timer; },
  // current beat (float); -1 before the song starts
  pos: function () {
    if (!this.ctx || !this.timer) return -1;
    return (this.ctx.currentTime - this.t0) / this.spb;
  },
  // music softer while שאלולי calls the next move
  duck: function (secs) {
    if (!this.out) return;
    var g = this.out.gain, t = this.ctx.currentTime;
    g.cancelScheduledValues(t); g.setTargetAtTime(0.28, t, 0.05); g.setTargetAtTime(0.55, t + (secs || 1.4), 0.2);
  },

  tick: function () {
    var c = this.ctx, ahead = c.currentTime + 0.12, e8 = this.spb / 2;
    while (this.t0 + this.next * e8 < ahead) {
      var n = this.next, bar = Math.floor(n / 8), part = this.song.plan[bar];
      if (part === undefined) { var self = this; setTimeout(function () { self.stop(); }, 800); this.timer && clearInterval(this.timer); this.timer = null; return; }
      this.note(n, this.t0 + n * e8, bar, n % 8, part);
      this.next++;
    }
  },
  // one eighth note of the arrangement
  note: function (n, t, bar, e, part) {
    if (part === 'freeze') return;                                   // the music stops: everybody freezes!
    var s = this.song, k = s.key || 0, ch = bar % 4, beat = e / 2;
    var full = part === 'move' || part === 'chorus', end = part === 'end';
    if (end) { if (e === 0) { this.kick(t); this.clap(t, 0.2); this.chord(0, t, this.spb * 4, k, 0.09); this.lead(this.hz(84 + k), t, this.spb * 3, 0.1); } return; }
    // drums
    if (e % 2 === 0) {
      if (beat === 0 || beat === 2 || (s.sound === 'bounce' && beat === 3 && part !== 'intro')) this.kick(t);
      if ((beat === 1 || beat === 3) && part !== 'intro') this.clap(t, s.sound === 'space' ? 0.16 : 0.24);
    }
    if (part !== 'intro' || bar % 2) this.hat(t, e % 2 ? 0.05 : 0.08);
    if (part === 'chorus' && e % 2) this.hat(t + this.spb / 4, 0.035);
    // bass: root on the beat, octave bounce on the off-beat
    var root = 36 + k + this.BASS[ch];
    if (e % 2 === 0 || s.sound === 'bounce') this.bass(this.hz(root + (e % 4 === 3 ? 12 : 0)), t, this.spb * 0.45);
    // chords: short stabs on the off-beats (makes it bounce)
    if (e % 2 === 1 && part !== 'intro') this.chord(ch, t, this.spb * 0.35, k, full ? 0.05 : 0.035);
    // lead hook on chorus (and softly during moves); arpeggio for the space song
    var hook = this.HOOKS[s.lead || 0][ch][e];
    if (part === 'chorus' && hook !== null) this.lead(this.hz(72 + k + hook), t, this.spb * 0.42, 0.11);
    else if ((part === 'move' || part === 'call') && hook !== null && e % 2 === 0) this.lead(this.hz(72 + k + hook), t, this.spb * 0.3, s.sound === 'space' ? 0.06 : 0.045);
    if (s.sound === 'space' && part !== 'intro') this.pluck(this.hz(60 + k + this.CHORDS[ch][e % 3] + (e > 3 ? 12 : 0)), t, 0.035);
  },

  hz: function (midi) { return 440 * Math.pow(2, (midi - 69) / 12); },
  env: function (g, t, vol, len, attack) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + (attack || 0.008));
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  },
  osc: function (type, f, t, len, vol, attack, filter) {
    var c = this.ctx, o = c.createOscillator(), g = c.createGain(), node = o;
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (filter) { var lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = filter; o.connect(lp); node = lp; }
    this.env(g, t, vol, len, attack);
    node.connect(g); g.connect(this.out);
    o.start(t); o.stop(t + len + 0.05);
    return o;
  },
  kick: function (t) {
    var o = this.osc('sine', 150, t, 0.32, 0.9, 0.003);
    o.frequency.exponentialRampToValueAtTime(45, t + 0.12);
  },
  noiseBuf: function () {
    var c = this.ctx, b = c.createBuffer(1, c.sampleRate * 0.5, c.sampleRate), d = b.getChannelData(0);
    for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return b;
  },
  hit: function (t, len, vol, type, freq, q) {
    var c = this.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.noise; f.type = type; f.frequency.value = freq; if (q) f.Q.value = q;
    this.env(g, t, vol, len, 0.002);
    s.connect(f); f.connect(g); g.connect(this.out);
    s.start(t); s.stop(t + len + 0.05);
  },
  clap: function (t, vol) {                       // hand clap: three quick noise bursts
    this.hit(t, 0.14, vol, 'bandpass', 1400, 1.2);
    this.hit(t + 0.012, 0.12, vol * 0.7, 'bandpass', 1100, 1.2);
    this.hit(t + 0.024, 0.18, vol * 0.6, 'bandpass', 1600, 1.2);
  },
  hat: function (t, vol) { this.hit(t, 0.05, vol, 'highpass', 8000); },
  bass: function (f, t, len) { this.osc('sawtooth', f, t, len, 0.22, 0.01, 420); this.osc('sine', f, t, len, 0.25, 0.01); },
  chord: function (ch, t, len, k, vol) {
    var self = this;
    this.CHORDS[ch].forEach(function (s) { self.osc('square', self.hz(60 + k + s), t, len, vol, 0.01, 2200); });
  },
  lead: function (f, t, len, vol) {
    this.osc('triangle', f, t, len, vol, 0.01);
    this.osc('square', f * 2, t, len * 0.6, vol * 0.18, 0.01, 3000);
  },
  pluck: function (f, t, vol) { this.osc('triangle', f, t, 0.18, vol, 0.004); }
};
