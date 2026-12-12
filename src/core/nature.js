// Nature sounds, synthesized in code (original, no recordings, no licences): rain, drops, wind, volcano,
// thunder, waves, bubbles, birds, crickets, space hum, rocket whoosh, sun shimmer, rainbow magic, twinkle.
// FB.Nature.play('rain', {dur: 3, vol: 1}) -> handle with stop(); FB.Nature.ambient([...]) for a scene's sound bed.
FB.Nature = {
  _noise: null, _live: [], _bed: [], _pendingBed: null,
  ctx: function () { FB.Audio.unlock(); return FB.Audio.ctx; },
  noise: function (c) {
    if (this._noise) return this._noise;
    var len = c.sampleRate * 2, b = c.createBuffer(1, len, c.sampleRate), d = b.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    return (this._noise = b);
  },
  // building blocks
  _src: function (c) { var s = c.createBufferSource(); s.buffer = this.noise(c); s.loop = true; return s; },
  _filter: function (c, type, f, q) { var b = c.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q || 0.7; return b; },
  _gain: function (c, v) { var g = c.createGain(); g.gain.value = v; return g; },
  _env: function (g, t, peak, a, hold, r) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + a);
    g.gain.setValueAtTime(peak, t + a + hold);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + hold + r);
  },
  _tone: function (c, out, f, t, len, vol, type, f2) {
    var o = c.createOscillator(), g = c.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + len);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + Math.min(0.01, len / 4));
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g); g.connect(out); o.start(t); o.stop(t + len + 0.05);
  },
  // name -> builder(c, out, t, dur): starts the sound into `out`, returns nodes to stop
  SOUNDS: {
    rain: function (c, out, t, dur) {
      var n = FB.Nature, s = n._src(c), f = n._filter(c, 'bandpass', 2400, 0.5), g = n._gain(c, 0);
      n._env(g, t, 0.16, 0.6, Math.max(0.1, dur - 1.4), 0.8);
      s.connect(f); f.connect(g); g.connect(out); s.start(t); s.stop(t + dur + 0.1);
      for (var k = 0; k < dur * 18; k++) n._tone(c, out, 1800 + Math.random() * 2600, t + Math.random() * dur, 0.05, 0.03 + Math.random() * 0.04, 'sine', 900);
      return [s];
    },
    drops: function (c, out, t, dur) {
      var n = FB.Nature;
      for (var k = 0; k < Math.max(3, dur * 3); k++) { var tt = t + k * (0.28 + Math.random() * 0.25); if (tt > t + dur) break;
        n._tone(c, out, 1400 + Math.random() * 900, tt, 0.12, 0.16, 'sine', 600); }
      return [];
    },
    wind: function (c, out, t, dur) {
      var n = FB.Nature, s = n._src(c), f = n._filter(c, 'bandpass', 500, 1.2), g = n._gain(c, 0);
      var lfo = c.createOscillator(), lg = n._gain(c, 350); lfo.frequency.value = 0.25; lfo.connect(lg); lg.connect(f.frequency);
      n._env(g, t, 0.22, 0.8, Math.max(0.1, dur - 1.8), 1.0);
      s.connect(f); f.connect(g); g.connect(out); s.start(t); lfo.start(t); s.stop(t + dur + 0.1); lfo.stop(t + dur + 0.1);
      return [s, lfo];
    },
    volcano: function (c, out, t, dur) {
      var n = FB.Nature, s = n._src(c), f = n._filter(c, 'lowpass', 110, 1), g = n._gain(c, 0);
      n._env(g, t, 0.55, 0.5, Math.max(0.1, dur - 1.3), 0.8);
      s.connect(f); f.connect(g); g.connect(out); s.start(t); s.stop(t + dur + 0.1);
      n._tone(c, out, 70, t + 0.1, 0.9, 0.35, 'sine', 32);                         // boom
      for (var k = 0; k < dur * 10; k++) n._tone(c, out, 2500 + Math.random() * 3000, t + Math.random() * dur, 0.015, 0.03, 'square');   // crackle
      return [s];
    },
    thunder: function (c, out, t, dur) {
      var n = FB.Nature, s = n._src(c), f = n._filter(c, 'lowpass', 400, 0.8), g = n._gain(c, 0);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.7, t + 0.05); g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(1.5, dur));
      f.frequency.setValueAtTime(1200, t); f.frequency.exponentialRampToValueAtTime(90, t + Math.max(1.5, dur));
      s.connect(f); f.connect(g); g.connect(out); s.start(t); s.stop(t + dur + 0.1);
      return [s];
    },
    waves: function (c, out, t, dur) {
      var n = FB.Nature, s = n._src(c), f = n._filter(c, 'lowpass', 700, 0.6), g = n._gain(c, 0.02);
      var lfo = c.createOscillator(), lg = n._gain(c, 0.08); lfo.frequency.value = 0.18; lfo.connect(lg); lg.connect(g.gain);
      s.connect(f); f.connect(g); g.connect(out); s.start(t); lfo.start(t); s.stop(t + dur); lfo.stop(t + dur);
      return [s, lfo];
    },
    bubbles: function (c, out, t, dur) {
      var n = FB.Nature;
      for (var k = 0; k < dur * 6; k++) { var f0 = 300 + Math.random() * 500; n._tone(c, out, f0, t + Math.random() * dur, 0.09, 0.1, 'sine', f0 * 2.4); }
      return [];
    },
    birds: function (c, out, t, dur) {
      var n = FB.Nature;
      for (var k = 0; k < dur * 2; k++) { var tt = t + Math.random() * dur, base = 2600 + Math.random() * 1400;
        for (var j = 0; j < 3; j++) n._tone(c, out, base, tt + j * 0.09, 0.07, 0.05, 'sine', base * 1.35); }
      return [];
    },
    crickets: function (c, out, t, dur) {
      var n = FB.Nature;
      for (var k = 0; k < dur * 2.5; k++) { var tt = t + k * 0.4;
        for (var j = 0; j < 4; j++) n._tone(c, out, 4400, tt + j * 0.035, 0.025, 0.035, 'triangle'); }
      return [];
    },
    space: function (c, out, t, dur) {
      var n = FB.Nature, o1 = c.createOscillator(), o2 = c.createOscillator(), g = n._gain(c, 0);
      o1.frequency.value = 110; o2.frequency.value = 110.7; o1.type = o2.type = 'sine';
      n._env(g, t, 0.08, 0.8, Math.max(0.1, dur - 1.6), 0.8);
      o1.connect(g); o2.connect(g); g.connect(out); o1.start(t); o2.start(t); o1.stop(t + dur); o2.stop(t + dur);
      for (var k = 0; k < dur * 2; k++) n._tone(c, out, 1800 + Math.random() * 2400, t + Math.random() * dur, 0.4, 0.025, 'sine');
      return [o1, o2];
    },
    rocket: function (c, out, t, dur) {
      var n = FB.Nature, s = n._src(c), f = n._filter(c, 'bandpass', 300, 0.9), g = n._gain(c, 0);
      f.frequency.setValueAtTime(250, t); f.frequency.exponentialRampToValueAtTime(2200, t + dur * 0.6); f.frequency.exponentialRampToValueAtTime(400, t + dur);
      n._env(g, t, 0.25, dur * 0.4, 0.05, dur * 0.5);
      s.connect(f); f.connect(g); g.connect(out); s.start(t); s.stop(t + dur + 0.1);
      return [s];
    },
    sun: function (c, out, t, dur) {
      var n = FB.Nature;
      [392, 494, 587, 784].forEach(function (f, i) { n._tone(c, out, f, t + i * 0.06, Math.max(1.2, dur), 0.045, 'sine'); });
      return [];
    },
    rainbow: function (c, out, t) {
      var n = FB.Nature;
      [523, 587, 659, 784, 880, 1047, 1319].forEach(function (f, i) { n._tone(c, out, f, t + i * 0.09, 0.6, 0.07, 'sine'); });
      return [];
    },
    twinkle: function (c, out, t, dur) {
      var n = FB.Nature;
      for (var k = 0; k < Math.max(4, dur * 4); k++) n._tone(c, out, [1568, 1760, 2093, 2349][k % 4], t + k * 0.16, 0.35, 0.05, 'sine');
      return [];
    },
    fire: function (c, out, t, dur) {
      var n = FB.Nature, s = n._src(c), f = n._filter(c, 'lowpass', 500, 0.7), g = n._gain(c, 0);
      n._env(g, t, 0.08, 0.3, Math.max(0.1, dur - 0.8), 0.5);
      s.connect(f); f.connect(g); g.connect(out); s.start(t); s.stop(t + dur + 0.1);
      for (var k = 0; k < dur * 14; k++) n._tone(c, out, 1500 + Math.random() * 3500, t + Math.random() * dur, 0.012, 0.06, 'square');
      return [s];
    }
  },
  // Which sound goes with which picture (answers with an icon play it when they get focus).
  ICON: { cloud: 'rain', drop: 'drops', sun: 'sun', moon: 'crickets', star: 'twinkle', rainbow: 'rainbow', leaf: 'wind',
          prism: 'rainbow', planet: 'space', flask: 'bubbles',
          p_rain: 'rain', p_wind: 'wind', p_storm: 'thunder', p_volcano: 'volcano', p_wave: 'waves', p_sun: 'sun', p_rainbow: 'rainbow',
          p_snow: 'twinkle', p_fire: 'fire', p_drop: 'drops' },

  play: function (name, opt) {
    opt = opt || {};
    var c = this.ctx(); if (!c || !FB.Audio.on || !this.SOUNDS[name]) return null;
    var out = c.createGain(); out.gain.value = opt.vol === undefined ? 1 : opt.vol; out.connect(c.destination);
    var t = c.currentTime + 0.02, dur = opt.dur || 2.5;
    var nodes = this.SOUNDS[name](c, out, t, dur);
    var h = { out: out, nodes: nodes, stop: function (fade) {
      try { out.gain.setTargetAtTime(0.0001, c.currentTime, (fade || 0.25) / 3); } catch (e) {}
      setTimeout(function () { nodes.forEach(function (x) { try { x.stop(); } catch (e) {} }); try { out.disconnect(); } catch (e) {} }, (fade || 0.25) * 1000 + 100);
    } };
    this._live.push(h);
    var self = this;
    setTimeout(function () { var i = self._live.indexOf(h); if (i >= 0) self._live.splice(i, 1); }, (dur + 1) * 1000);
    return h;
  },
  // Short taste of an icon's sound (for focus on a picture answer).
  forIcon: function (icon) {
    var s = this.ICON[icon];
    if (!s) return;
    if (this._icon) this._icon.stop(0.15);
    this._icon = this.play(s, { dur: 1.4, vol: 0.7 });
  },
  // A scene's quiet sound bed: [{s:'waves', vol:.5}, {s:'volcano', every: 9, dur: 3, vol:.4}, ...]
  ambient: function (list) {
    this.stopAmbient();
    if (!FB.Audio.ctx || FB.Audio.ctx.state !== 'running') { this._pendingBed = list; return; }   // starts on the first key press
    var self = this;
    list.forEach(function (it) {
      if (it.every) {
        var fire = function () { self.play(it.s, { dur: it.dur || 2.5, vol: it.vol }); };
        var id = setInterval(fire, it.every * 1000);
        setTimeout(fire, (it.delay || 1.5) * 1000);
        self._bed.push({ stop: function () { clearInterval(id); } });
      } else {
        var loop = function () { var h = self.play(it.s, { dur: 30, vol: it.vol }); self._bed.push(h); };
        loop();
        var id2 = setInterval(loop, 29000);
        self._bed.push({ stop: function () { clearInterval(id2); } });
      }
    });
  },
  stopAmbient: function () {
    this._pendingBed = null;
    this._bed.forEach(function (h) { if (h) h.stop(0.6); });
    this._bed = [];
  },
  resumePending: function () { if (this._pendingBed) { var l = this._pendingBed; this._pendingBed = null; this.ambient(l); } }
};
