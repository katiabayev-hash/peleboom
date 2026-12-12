// Spatial focus: arrows move to the nearest item in that direction, by on-screen position.
// An item is any object with x, y, focus(), blur() and optional disabled / select().
FB.Focus = function (items, opts) {
  this.items = items;
  this.opts = opts || {};
  this.i = -1;
  this.set(this.opts.start || 0, true);
};
FB.Focus.prototype.current = function () { return this.items[this.i]; };
FB.Focus.prototype.set = function (i, silent) {
  if (i === this.i || !this.items[i]) return;
  var old = this.items[this.i];
  if (old) old.blur();
  this.i = i;
  this.items[i].focus();
  if (!silent) FB.Audio.sfx('move');
  if (this.opts.onChange) this.opts.onChange(this.items[i], i);
};
FB.Focus.prototype.move = function (dir) {
  var v = { LEFT: [-1, 0], RIGHT: [1, 0], UP: [0, -1], DOWN: [0, 1] }[dir];
  var c = this.current(), best = -1, bestScore = Infinity;
  for (var j = 0; j < this.items.length; j++) {
    var it = this.items[j];
    if (j === this.i || it.disabled) continue;
    var dx = it.x - c.x, dy = it.y - c.y;
    var along = dx * v[0] + dy * v[1];
    if (along <= 10) continue;
    var side = Math.abs(dx * v[1] - dy * v[0]);
    var score = along + side * 2.5;
    if (score < bestScore) { bestScore = score; best = j; }
  }
  if (best >= 0) this.set(best);
  else FB.Audio.sfx('edge');
  return best >= 0;
};
FB.Focus.prototype.firstEnabled = function () {
  for (var j = 0; j < this.items.length; j++) if (!this.items[j].disabled) return j;
  return -1;
};
// Returns true when the action was used.
FB.Focus.prototype.handle = function (a) {
  if (a === 'OK') { var c = this.current(); if (c && this.opts.onSelect) this.opts.onSelect(c, this.i); return true; }
  if (a === 'UP' || a === 'DOWN' || a === 'LEFT' || a === 'RIGHT') { this.move(a); return true; }
  return false;
};
// Mouse / touch support for testing on a computer (the remote is the main input).
FB.Focus.prototype.bindPointer = function () {
  var self = this;
  this.items.forEach(function (it, j) {
    if (!it.obj || !it.w) return;
    it.obj.setInteractive(new Phaser.Geom.Rectangle(-it.w / 2, -it.h / 2, it.w, it.h), Phaser.Geom.Rectangle.Contains);
    it.obj.on('pointerover', function () { if (!it.disabled) self.set(j); });
    it.obj.on('pointerup', function () {
      if (it.disabled) return;
      FB.Audio.unlock(); self.set(j, true); self.handle('OK');
    });
  });
  return this;
};
