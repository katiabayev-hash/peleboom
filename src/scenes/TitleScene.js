FB.TitleScene = class extends Phaser.Scene {
  constructor() { super('Title'); }
  create() {
    var self = this;
    this.cameras.main.fadeIn(400, 27, 15, 74);

    // the banner's world fills the whole screen and lives: glow, stars, embers, rocket, bubbles, a slow camera drift
    var H = FB.H;
    this.banner = FB.Banner(this, 1136, { logo: { x: 560, y: 40, w: 800 }, drift: 1136 - FB.H, glide: 14000 });   // 1136 = art height when its width fills the screen
    // soft shade at the bottom-left so the buttons read well on the art
    var shade = this.textures.exists('fx_shade') ? 'fx_shade' : (function (sc) {
      var t = sc.textures.createCanvas('fx_shade', 256, 256), c = t.getContext();
      var g = c.createRadialGradient(128, 128, 0, 128, 128, 128);
      g.addColorStop(0, 'rgba(27,15,74,0.75)'); g.addColorStop(1, 'rgba(27,15,74,0)');
      c.fillStyle = g; c.fillRect(0, 0, 256, 256); t.refresh(); return 'fx_shade';
    })(this);
    this.add.image(560, 590, shade).setDisplaySize(1200, 640);
    // floating question marks rising over everything
    this.time.addEvent({ delay: 900, loop: true, callback: function () {
      var q = FB.text(self, 100 + Math.random() * (FB.W - 200), FB.H + 40, '?', 40 + Math.random() * 50, FB.hex(FB.C.orange), { stroke: '#ffffff', strokeThickness: 4 });
      q.setAlpha(0.55).setAngle((Math.random() - 0.5) * 30);
      self.tweens.add({ targets: q, y: 300, alpha: 0, angle: q.angle + (Math.random() - 0.5) * 60, duration: 5200 + Math.random() * 2000,
        onComplete: function () { q.destroy(); } });
    } });

    var p = FB.Save.profile();
    var items = [
      FB.Button(this, 560, 500, 'שחקו!', { w: 520, h: 150, size: 64, data: 'play', color: FB.C.orange }),
      FB.Button(this, 560, 670, 'מי משחק?', { w: 440, h: 130, size: 48, data: 'who', color: FB.C.violet })
    ];
    items = items.concat(FB.CornerBar(this, ['sound', 'full', 'parents']));   // small buttons in the top-left corner
    this.focus = new FB.Focus(items, { onSelect: function (it) { if (!FB.CornerBar.act(self, it)) self.choose(it.data); } }).bindPointer();
    var who = p ? (FB.AGES.filter(function (a) { return a.id === p.age; })[0] || FB.AGES[0]) : null;
    if (who) FB.text(this, 560, 772, who.name + ' · ' + FB.DIFFS[p.diff].name, 32, '#fff4c2', { fontStyle: '700' });
    FB.text(this, 1380, FB.H - 34, 'חצים – לבחור   ·   OK – לאשר   ·   Back – לחזור', 26, '#ffffffcc', { fontStyle: '500', stroke: '#1B0F4A', strokeThickness: 5 });

    // שאלולי greets (bubble next to the character in the banner)
    this.time.delayedCall(900, function () {
      self.bubble = FB.Bubble(self, 1240, 880, 600, 'שלום! אני שאלולי. בואו נגלה יחד למה העולם כל כך מופלא!', 'up', 5600);
      FB.Audio.voice('ui_title');
    });
    // the banner's world, heard: sea, a rumbling volcano, birds, the rocket passing
    FB.Nature.ambient([{ s: 'waves', vol: 0.45 }, { s: 'birds', every: 6, dur: 2, vol: 0.5, delay: 2 },
      { s: 'volcano', every: 12, dur: 3, vol: 0.4, delay: 4 }, { s: 'rocket', every: 16, dur: 2.5, vol: 0.3, delay: 8 }]);
    FB.Remote.set(function (a) {
      if (a === 'BACK') { FB.Audio.sfx('back'); FB.platform.exit(); return; }
      self.focus.handle(a);
    });
  }
  choose(id) {
    FB.Audio.sfx('select');
    if (id === 'who' || !FB.Save.profile()) FB.go(this, 'Profile', { next: 'Worlds' });
    else FB.go(this, 'Worlds');
  }
};
