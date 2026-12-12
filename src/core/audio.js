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
  sfx: function (name) {
    if (!this.on || !this.ctx) return;
    var T = this.tone.bind(this);
    switch (name) {
      case 'move': T(880, 0, 0.06, 'triangle', 0.08); break;
      case 'edge': T(330, 0, 0.07, 'sine', 0.06); break;
      case 'select': T(660, 0, 0.08, 'triangle', 0.14); T(990, 0.07, 0.12, 'triangle', 0.14); break;
      case 'back': T(660, 0, 0.07, 'triangle', 0.1); T(440, 0.06, 0.1, 'triangle', 0.1); break;
      case 'correct': [523, 659, 784, 1046].forEach(function (f, i) { T(f, i * 0.08, 0.22, 'triangle', 0.16); }); break;
      case 'wrong': T(392, 0, 0.16, 'sine', 0.14); T(349, 0.14, 0.24, 'sine', 0.12); break;   // soft, never harsh
      case 'star': [1318, 1568, 2093].forEach(function (f, i) { T(f, i * 0.05, 0.25, 'sine', 0.1); }); break;
      case 'tick': T(1200, 0, 0.03, 'square', 0.03); break;
      case 'win': [523, 659, 784, 659, 784, 1046].forEach(function (f, i) { T(f, i * 0.11, 0.3, 'triangle', 0.15); }); break;
      case 'locked': T(300, 0, 0.12, 'sine', 0.1); T(300, 0.15, 0.12, 'sine', 0.1); break;
      case 'pop': this.noise(0.09, 0.35, 2400); T(1400, 0, 0.05, 'triangle', 0.08); T(700, 0.02, 0.08, 'sine', 0.06); break;   // a balloon bursting
    }
  },
  // ---- שאלולי's recorded voice (Gemini "Leda", same voice as the series) ----
  // FB.VOICE (assets/voice/manifest.js) maps each sentence to its file id.
  _el: null, _queue: [], _token: 0,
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
    function next() {
      if (token !== self._token || k >= ids.length) return;
      el.src = 'assets/voice/' + ids[k++] + '.mp3';
      el.onended = function () { setTimeout(next, 180); };
      var p = el.play();
      if (p && p.catch) p.catch(function () {});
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
    this._token++;
    if (this._el) { try { this._el.pause(); } catch (e) {} }
    try { window.speechSynthesis.cancel(); } catch (e) {}
  }
};
