// שאלולי – the guide. Uses the approved character image as is (no redesign); only moves it.
FB.Character = function (scene, x, y, height, opt) {
  opt = opt || {};
  var img = scene.add.image(x, y, 'shaalooli').setOrigin(0.5, 1);
  var s = height / img.height;
  img.setScale(s);
  var self = { img: img, x: x, y: y, s: s, bubble: null };
  var shadow = scene.add.ellipse(x, y - 6, img.displayWidth * 0.55, 34, 0x000000, 0.22);
  scene.children.moveBelow(shadow, img);

  var idle = scene.tweens.add({ targets: img, scaleY: s * 1.025, scaleX: s * 0.99, duration: 1100, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

  self.cheer = function () {
    scene.tweens.add({ targets: img, y: y - 70, duration: 220, yoyo: true, ease: 'Quad.easeOut', repeat: 1 });
    scene.tweens.add({ targets: img, angle: { from: -6, to: 6 }, duration: 110, yoyo: true, repeat: 3, onComplete: function () { img.angle = 0; } });
    for (var i = 0; i < 10; i++) {
      var st = FB.Icon(scene, 'star', x + (Math.random() - 0.5) * 200, y - height * 0.6, 34 + Math.random() * 20);
      scene.tweens.add({ targets: st, x: st.x + (Math.random() - 0.5) * 360, y: st.y - 120 - Math.random() * 200, alpha: 0, angle: 180,
        duration: 900 + Math.random() * 400, ease: 'Quad.easeOut', onComplete: function (tw, t) { t[0].destroy(); } });
    }
  };
  self.think = function () {   // gentle head tilt: encouraging, never sad or mocking
    scene.tweens.add({ targets: img, angle: -7, duration: 260, yoyo: true, hold: 500, ease: 'Sine.easeInOut' });
  };
  self.wave = function () {
    scene.tweens.add({ targets: img, angle: { from: -4, to: 4 }, duration: 260, yoyo: true, repeat: 2, onComplete: function () { img.angle = 0; } });
  };
  // Speech bubble (to the right of the character, or at opt.bubbleAt = {x, y, w}). Plays the recorded voice too:
  // voice = list of sentences to play (default: the text itself); a sentence without a recording stays silent.
  self.say = function (text, ms, voice) {
    self.hush();
    var at = opt.bubbleAt;
    var w = (at && at.w) || opt.bubbleWidth || 560;
    var bx = at ? at.x : x + img.displayWidth * 0.35 + w / 2;
    var by = at ? at.y : y - height * 0.82;
    var c = FB.Bubble(scene, bx, by, w, text, 'left', 0, opt.bubbleSize);
    self.bubble = c;
    if (!voice || voice.length) FB.Audio.lines(voice || [text]);   // voice = [] keeps the current audio (e.g. a question being read)
    if (ms) scene.time.delayedCall(ms, function () { if (self.bubble === c) self.hush(); });
    return c;
  };
  self.hush = function () {
    if (!self.bubble) return;
    var b = self.bubble; self.bubble = null;
    scene.tweens.add({ targets: b, alpha: 0, scale: 0.8, duration: 140, onComplete: function () { b.destroy(); } });
  };
  self.enter = function (fromX) {
    img.x = fromX; shadow.x = fromX;
    scene.tweens.add({ targets: [img, shadow], x: x, duration: 600, ease: 'Back.easeOut' });
  };
  return self;
};

// White speech bubble. tail: 'left' | 'right' | 'up' | 'down' (the side the speaker is on).
FB.Bubble = function (scene, bx, by, w, text, tail, ms, size) {
  var t = FB.text(scene, 0, 0, text, size || 40, FB.hex(FB.C.ink), { wordWrap: { width: w - 60, useAdvancedWrap: true }, fontStyle: '700' });
  var h = t.height + 56;
  var c = scene.add.container(bx, by).setDepth(500);
  var g = scene.add.graphics();
  g.fillStyle(0x000000, 0.2).fillRoundedRect(-w / 2 + 5, -h / 2 + 8, w, h, 34);
  g.fillStyle(0xffffff, 1).fillRoundedRect(-w / 2, -h / 2, w, h, 34);
  if (tail === 'left') g.fillTriangle(-w / 2 + 4, -h * 0.05, -w / 2 - 44, -h * 0.25, -w / 2 + 4, h * 0.25);
  if (tail === 'right') g.fillTriangle(w / 2 - 4, -h * 0.05, w / 2 + 44, -h * 0.25, w / 2 - 4, h * 0.25);
  if (tail === 'up') g.fillTriangle(-w * 0.25, -h / 2 + 4, -w * 0.38, -h / 2 - 44, -w * 0.08, -h / 2 + 4);
  if (tail === 'down') g.fillTriangle(-w * 0.25, h / 2 - 4, -w * 0.38, h / 2 + 44, -w * 0.08, h / 2 - 4);
  c.add([g, t]);
  c.setScale(0.6).setAlpha(0);
  scene.tweens.add({ targets: c, scale: 1, alpha: 1, duration: 180, ease: 'Back.easeOut' });
  if (ms) scene.time.delayedCall(ms, function () {
    scene.tweens.add({ targets: c, alpha: 0, scale: 0.8, duration: 160, onComplete: function () { c.destroy(); } });
  });
  return c;
};
