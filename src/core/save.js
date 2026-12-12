// Local save (no accounts, nothing leaves the device).
FB.Save = {
  KEY: 'pelaboom.game.v1',
  data: null,
  load: function () {
    var d = null;
    try { d = JSON.parse(localStorage.getItem(this.KEY)); } catch (e) {}
    this.data = d || { profile: null, progress: {}, achievements: {} };
    return this.data;
  },
  write: function () { try { localStorage.setItem(this.KEY, JSON.stringify(this.data)); } catch (e) {} },
  profile: function () { return this.data.profile; },
  setProfile: function (p) { this.data.profile = p; this.write(); },
  level: function (world, i) { var w = this.data.progress[world]; return (w && w[i]) || null; },
  unlocked: function (world, i) { return i === 0 || !!this.level(world, i - 1); },
  // Keeps the best result. Returns {newBest}
  setResult: function (world, i, stars, score) {
    var w = this.data.progress[world] = this.data.progress[world] || {};
    var old = w[i];
    w[i] = { stars: Math.max(stars, old ? old.stars : 0), best: Math.max(score, old ? old.best : 0) };
    this.write();
    return { newBest: !old || score > old.best };
  },
  totalStars: function () {
    var n = 0, p = this.data.progress;
    for (var w in p) for (var i in p[w]) n += p[w][i].stars;
    return n;
  },
  // Returns true when the achievement is new.
  award: function (id) {
    if (this.data.achievements[id]) return false;
    this.data.achievements[id] = Date.now(); this.write();
    return true;
  }
};

// Ages and difficulty. Effective band = age +/- difficulty (the child is not boxed in by birth year).
FB.AGES = [
  { id: 'little', range: '3–5', name: 'קטנטנים', icon: 'star' },
  { id: 'kids', range: '6–8', name: 'חוקרים צעירים', icon: 'magnifier' },
  { id: 'big', range: '9–12', name: 'חוקרים', icon: 'flask' },
  { id: 'pro', range: '13+', name: 'מומחים', icon: 'planet' }
];
FB.DIFFS = [{ id: 0, name: 'קל' }, { id: 1, name: 'רגיל' }, { id: 2, name: 'אתגר' }];
// Read-aloud: always on for ages 3-5 (they cannot read yet), a choice for older players
FB.readAloud = function (profile) { return !!profile && (profile.age === 'little' || !!profile.read); };
FB.band = function (profile) {
  var a = 0;
  for (var i = 0; i < FB.AGES.length; i++) if (FB.AGES[i].id === profile.age) a = i;
  var b = Math.max(0, Math.min(FB.AGES.length - 1, a + profile.diff - 1));
  return FB.AGES[b].id;
};

FB.ACH = {
  first: { name: 'חוקרים ראשונים', desc: 'סיימתם את השלב הראשון' },
  three: { name: 'שלושה כוכבים', desc: 'שלב מושלם!' },
  nevergiveup: { name: 'לא ויתרנו!', desc: 'טעיתם, ניסיתם שוב והצלחתם' },
  skyexpert: { name: 'מומחי השמיים', desc: 'סיימתם את כל שלבי עולם המדע' }
};
