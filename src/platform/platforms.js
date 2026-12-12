// Platform layer: each TV OS gets its own key map, init and exit. The rest of the game only sees actions.
// Actions: UP DOWN LEFT RIGHT OK BACK
(function () {
  var BASE = { 37: 'LEFT', 38: 'UP', 39: 'RIGHT', 40: 'DOWN', 13: 'OK' };
  var BY_NAME = { ArrowLeft: 'LEFT', ArrowUp: 'UP', ArrowRight: 'RIGHT', ArrowDown: 'DOWN', Enter: 'OK',
                  Escape: 'BACK', Backspace: 'BACK', GoBack: 'BACK', BrowserBack: 'BACK', XF86Back: 'BACK' };

  function merge(extra) { var m = {}, k; for (k in BASE) m[k] = BASE[k]; for (k in extra) m[k] = extra[k]; return m; }

  var P = {
    web: {
      name: 'web',
      keys: merge({ 32: 'OK', 27: 'BACK', 8: 'BACK' }),
      init: function () {},
      exit: function () { /* a browser tab cannot close itself: stay on the title screen */ }
    },
    tizen: {   // Samsung: Back = 10009. Needs <tizen:privilege name="http://tizen.org/privilege/tv.inputdevice"/>
      name: 'tizen',
      keys: merge({ 10009: 'BACK' }),
      init: function () {
        try { ['MediaPlayPause', 'ColorF0Red', 'ColorF1Green', 'ColorF2Yellow', 'ColorF3Blue'].forEach(function (k) {
          window.tizen.tvinputdevice.registerKey(k); }); } catch (e) {}
      },
      exit: function () { try { window.tizen.application.getCurrentApplication().exit(); } catch (e) {} }
    },
    webos: {   // LG: Back = 461. appinfo.json sets disableBackHistoryAPI so we get the key ourselves.
      name: 'webos',
      keys: merge({ 461: 'BACK' }),
      init: function () {},
      exit: function () { if (window.webOS && window.webOS.platformBack) window.webOS.platformBack(); else window.close(); }
    },
    androidtv: {   // Android TV / Google TV: native WebView wrapper forwards BACK (keyCode 4) and exposes PeleboomAndroid.
      name: 'androidtv',
      keys: merge({ 4: 'BACK', 27: 'BACK' }),
      init: function () {},
      exit: function () { if (window.PeleboomAndroid && window.PeleboomAndroid.exit) window.PeleboomAndroid.exit(); }
    }
  };

  function detect() {
    var m = /[?&]platform=(\w+)/.exec(location.search);       // ?platform=tizen to test a key map in the browser
    if (m && P[m[1]]) return m[1];
    if (window.tizen) return 'tizen';
    if (window.webOS || window.PalmSystem) return 'webos';
    if (window.PeleboomAndroid) return 'androidtv';
    return 'web';
  }

  var p = P[detect()];
  p.action = function (e) {
    var a = p.keys[e.keyCode];
    if (!a && e.key) a = BY_NAME[e.key];
    return a || null;
  };
  FB.PLATFORMS = P;
  FB.platform = p;
})();
