FB.BootScene = class extends Phaser.Scene {
  constructor() { super('Boot'); }
  preload() {
    var w = FB.W, h = FB.H;
    var bar = this.add.rectangle(w / 2 - 400, h / 2 + 80, 0, 24, FB.C.yellow).setOrigin(0, 0.5);
    this.add.rectangle(w / 2, h / 2 + 80, 804, 28).setStrokeStyle(3, 0xffffff, 0.6);
    FB.text(this, w / 2, h / 2, 'פלאבום', 80, FB.hex(FB.C.yellow));
    this.load.on('progress', function (p) { bar.width = 800 * p; });
    this.load.on('loaderror', function (f) { if (window.PB) PB.errors.push('asset failed: ' + (f && f.src)); });   // shown if the game then fails
    this.load.image('shaalooli', 'assets/img/shaalooli.png');
    ['body', 'armL', 'armR', 'antL', 'antR'].forEach(function (k) { this.load.image('sh_' + k, 'assets/img/sh_' + k + '.png'); }, this);   // puppet layers (dance)
    this.load.image('logo', 'assets/img/logo.png');
    this.load.image('banner_world', 'assets/img/banner_world.jpg');
    this.load.image('turtle', 'assets/img/turtle.png');
    for (var k in FB.PICS) this.load.image('pic_' + k, 'assets/pic/' + k + '.png');
  }
  create() {
    if (window.PB) PB.ok = true;                  // the game runs: the start-up guard in index.html stands down
    FB.Save.load();
    this.scene.start('Title');
  }
};
