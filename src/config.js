// Shared settings. Plain scripts on a global namespace (no build step, no ES modules) so old TV browsers run it.
// Syntax limit: ES2017. Do NOT use ?. or ?? anywhere (Chromium < 80 on many TVs).
var FB = window.FB = window.FB || {};

FB.W = 1920;
FB.H = 1080;
FB.SAFE = 96;            // ~5% overscan margin on TVs
FB.FONT = 'Rubik, Arial, sans-serif';

FB.C = {
  deep: 0x1B0F4A, night: 0x241466, purple: 0x4A2BB0, violet: 0x6C4BE0,
  mint: 0x5FD8C4, mintDark: 0x2FA897, cream: 0xFCEBCB,
  orange: 0xFF9A2E, yellow: 0xFFD23F, pink: 0xFF6FA8, sky: 0x48B4FF,
  green: 0x3FC26B, red: 0xF0524D, white: 0xFFFFFF, ink: 0x2A1A5E
};
FB.hex = function (n) { return '#' + ('000000' + n.toString(16)).slice(-6); };

// Hebrew text helper: right-to-left, centered by default.
FB.text = function (scene, x, y, str, size, color, extra) {
  var style = {
    fontFamily: FB.FONT, fontSize: size + 'px', fontStyle: '800',
    color: color || '#ffffff', align: 'center', rtl: /[\u0590-\u05FF]/.test(str)   // numbers alone ("3–5") stay left-to-right
  };
  if (extra) { for (var k in extra) style[k] = extra[k]; }
  var t = scene.add.text(x, y, str, style).setOrigin(0.5);
  return t;
};

// Fade to another scene (input locked during the fade).
FB.go = function (scene, key, data) {
  FB.Remote.lock(true);
  if (FB.Nature) FB.Nature.stopAmbient();
  if (FB.Sounds) FB.Sounds.stop();
  FB.Audio.hush();
  scene.cameras.main.fadeOut(220, 27, 15, 74);
  scene.cameras.main.once('camerafadeoutcomplete', function () {
    FB.Remote.lock(false);
    scene.scene.start(key, data || {});
  });
};

FB.shuffle = function (a) {
  a = a.slice();
  for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
  return a;
};
FB.pick = function (a) { return a[Math.floor(Math.random() * a.length)]; };
