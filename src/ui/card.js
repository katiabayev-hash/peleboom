// A focusable card: rounded panel, optional icon, label and sub-label. Big yellow ring + lift when focused.
FB.Card = function (scene, x, y, w, h, o) {
  o = o || {};
  var r = o.radius || 36;
  var c = scene.add.container(x, y);
  var ring = scene.add.graphics();
  ring.lineStyle(12, FB.C.yellow, 1).strokeRoundedRect(-w / 2 - 12, -h / 2 - 12, w + 24, h + 24, r + 10);
  ring.lineStyle(4, 0xffffff, 0.9).strokeRoundedRect(-w / 2 - 4, -h / 2 - 4, w + 8, h + 8, r + 3);
  ring.setVisible(false);
  var g = scene.add.graphics();
  g.fillStyle(0x000000, 0.28).fillRoundedRect(-w / 2 + 6, -h / 2 + 14, w, h, r);
  g.fillStyle(o.color === undefined ? FB.C.purple : o.color, 1).fillRoundedRect(-w / 2, -h / 2, w, h, r);
  g.fillStyle(0xffffff, 0.14).fillRoundedRect(-w / 2 + 12, -h / 2 + 10, w - 24, h * 0.34, r * 0.7);
  c.add([ring, g]);

  var item = { obj: c, x: x, y: y, w: w, h: h, data: o.data, disabled: false, ring: ring, g: g };
  var hasText = o.label || o.sub;
  if (o.icon) {
    var iy = hasText ? -h * 0.14 : 0;
    item.icon = FB.Icon(scene, o.icon, 0, iy, o.iconSize || Math.min(w, h) * 0.45, o.iconOpt);
    c.add(item.icon);
  }
  if (o.label) {
    var ly = o.icon ? h * 0.27 : (o.sub ? -h * 0.1 : 0);
    item.label = FB.text(scene, 0, ly, o.label, o.labelSize || 44, '#ffffff',
      { stroke: '#00000055', strokeThickness: 6, wordWrap: { width: w - 50, useAdvancedWrap: true } });
    c.add(item.label);
  }
  if (o.sub) {
    item.sub = FB.text(scene, 0, (o.icon ? h * 0.40 : h * 0.18), o.sub, o.subSize || 30, '#fff4c2', { fontStyle: '700' });
    if (item.label) {    // a label that wrapped to two lines pushes the sub-label down
      var minY = item.label.y + item.label.height / 2 + item.sub.height / 2 + 2;
      if (item.sub.y < minY) { item.sub.y = minY; }
    }
    c.add(item.sub);
  }
  if (o.locked) {
    var shade = scene.add.graphics();
    shade.fillStyle(FB.C.deep, 0.55).fillRoundedRect(-w / 2, -h / 2, w, h, r);
    c.add(shade);
    c.add(FB.Icon(scene, 'lock', w / 2 - 60, -h / 2 + 60, 80));
  }

  var bob = null;
  item.focus = function () {
    ring.setVisible(true);
    scene.tweens.killTweensOf(c);
    scene.tweens.add({ targets: c, scale: 1.08, alpha: 1, duration: 140, ease: 'Back.easeOut' });
    bob = scene.tweens.add({ targets: c, y: y - 10, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut', delay: 140 });
    c.parentContainer ? null : scene.children.bringToTop(c);
  };
  item.blur = function () {
    ring.setVisible(false);
    if (bob) { bob.stop(); bob = null; }
    scene.tweens.killTweensOf(c);
    scene.tweens.add({ targets: c, scale: 1, y: y, duration: 120 });
  };
  item.shake = function () {
    scene.tweens.add({ targets: c, x: { from: x - 18, to: x }, duration: 70, repeat: 3, yoyo: true,
      onComplete: function () { c.x = x; } });
  };
  // Paints the panel a new color (green for right, dim for tried).
  item.paint = function (color, alpha) {
    g.clear();
    g.fillStyle(0x000000, 0.28).fillRoundedRect(-w / 2 + 6, -h / 2 + 14, w, h, r);
    g.fillStyle(color, 1).fillRoundedRect(-w / 2, -h / 2, w, h, r);
    g.fillStyle(0xffffff, 0.14).fillRoundedRect(-w / 2 + 12, -h / 2 + 10, w - 24, h * 0.34, r * 0.7);
    c.setAlpha(alpha === undefined ? 1 : alpha);
  };
  return item;
};

// Simple pill button (same focus behaviour), used on title / result / dialogs.
FB.Button = function (scene, x, y, label, o) {
  o = o || {};
  return FB.Card(scene, x, y, o.w || 420, o.h || 120, {
    color: o.color === undefined ? FB.C.orange : o.color, label: label, labelSize: o.size || 48, radius: 60, data: o.data,
    icon: o.icon, iconSize: o.iconSize
  });
};
