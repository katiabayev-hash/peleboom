// Modal dialog with remote-navigable buttons. While open it takes the remote; Back = first button.
FB.Dialog = function (scene, title, buttons, done, body) {
  var layer = scene.add.container(0, 0).setDepth(1000);
  var shade = scene.add.rectangle(FB.W / 2, FB.H / 2, FB.W, FB.H, FB.C.deep, 0.75);
  var panel = scene.add.graphics();
  panel.fillStyle(0xffffff, 1).fillRoundedRect(FB.W / 2 - 600, FB.H / 2 - 270, 1200, 540, 48);
  var t = FB.text(scene, FB.W / 2, FB.H / 2 - (body ? 190 : 120), title, 60, FB.hex(FB.C.ink));
  layer.add([shade, panel, t]);
  if (body) layer.add(FB.text(scene, FB.W / 2, FB.H / 2 - 60, body, 34, FB.hex(FB.C.ink), { fontStyle: '500', align: 'center', lineSpacing: 10 }));
  var items = buttons.map(function (b, i) {
    var x = FB.W / 2 + (buttons.length === 1 ? 0 : (i === 0 ? 240 : -240));   // first button on the right (RTL)
    var it = FB.Button(scene, x, FB.H / 2 + (body ? 140 : 90), b.label, { color: b.color, w: 420 });
    it.data = b.id;
    layer.add(it.obj);
    return it;
  });
  var prev = FB.Remote.handler;
  var focus;
  function close(id) {
    FB.Remote.set(prev);
    layer.destroy();
    done(id);
  }
  focus = new FB.Focus(items, { onSelect: function (it) { FB.Audio.sfx('select'); close(it.data); } }).bindPointer();
  FB.Remote.set(function (a) {
    if (a === 'BACK') { FB.Audio.sfx('back'); close(buttons[0].id); return; }
    focus.handle(a);
  });
  layer.setAlpha(0);
  scene.tweens.add({ targets: layer, alpha: 1, duration: 160 });
  return layer;
};
