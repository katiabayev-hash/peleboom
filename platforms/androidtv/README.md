# Android TV / Google TV (stage E)
A small native app (Kotlin) with a full-screen WebView that loads the game files from `assets/`:
- `AndroidManifest.xml`: `android.software.leanback` (required=false), `android.hardware.touchscreen` (required=false), LEANBACK_LAUNCHER intent, a 320x180 banner.
- WebView: `javaScriptEnabled`, `domStorageEnabled` (for the save), `mediaPlaybackRequiresUserGesture = false`.
- Back key: `onBackPressed` -> `webView.evaluateJavascript("window.dispatchEvent(new KeyboardEvent('keydown',{keyCode:4,key:'GoBack'}))")`.
- Exit bridge: `addJavascriptInterface(object { @JavascriptInterface fun exit() = finish() }, "PeleboomAndroid")`.
The game detects `window.PeleboomAndroid` and switches to the androidtv key map by itself.
