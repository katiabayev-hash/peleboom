// One global key listener -> remote actions -> the active scene's handler.
FB.Remote = {
  handler: null,
  _locked: false,
  _last: 0,
  init: function () {
    var self = this;
    window.addEventListener('keydown', function (e) {
      var a = FB.platform.action(e);
      if (!a) return;
      e.preventDefault();                       // stop Backspace / arrows from scrolling or navigating the page
      if (self._locked || !self.handler) return;
      var now = Date.now();
      if (e.repeat && now - self._last < 130) return;   // held arrow: steady repeat, not a flood
      self._last = now;
      FB.Audio.unlock();
      self.handler(a);
    }, true);
  },
  set: function (fn) { this.handler = fn; },
  lock: function (on) { this._locked = !!on; }
};
