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
    if (FB.isTV && FB.platform.name === 'web') this.trapBack();
    // the page itself never scrolls (arrows, PageUp/Down, Space, the TV's own spatial navigation)
    window.addEventListener('scroll', function () { if (window.scrollX || window.scrollY) window.scrollTo(0, 0); });
  },
  // TV browsers often treat the remote's Back as "previous page" and leave the game. In TV mode we keep one extra
  // history entry: Back then lands here, becomes the game's BACK action, and the entry is put back.
  trapBack: function () {
    var self = this;
    if (!window.history || !history.pushState) return;
    try {
      history.pushState({ pb: 1 }, '');
      window.addEventListener('popstate', function () {
        history.pushState({ pb: 1 }, '');
        if (!self._locked && self.handler) { FB.Audio.unlock(); self.handler('BACK'); }
      });
    } catch (e) {}
  },
  set: function (fn) { this.handler = fn; },
  lock: function (on) { this._locked = !!on; }
};
