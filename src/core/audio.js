// Original sound effects synthesized with WebAudio (no files, no licences) + optional Hebrew read-aloud.
FB.Audio = {
  ctx: null,
  on: true,
  unlock: function () {
    if (!this.ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
    }
    if (this.ctx.state === 'suspended') {
      var r = this.ctx.resume();
      if (r && r.then) r.then(function () { if (FB.Nature) FB.Nature.resumePending(); });
    } else if (FB.Nature && FB.Nature._pendingBed) FB.Nature.resumePending();
  },
  tone: function (freq, start, len, type, vol) {
    var c = this.ctx, t = c.currentTime + start;
    var o = c.createOscillator(), g = c.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol || 0.18, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g); g.connect(c.destination);
    o.start(t); o.stop(t + len + 0.05);
  },
  // short burst of filtered noise (balloon pop)
  noise: function (len, vol, freq) {
    var c = this.ctx, n = Math.floor(c.sampleRate * len), buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0);
    for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3);
    var src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    src.buffer = buf; f.type = 'bandpass'; f.frequency.value = freq || 2000; g.gain.value = vol || 0.3;
    src.connect(f); f.connect(g); g.connect(c.destination); src.start();
  },
  // soft brass-like note: sawtooth through a low-pass filter; slideTo bends the pitch, wobble adds a sad vibrato
  horn: function (freq, start, len, vol, slideTo, wobble) {
    var c = this.ctx, t = c.currentTime + start;
    var o = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.linearRampToValueAtTime(slideTo, t + len);
    if (wobble) {
      var l = c.createOscillator(), lg = c.createGain();
      l.frequency.value = 7; lg.gain.value = 9; l.connect(lg); lg.connect(o.frequency);
      l.start(t + len * 0.3); l.stop(t + len + 0.05);
    }
    f.type = 'lowpass'; f.frequency.value = 1400; f.Q.value = 2;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol || 0.1, t + 0.03);
    g.gain.setValueAtTime(vol || 0.1, t + len * 0.7);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(f); f.connect(g); g.connect(c.destination);
    o.start(t); o.stop(t + len + 0.05);
  },
  sfx: function (name) {
    if (!this.on || !this.ctx) return;
    var T = this.tone.bind(this), self = this;
    switch (name) {
      case 'move': T(880, 0, 0.06, 'triangle', 0.08); break;
      case 'edge': T(330, 0, 0.07, 'sine', 0.06); break;
      case 'select': T(660, 0, 0.08, 'triangle', 0.14); T(990, 0.07, 0.12, 'triangle', 0.14); break;
      case 'back': T(660, 0, 0.07, 'triangle', 0.1); T(440, 0.06, 0.1, 'triangle', 0.1); break;
      case 'correct':          // victory: quick rising fanfare, then a bright held chord with a sparkle on top
        [523, 659, 784].forEach(function (f, i) { T(f, i * 0.085, 0.16, 'triangle', 0.17); self.horn(f, i * 0.085, 0.14, 0.05); });
        [1046, 1318, 784].forEach(function (f) { T(f, 0.27, 0.6, 'triangle', 0.13); self.horn(f, 0.27, 0.55, 0.04); });
        [2093, 2637, 3136].forEach(function (f, i) { T(f, 0.34 + i * 0.06, 0.3, 'sine', 0.05); });
        break;
      case 'soft-wrong': T(392, 0, 0.16, 'sine', 0.14); T(349, 0.14, 0.24, 'sine', 0.12); break;   // gentle miss (memory game)
      case 'wrong':            // the funny "wah wah wah waaah" of a cartoon trombone: clearly a miss, never scary
        self.horn(392, 0, 0.2, 0.12, 380); self.horn(370, 0.24, 0.2, 0.12, 360); self.horn(349, 0.48, 0.2, 0.12, 340);
        self.horn(330, 0.72, 0.62, 0.13, 290, true);
        break;
      case 'star': [1318, 1568, 2093].forEach(function (f, i) { T(f, i * 0.05, 0.25, 'sine', 0.1); }); break;
      case 'tick': T(1200, 0, 0.03, 'square', 0.03); break;
      case 'win': [523, 659, 784, 659, 784, 1046].forEach(function (f, i) { T(f, i * 0.11, 0.3, 'triangle', 0.15); }); break;
      case 'locked': T(300, 0, 0.12, 'sine', 0.1); T(300, 0.15, 0.12, 'sine', 0.1); break;
      case 'pop': this.noise(0.09, 0.35, 2400); T(1400, 0, 0.05, 'triangle', 0.08); T(700, 0.02, 0.08, 'sine', 0.06); break;   // a balloon bursting
    }
  },
  // ---- שאלולי's recorded voice (Gemini "Leda", same voice as the series) ----
  // FB.VOICE (assets/voice/manifest.js) maps each sentence to its file id.
  _el: null, _queue: [], _token: 0, _talk: 0,
  // true while שאלולי is still speaking (a recorded line or the device voice)
  talking: function () {
    var tts = false;
    try { tts = 'speechSynthesis' in window && window.speechSynthesis.speaking; } catch (e) {}
    return this._talk === this._token && this._talk > 0 || tts;
  },
  voice: function (id) { this.playIds([id]); },
  // Plays sentences one after another; sentences without a recording are skipped.
  lines: function (texts) {
    var ids = [], V = FB.VOICE || {};
    for (var i = 0; i < texts.length; i++) if (texts[i] && V[texts[i]]) ids.push(V[texts[i]]);
    this.playIds(ids);
  },
  playIds: function (ids) {
    this.hush();
    if (!this.on || !ids.length) return;
    var self = this, token = ++this._token;
    if (!this._el) this._el = new Audio();
    var el = this._el;
    var k = 0;
    self._talk = token;
    function stop() { if (self._talk === token) self._talk = 0; }
    function next() {
      if (token !== self._token) return;
      if (k >= ids.length) { stop(); return; }
      el.src = 'assets/voice/' + ids[k++] + '.mp3';
      el.onended = function () { setTimeout(next, 180); };
      el.onerror = function () { setTimeout(next, 0); };
      var p = el.play();
      if (p && p.then) p.then(function () { self.blocked = false; }, function (e) {
        if (token !== self._token) return;                          // replaced by a newer line: fine
        self.blocked = true; stop();                                // sound blocked: nothing is being said
      });
    }
    next();
  },
  // Read-aloud for questions: the recorded voice when there is one, otherwise the device's Hebrew voice.
  speak: function (text) {
    var V = FB.VOICE || {};
    if (V[text]) { this.lines([text]); return; }
    this.tts(text);
  },
  read: function (texts) {
    var V = FB.VOICE || {}, all = true;
    for (var i = 0; i < texts.length; i++) if (!V[texts[i]]) all = false;
    if (all) this.lines(texts); else this.tts(texts.join('. '));
  },
  tts: function (text) {
    if (!('speechSynthesis' in window)) return;
    try {
      var voices = window.speechSynthesis.getVoices();
      var v = null;
      for (var i = 0; i < voices.length; i++) if (/^he|^iw/i.test(voices[i].lang)) { v = voices[i]; break; }
      if (!v) return;
      this.hush();
      var u = new SpeechSynthesisUtterance(text);
      u.voice = v; u.lang = v.lang; u.rate = 0.95; u.pitch = 1.15;
      window.speechSynthesis.speak(u);
    } catch (e) {}
  },
  hush: function () {
    this._token++; this._talk = 0;
    if (this._el) { try { this._el.pause(); } catch (e) {} }
    try { window.speechSynthesis.cancel(); } catch (e) {}
  }
};

// Calls cb only after שאלולי has finished speaking (at least minMs, and a short breath after the last word).
// texts = the sentences being said: when one has no recording (or sound is off/blocked) the estimate estMs is the wait.
// A stuck voice never holds the game more than 30 s.
FB.afterTalk = function (scene, minMs, estMs, texts, cb) {
  var t0 = scene.time.now, quiet = 0;
  var ev = scene.time.addEvent({ delay: 200, loop: true, callback: function () {
    var t = scene.time.now - t0;
    quiet = FB.Audio.talking() ? 0 : quiet + 200;
    var V = FB.VOICE || {}, heard = FB.Audio.on && !FB.Audio.blocked && texts.every(function (s) { return !s || V[s]; });
    var done = t >= minMs && (heard ? quiet >= 900 && t >= 1200 : t >= estMs);
    if (done || t > 30000) { ev.remove(false); cb(); }
  } });
  return ev;
};
// a reading-speed estimate for a sentence, in ms
FB.talkMs = function (t) { return String(t || '').replace(/\s+/g, '').length * 80 + 1400; };
