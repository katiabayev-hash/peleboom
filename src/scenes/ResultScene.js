// Success screen: stars, score, new achievements, an empowering line, and what next.
FB.ResultScene = class extends Phaser.Scene {
  constructor() { super('Result'); }
  create(d) {
    var self = this;
    var w = FB.world(d.world), lv = w.levels[d.level];
    var ratio = d.firstTry / d.total;
    var stars = ratio >= 0.9 ? 3 : ratio >= 0.6 ? 2 : 1;            // finishing always earns a star
    FB.Save.setResult(d.world, d.level, stars, d.score);

    var fresh = [];
    if (FB.Save.award('first')) fresh.push('first');
    if (stars === 3 && FB.Save.award('three')) fresh.push('three');
    if (d.recovered > 0 && FB.Save.award('nevergiveup')) fresh.push('nevergiveup');
    var all = w.levels.every(function (l, i) { return FB.Save.level(w.id, i); });
    if (all && w.id === 'science' && FB.Save.award('skyexpert')) fresh.push('skyexpert');   // this badge is for the science world only

    this.cameras.main.fadeIn(300, 27, 15, 74);
    FB.BG.add(this, 'result', 60);
    FB.Audio.sfx('win');

    FB.text(this, 1100, 130, stars === 3 ? 'מושלם!' : 'כל הכבוד!', 96, FB.hex(FB.C.yellow), { stroke: FB.hex(FB.C.ink), strokeThickness: 14 });
    FB.text(this, 1100, 225, 'סיימתם את "' + lv.name + '"', 40, '#ffffff', { fontStyle: '700' });

    for (var s = 0; s < 3; s++) {
      (function (s) {
        var x = 1100 + (1 - s) * 220, y = s === 1 ? 360 : 390;
        FB.Icon(self, 'star', x, y, 190).setAlpha(0.2);
        if (s < stars) {
          var st = FB.Icon(self, 'star', x, y, 190).setScale(0).setAngle(-90);
          self.tweens.add({ targets: st, scale: 1, angle: 0, duration: 420, delay: 500 + s * 380, ease: 'Back.easeOut',
            onStart: function () { FB.Audio.sfx('star'); } });
        }
      })(s);
    }
    var scoreT = FB.text(this, 1100, 540, 'ניקוד: 0', 60, '#ffffff');
    this.tweens.addCounter({ from: 0, to: d.score, duration: 1200, delay: 400,
      onUpdate: function (tw) { scoreT.setText('ניקוד: ' + Math.round(tw.getValue())); } });
    if (d.memory) FB.text(this, 1100, 615, 'מצאתם ' + d.memory.pairs + ' זוגות ב-' + d.memory.tries + ' ניסיונות', 36, '#fff4c2', { fontStyle: '700' });
    else if (d.maze) FB.text(this, 1100, 615, (d.maze.treasure ? 'מצאתם את האוצר ב-' : 'הגעתם לכוכב ב-') + d.maze.steps + ' צעדים (הדרך הקצרה: ' + d.maze.best + ')', 36, '#fff4c2', { fontStyle: '700' });
    else if (d.body) FB.text(this, 1100, 615, 'מצאתם ' + d.body.found + ' חלקים בגוף, ' + d.firstTry + ' מתוך ' + d.total + ' בלי טעות', 36, '#fff4c2', { fontStyle: '700' });
    else if (d.balloon) FB.text(this, 1100, 615, 'פוצצתם ' + d.balloon.popped + ' בלונים, ' + d.firstTry + ' מתוך ' + d.total + ' סיבובים בלי טעות', 36, '#fff4c2', { fontStyle: '700' });
    else if (!d.dance) FB.text(this, 1100, 615, d.firstTry + ' מתוך ' + d.total + ' בניסיון הראשון', 36, '#fff4c2', { fontStyle: '700' });

    fresh.forEach(function (id, i) {
      var y = 700 + i * 70;
      var b = self.add.container(1100, y);
      var g = self.add.graphics();
      g.fillStyle(0xffffff, 0.95).fillRoundedRect(-520, -30, 1040, 60, 30);
      b.add([g, FB.Icon(self, 'heart', 480, 0, 46), FB.text(self, 0, 2, 'הישג חדש: ' + FB.ACH[id].name + ' – ' + FB.ACH[id].desc, 30, FB.hex(FB.C.ink), { fontStyle: '700' })]);
      b.setScale(0); self.tweens.add({ targets: b, scale: 1, delay: 1700 + i * 300, duration: 300, ease: 'Back.easeOut' });
    });

    var by = 960;
    var items = [];
    var hasNext = d.level + 1 < w.levels.length;
    if (hasNext) items.push(FB.Button(this, 1500, by, 'לשלב הבא', { w: 400, color: FB.C.green, data: 'next' }));
    items.push(FB.Button(this, hasNext ? 1070 : 1350, by, 'עוד פעם', { w: 360, color: FB.C.orange, data: 'again' }));
    items.push(FB.Button(this, hasNext ? 660 : 900, by, 'לעולמות', { w: 360, color: FB.C.violet, data: 'worlds' }));
    this.focus = new FB.Focus(items, { onSelect: function (it) { self.choose(it.data, d); } }).bindPointer();

    this.hero = FB.Character(this, 260, 1050, 420, { bubbleAt: { x: 330, y: 470, w: 420 }, bubbleSize: 36 });
    this.time.delayedCall(900, function () {
      self.hero.cheer();
      self.hero.say(d.recovered > 0 ? 'ראיתם? גם כשטועים, אפשר ללמוד משהו חדש!' : 'הסקרנות שלכם היא כוח-על!');
    });
    FB.CornerBar.touch(this, ['home', 'sound']);                   // small corner buttons (touch / mouse)
    FB.Remote.set(function (a) {
      if (a === 'BACK') { FB.Audio.sfx('back'); FB.go(self, 'Levels', { world: d.world }); return; }
      self.focus.handle(a);
    });
  }
  choose(id, d) {
    FB.Audio.sfx('select');
    var w = FB.world(d.world), sc = function (i) { return FB.sceneFor(w.levels[i] && w.levels[i].type); };
    if (id === 'next') FB.go(this, sc(d.level + 1), { world: d.world, level: d.level + 1 });
    else if (id === 'again') FB.go(this, sc(d.level), { world: d.world, level: d.level });
    else FB.go(this, 'Worlds', { world: d.world });
  }
};
