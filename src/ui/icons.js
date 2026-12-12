// Vector icons drawn in code (crisp at 1080p and 4K, no image files). Each returns a container centered on 0,0.
FB.Icon = function (scene, type, x, y, s, opt) {
  opt = opt || {};
  var c = scene.add.container(x, y);
  if (FB.PICS && FB.PICS[type]) {                    // a 3D picture (animals, nature) instead of a drawn icon
    if (scene.textures.exists('pic_' + type)) {
      var im = scene.add.image(0, 0, 'pic_' + type);
      im.setScale(s * 1.05 / Math.max(im.width, im.height));
      c.add(im);
    } else c.add(scene.add.circle(0, 0, s * 0.4, 0xffffff, 0.25));
    return c;
  }
  var g = scene.add.graphics();
  c.add(g);
  var C = FB.C, r = s / 2;
  function star(cx, cy, R, color) {
    var pts = [];
    for (var i = 0; i < 10; i++) {
      var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? R * 0.45 : R;
      pts.push(new Phaser.Geom.Point(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr));
    }
    g.fillStyle(color, 1).fillPoints(pts, true);
  }
  switch (type) {
    case 'speaker':
      g.fillStyle(0xffffff, 1);
      g.fillRect(-r * 0.75, -r * 0.25, r * 0.35, r * 0.5);
      g.fillTriangle(-r * 0.42, -r * 0.25, r * 0.05, -r * 0.7, r * 0.05, r * 0.7);
      g.fillTriangle(-r * 0.42, -r * 0.25, -r * 0.42, r * 0.25, r * 0.05, r * 0.7);
      g.lineStyle(s * 0.06, C.yellow, 1);
      [0.35, 0.6].forEach(function (k) { g.beginPath(); g.arc(r * 0.12, 0, r * k, -0.8, 0.8, false); g.strokePath(); });
      break;
    case 'sun':
      g.lineStyle(s * 0.07, C.orange, 1);
      for (var i = 0; i < 8; i++) {
        var a = i * Math.PI / 4;
        g.lineBetween(Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62, Math.cos(a) * r * 0.95, Math.sin(a) * r * 0.95);
      }
      g.fillStyle(C.yellow, 1).fillCircle(0, 0, r * 0.48);
      g.fillStyle(0xffffff, 0.35).fillCircle(-r * 0.15, -r * 0.15, r * 0.18);
      break;
    case 'moon': {
      var pts = [], R1 = r * 0.7, R2 = r * 0.58;
      for (var k = 0; k <= 24; k++) { var t = -Math.PI / 2 + k * Math.PI / 24 * 2; pts.push(new Phaser.Geom.Point(Math.cos(t) * R1, Math.sin(t) * R1)); }
      g.fillStyle(C.cream, 1).fillCircle(0, 0, R1);
      g.fillStyle(opt.bg !== undefined ? opt.bg : C.night, 1).fillCircle(r * 0.32, -r * 0.18, R2);
      star(r * 0.55, r * 0.45, r * 0.18, C.yellow);
      break; }
    case 'star': star(0, 0, r * 0.85, C.yellow); g.fillStyle(0xffffff, 0.35).fillCircle(-r * 0.12, -r * 0.2, r * 0.12); break;
    case 'cloud':
      g.fillStyle(0xffffff, 1);
      g.fillCircle(-r * 0.35, r * 0.1, r * 0.32).fillCircle(r * 0.05, -r * 0.12, r * 0.42).fillCircle(r * 0.42, r * 0.12, r * 0.3);
      g.fillRoundedRect(-r * 0.7, r * 0.05, r * 1.4, r * 0.38, r * 0.18);
      g.fillStyle(C.sky, 1).fillCircle(-r * 0.3, r * 0.72, r * 0.08).fillCircle(r * 0.1, r * 0.82, r * 0.08).fillCircle(r * 0.45, r * 0.7, r * 0.08);
      break;
    case 'drop':
      g.fillStyle(C.sky, 1).fillCircle(0, r * 0.2, r * 0.5);
      g.fillTriangle(-r * 0.43, r * 0.0, r * 0.43, r * 0.0, 0, -r * 0.85);
      g.fillStyle(0xffffff, 0.5).fillCircle(-r * 0.18, r * 0.12, r * 0.12);
      break;
    case 'rainbow': {
      var cols = [C.red, C.orange, C.yellow, C.green, C.sky, C.violet];
      for (var q = 0; q < cols.length; q++) {
        g.lineStyle(r * 0.12, cols[q], 1).beginPath();
        g.arc(0, r * 0.4, r * (0.9 - q * 0.12), Math.PI, 2 * Math.PI, false).strokePath();
      }
      break; }
    case 'swatch':
      g.fillStyle(0x000000, 0.2).fillCircle(4, 6, r * 0.8);
      g.fillStyle(0xffffff, 1).fillCircle(0, 0, r * 0.82);
      g.fillStyle(opt.color || C.sky, 1).fillCircle(0, 0, r * 0.7);
      g.fillStyle(0xffffff, 0.3).fillCircle(-r * 0.25, -r * 0.25, r * 0.2);
      break;
    case 'leaf':
      g.fillStyle(C.green, 1).fillEllipse(0, 0, s * 0.5, s * 0.9);
      g.lineStyle(s * 0.04, 0x1f7a3f, 1).lineBetween(0, -r * 0.8, 0, r * 0.95);
      for (var l = -2; l <= 2; l++) { g.lineBetween(0, l * r * 0.25, r * 0.3, l * r * 0.25 - r * 0.2); g.lineBetween(0, l * r * 0.25, -r * 0.3, l * r * 0.25 - r * 0.2); }
      c.setAngle(30);
      break;
    case 'planet':
      g.fillStyle(C.orange, 1).fillCircle(0, 0, r * 0.5);
      g.fillStyle(C.yellow, 0.6).fillEllipse(-r * 0.1, -r * 0.15, r * 0.6, r * 0.25);
      g.lineStyle(s * 0.06, C.cream, 1).strokeEllipse(0, 0, s * 0.95, s * 0.3);
      c.setAngle(-20);
      break;
    case 'flask':
      g.fillStyle(0xffffff, 0.9).fillRect(-r * 0.16, -r * 0.85, r * 0.32, r * 0.6);
      g.fillTriangle(-r * 0.16, -r * 0.3, r * 0.16, -r * 0.3, 0, -r * 0.3);
      g.fillPoints([new Phaser.Geom.Point(-r * 0.16, -r * 0.3), new Phaser.Geom.Point(r * 0.16, -r * 0.3),
        new Phaser.Geom.Point(r * 0.7, r * 0.75), new Phaser.Geom.Point(-r * 0.7, r * 0.75)], true);
      g.fillStyle(C.pink, 1).fillPoints([new Phaser.Geom.Point(-r * 0.45, r * 0.3), new Phaser.Geom.Point(r * 0.45, r * 0.3),
        new Phaser.Geom.Point(r * 0.66, r * 0.7), new Phaser.Geom.Point(-r * 0.66, r * 0.7)], true);
      g.fillStyle(0xffffff, 0.8).fillCircle(-r * 0.15, r * 0.45, r * 0.07).fillCircle(r * 0.2, r * 0.38, r * 0.05);
      break;
    case 'letters':
      c.add(FB.text(scene, 0, 0, 'א ב', s * 0.55, '#ffffff', { stroke: FB.hex(C.ink), strokeThickness: 8 }));
      break;
    case 'chest':
      g.fillStyle(0x8a4b22, 1).fillRoundedRect(-r * 0.8, -r * 0.2, r * 1.6, r * 0.9, 10);
      g.fillStyle(0xa8622f, 1).fillRoundedRect(-r * 0.8, -r * 0.65, r * 1.6, r * 0.5, { tl: 30, tr: 30, bl: 0, br: 0 });
      g.fillStyle(C.yellow, 1).fillRect(-r * 0.8, -r * 0.22, r * 1.6, r * 0.1).fillRoundedRect(-r * 0.14, -r * 0.3, r * 0.28, r * 0.36, 6);
      break;
    case 'magnifier':
      g.lineStyle(s * 0.12, C.ink, 1).lineBetween(r * 0.25, r * 0.25, r * 0.8, r * 0.8);
      g.lineStyle(s * 0.09, 0xffffff, 1).strokeCircle(-r * 0.15, -r * 0.15, r * 0.48);
      g.fillStyle(C.sky, 0.35).fillCircle(-r * 0.15, -r * 0.15, r * 0.44);
      break;
    case 'prism':
      g.lineStyle(s * 0.05, 0xffffff, 1).lineBetween(-r, r * 0.05, -r * 0.2, r * 0.05);
      [C.red, C.orange, C.yellow, C.green, C.sky, C.violet].forEach(function (col, i) {
        g.lineStyle(s * 0.035, col, 1).lineBetween(r * 0.2, 0, r * 0.95, -r * 0.35 + i * r * 0.14);
      });
      g.fillStyle(0xbfe8ff, 0.85).fillTriangle(-r * 0.45, r * 0.55, r * 0.45, r * 0.55, 0, -r * 0.6);
      g.lineStyle(s * 0.03, 0xffffff, 1).strokeTriangle(-r * 0.45, r * 0.55, r * 0.45, r * 0.55, 0, -r * 0.6);
      break;
    case 'clock':
      g.fillStyle(0xffffff, 1).fillCircle(0, 0, r * 0.8);
      g.lineStyle(s * 0.06, C.orange, 1).strokeCircle(0, 0, r * 0.8);
      g.lineStyle(s * 0.07, C.ink, 1).lineBetween(0, 0, 0, -r * 0.5).lineBetween(0, 0, r * 0.38, r * 0.1);
      break;
    case 'square': g.fillStyle(C.pink, 1).fillRoundedRect(-r * 0.6, -r * 0.6, r * 1.2, r * 1.2, 10); break;
    case 'triangle': g.fillStyle(C.green, 1).fillTriangle(-r * 0.7, r * 0.55, r * 0.7, r * 0.55, 0, -r * 0.7); break;
    case 'lock':
      g.lineStyle(s * 0.1, 0xdddddd, 1).beginPath().arc(0, -r * 0.1, r * 0.35, Math.PI, 2 * Math.PI).strokePath();
      g.fillStyle(C.yellow, 1).fillRoundedRect(-r * 0.55, -r * 0.1, r * 1.1, r * 0.8, 12);
      g.fillStyle(C.ink, 1).fillCircle(0, r * 0.25, r * 0.12);
      break;
    case 'check':
      g.fillStyle(C.green, 1).fillCircle(0, 0, r);
      g.lineStyle(s * 0.12, 0xffffff, 1).beginPath().moveTo(-r * 0.45, 0).lineTo(-r * 0.1, r * 0.35).lineTo(r * 0.5, -r * 0.35).strokePath();
      break;
    case 'heart':
      g.fillStyle(C.pink, 1).fillCircle(-r * 0.28, -r * 0.15, r * 0.36).fillCircle(r * 0.28, -r * 0.15, r * 0.36);
      g.fillTriangle(-r * 0.62, 0, r * 0.62, 0, 0, r * 0.7);
      break;
    case 'balloon':          // three balloons on strings
      [[-r * 0.38, -r * 0.12, C.red], [r * 0.38, -r * 0.18, C.yellow], [0, -r * 0.4, C.sky]].forEach(function (b) {
        g.lineStyle(s * 0.025, 0xffffff, 0.9).lineBetween(b[0], b[1] + r * 0.36, 0, r * 0.9);
        g.fillStyle(b[2], 1).fillEllipse(b[0], b[1], r * 0.62, r * 0.74);
        g.fillTriangle(b[0] - r * 0.06, b[1] + r * 0.4, b[0] + r * 0.06, b[1] + r * 0.4, b[0], b[1] + r * 0.33);
        g.fillStyle(0xffffff, 0.45).fillEllipse(b[0] - r * 0.1, b[1] - r * 0.14, r * 0.14, r * 0.22);
      });
      break;
  }
  return c;
};
