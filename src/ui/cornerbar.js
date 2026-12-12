// Small round buttons in the top-left corner: home, sound on/off, full screen, for parents.
// FB.CornerBar(scene, ['sound', 'full', 'parents']) returns focusable items (Title adds them to its remote focus;
// on other screens they are for touch and mouse, the remote keeps Back).
FB.CornerBar = function (scene, kinds) {
  var S = 84, GAP = 22, X0 = 30 + S / 2, Y = 30 + S / 2;
  var canFull = !FB.isTV && !!(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen);
  kinds = kinds.filter(function (k) { return k !== 'full' || canFull; });
  var items = kinds.map(function (k, i) {
    var it = FB.Card(scene, X0 + i * (S + GAP), Y, S, S, { color: FB.C.deep, radius: S / 2 });
    it.obj.setDepth(900);
    it.data = 'corner:' + k; it.kind = k;
    it.g.lineStyle(4, 0xffffff, 0.55).strokeCircle(0, 0, S / 2 - 2);
    it.pic = scene.add.graphics();
    it.obj.add(it.pic);
    FB.CornerBar.draw(it);
    return it;
  });
  return items;
};
FB.CornerBar.draw = function (it) {
  var g = it.pic, w = 0xffffff, y = FB.C.yellow;
  g.clear();
  switch (it.kind) {
    case 'home':
      g.fillStyle(w, 1).fillTriangle(-24, -2, 24, -2, 0, -24).fillRect(-16, -4, 32, 26);
      g.fillStyle(FB.C.deep, 1).fillRect(-6, 8, 12, 14);
      break;
    case 'sound':
      g.fillStyle(w, 1).fillRect(-24, -9, 12, 18).fillTriangle(-14, -9, -14, 9, 4, 0);
      g.fillTriangle(-12, -10, 4, -22, 4, 22).fillTriangle(-12, -10, -12, 10, 4, 22);
      if (FB.Audio.on) {
        g.lineStyle(5, w, 1).beginPath().arc(6, 0, 10, -0.9, 0.9).strokePath();
        g.beginPath().arc(6, 0, 19, -0.9, 0.9).strokePath();
      } else {
        g.lineStyle(6, FB.C.pink, 1).beginPath().moveTo(10, -10).lineTo(26, 10).moveTo(26, -10).lineTo(10, 10).strokePath();
      }
      break;
    case 'full':
      var a = 22, b = 9, on = !!(document.fullscreenElement || document.webkitFullscreenElement);
      g.lineStyle(6, w, 1).beginPath();
      [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (s) {
        var cx = s[0] * (on ? 8 : a), cy = s[1] * (on ? 8 : a), k = on ? -1 : 1;   // corners out = enter, in = leave
        g.moveTo(cx - k * s[0] * b, cy).lineTo(cx, cy).lineTo(cx, cy - k * s[1] * b);
      });
      g.strokePath();
      if (on) g.fillStyle(y, 1).fillCircle(0, 0, 6);
      break;
    case 'parents':
      g.fillStyle(w, 1).fillCircle(-11, -12, 9).fillRoundedRect(-22, 0, 22, 22, 8);
      g.fillStyle(y, 1).fillCircle(13, -4, 7).fillRoundedRect(4, 6, 18, 16, 6);
      break;
  }
};
FB.CornerBar.fullscreen = function () {
  var d = document, de = d.documentElement;
  try {
    if (d.fullscreenElement || d.webkitFullscreenElement) (d.exitFullscreen || d.webkitExitFullscreen).call(d);
    else { var p = (de.requestFullscreen || de.webkitRequestFullscreen).call(de); if (p && p.catch) p.catch(function () {}); }
  } catch (e) {}
};
FB.CornerBar.setSound = function (on) {
  FB.Audio.on = on;
  try { localStorage.setItem('pb_sound', on ? '1' : '0'); } catch (e) {}
  if (!on) {
    FB.Audio.hush();
    if (FB.Nature) FB.Nature.stopAmbient();
    if (FB.Sounds) FB.Sounds.stop();
    if (FB.Music && FB.Music.out) FB.Music.out.gain.value = 0;
  } else if (FB.Music && FB.Music.out && FB.Music.song) FB.Music.out.gain.value = 0.55;
};
// The parents' corner: what the game is, and the way to the settings.
FB.CornerBar.parents = function (scene) {
  FB.Dialog(scene, 'להורים', [
    { id: 'close', label: 'סגירה', color: FB.C.purple },
    { id: 'profile', label: 'גיל והגדרות', color: FB.C.green }
  ], function (id) { if (id === 'profile') FB.go(scene, 'Profile', { next: 'Worlds' }); },
  'משחק מדע בעברית לגילאי 3 ומעלה, בלי פרסומות.\nההתקדמות נשמרת רק במכשיר הזה, ושום מידע לא נשלח.\nבגילאי 3 עד 5 שאלולי תמיד מקריא את השאלות.');
};
// Does what a corner button does. Returns true when it was one.
FB.CornerBar.act = function (scene, it) {
  if (!it || !it.kind || String(it.data).indexOf('corner:') !== 0) return false;
  FB.Audio.unlock();
  if (it.kind === 'sound') { var on = !FB.Audio.on; FB.CornerBar.setSound(on); if (on) FB.Audio.sfx('select'); }
  else FB.Audio.sfx('select');
  if (it.kind === 'home') FB.go(scene, 'Title');
  if (it.kind === 'full') { FB.CornerBar.fullscreen(); setTimeout(function () { FB.CornerBar.draw(it); }, 400); }
  if (it.kind === 'parents') FB.CornerBar.parents(scene);
  FB.CornerBar.draw(it);
  return true;
};
// For screens whose remote focus stays as it is: the buttons answer touch and mouse only.
FB.CornerBar.touch = function (scene, kinds) {
  var items = FB.CornerBar(scene, kinds);
  items.forEach(function (it) {
    it.obj.setInteractive(new Phaser.Geom.Rectangle(-it.w / 2, -it.h / 2, it.w, it.h), Phaser.Geom.Rectangle.Contains);
    it.obj.on('pointerover', function () { it.focus(); });
    it.obj.on('pointerout', function () { it.blur(); });
    it.obj.on('pointerup', function (p, lx, ly, ev) { if (ev && ev.stopPropagation) ev.stopPropagation(); FB.CornerBar.act(scene, it); });
  });
  return items;
};
