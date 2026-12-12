// Soft, painted-looking textures for the living backgrounds (drawn once on canvas, no image files):
// volumetric clouds, a glowing sun with corona and rays, a cratered moon, soft rainbow bands, rain streaks,
// a glass prism and a water drop. Old TV browsers without ctx.filter simply get slightly sharper edges.
FB.RealTex = {
  make: function (scene) {
    var T = scene.textures;
    function canvas(key, w, h, draw) { if (T.exists(key)) return; var t = T.createCanvas(key, w, h); draw(t.getContext(), w, h); t.refresh(); }
    function rnd(seed) { return function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }
    // clouds: many overlapping soft puffs, lit from above, shaded underneath
    [1, 2, 3].forEach(function (v) {
      canvas('rt_cloud' + v, 640, 320, function (c, w, h) {
        var r = rnd(v * 977), puffs = [];
        for (var i = 0; i < 34; i++) {
          var px = w * (0.15 + r() * 0.7), py = h * (0.42 + r() * 0.3) - Math.sin((px / w) * Math.PI) * h * 0.18, pr = 45 + r() * 70 * Math.sin((px / w) * Math.PI);
          puffs.push([px, py, pr]);
        }
        puffs.forEach(function (p) {                                    // shadow layer
          var g = c.createRadialGradient(p[0], p[1] + p[2] * 0.35, 0, p[0], p[1] + p[2] * 0.35, p[2]);
          g.addColorStop(0, 'rgba(150,165,195,0.55)'); g.addColorStop(1, 'rgba(150,165,195,0)');
          c.fillStyle = g; c.beginPath(); c.arc(p[0], p[1] + p[2] * 0.35, p[2], 0, 7); c.fill();
        });
        puffs.forEach(function (p) {                                    // lit layer
          var g = c.createRadialGradient(p[0] - p[2] * 0.2, p[1] - p[2] * 0.35, p[2] * 0.1, p[0], p[1], p[2]);
          g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.6, 'rgba(244,247,255,0.85)'); g.addColorStop(1, 'rgba(230,236,250,0)');
          c.fillStyle = g; c.beginPath(); c.arc(p[0], p[1], p[2], 0, 7); c.fill();
        });
      });
    });
    canvas('rt_sun', 512, 512, function (c, w) {
      var g = c.createRadialGradient(256, 256, 0, 256, 256, 256);
      g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.12, 'rgba(255,253,235,1)'); g.addColorStop(0.18, 'rgba(255,236,160,0.95)');
      g.addColorStop(0.3, 'rgba(255,214,110,0.45)'); g.addColorStop(0.6, 'rgba(255,200,90,0.12)'); g.addColorStop(1, 'rgba(255,200,90,0)');
      c.fillStyle = g; c.fillRect(0, 0, w, w);
    });
    canvas('rt_rays', 512, 512, function (c) {
      c.translate(256, 256);
      for (var i = 0; i < 36; i++) {
        c.rotate(Math.PI * 2 / 36);
        var len = 150 + (i % 3) * 60, g = c.createLinearGradient(0, 0, len, 0);
        g.addColorStop(0, 'rgba(255,245,200,0.5)'); g.addColorStop(1, 'rgba(255,245,200,0)');
        c.fillStyle = g; c.beginPath(); c.moveTo(0, -5); c.lineTo(len, 0); c.lineTo(0, 5); c.fill();
      }
    });
    canvas('rt_moon', 320, 320, function (c) {
      var g = c.createRadialGradient(130, 120, 10, 160, 160, 150);
      g.addColorStop(0, '#FBF8EC'); g.addColorStop(0.7, '#DCD8C8'); g.addColorStop(1, '#A9A596');
      c.fillStyle = g; c.beginPath(); c.arc(160, 160, 150, 0, 7); c.fill();
      var r = rnd(42);
      for (var i = 0; i < 26; i++) {
        var x = 60 + r() * 200, y = 60 + r() * 200, rr = 6 + r() * 22;
        if ((x - 160) * (x - 160) + (y - 160) * (y - 160) > 130 * 130) continue;
        var k = c.createRadialGradient(x + rr * 0.3, y + rr * 0.3, 0, x, y, rr);
        k.addColorStop(0, 'rgba(120,115,100,0.55)'); k.addColorStop(0.8, 'rgba(140,135,120,0.3)'); k.addColorStop(1, 'rgba(255,255,255,0.15)');
        c.fillStyle = k; c.beginPath(); c.arc(x, y, rr, 0, 7); c.fill();
      }
    });
    canvas('rt_drop', 24, 96, function (c) {                            // a falling raindrop streak
      var g = c.createLinearGradient(0, 0, 0, 96);
      g.addColorStop(0, 'rgba(230,242,255,0)'); g.addColorStop(0.8, 'rgba(230,242,255,0.75)'); g.addColorStop(1, 'rgba(255,255,255,0.95)');
      c.fillStyle = g; c.beginPath(); c.ellipse(12, 48, 3, 48, 0, 0, 7); c.fill();
    });
    canvas('rt_rainbow', 1600, 820, function (c) {
      var cols = ['255,70,70', '255,150,40', '255,225,60', '70,200,100', '70,160,255', '70,90,220', '150,80,220'];
      if ('filter' in c) c.filter = 'blur(10px)';
      cols.forEach(function (col, k) {
        c.strokeStyle = 'rgba(' + col + ',0.55)'; c.lineWidth = 36;
        c.beginPath(); c.arc(800, 820, 760 - k * 32, Math.PI, Math.PI * 2); c.stroke();
      });
    });
    canvas('rt_prism', 320, 300, function (c) {
      var g = c.createLinearGradient(60, 40, 260, 280);
      g.addColorStop(0, 'rgba(220,245,255,0.55)'); g.addColorStop(0.5, 'rgba(170,215,255,0.25)'); g.addColorStop(1, 'rgba(230,250,255,0.5)');
      c.fillStyle = g; c.beginPath(); c.moveTo(160, 20); c.lineTo(20, 280); c.lineTo(300, 280); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 4; c.stroke();
      c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 10; c.beginPath(); c.moveTo(150, 50); c.lineTo(50, 250); c.stroke();   // glass highlight
    });
    canvas('rt_waterdrop', 300, 380, function (c) {
      c.beginPath(); c.moveTo(150, 10);
      c.bezierCurveTo(150, 10, 30, 180, 30, 250); c.bezierCurveTo(30, 320, 85, 370, 150, 370);
      c.bezierCurveTo(215, 370, 270, 320, 270, 250); c.bezierCurveTo(270, 180, 150, 10, 150, 10); c.closePath();
      var g = c.createRadialGradient(120, 230, 10, 150, 260, 160);
      g.addColorStop(0, 'rgba(230,250,255,0.7)'); g.addColorStop(0.6, 'rgba(120,200,255,0.45)'); g.addColorStop(1, 'rgba(40,120,220,0.6)');
      c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 3; c.stroke();
      c.fillStyle = 'rgba(255,255,255,0.85)'; c.beginPath(); c.ellipse(105, 215, 14, 34, -0.4, 0, 7); c.fill();
    });

    // rolling hills (green / gold / snow), soft light on the tops
    [['green', '#6CC36A', '#2F7D3E'], ['gold', '#E8C46A', '#B98A3A'], ['snow', '#FFFFFF', '#BFD3EA']].forEach(function (h) {
      canvas('rt_hills_' + h[0], 1920, 420, function (c, w, hh) {
        [[0.25, 120, 0.8], [0.75, 80, 1]].forEach(function (L, k) {
          var g = c.createLinearGradient(0, L[1], 0, hh);
          g.addColorStop(0, h[1]); g.addColorStop(1, h[2]);
          c.globalAlpha = L[2]; c.fillStyle = g; c.beginPath(); c.moveTo(0, hh);
          for (var x = 0; x <= w; x += 20) c.lineTo(x, L[1] + Math.sin(x / (k ? 260 : 340) + k * 2) * 40 + (k ? 60 : 0));
          c.lineTo(w, hh); c.closePath(); c.fill();
        });
        c.globalAlpha = 1;
      });
    });
    canvas('rt_acacia', 420, 360, function (c) {          // savanna tree, warm silhouette
      c.fillStyle = '#4A2E1E';
      c.beginPath(); c.moveTo(200, 360); c.lineTo(190, 200); c.lineTo(120, 120); c.lineTo(132, 112); c.lineTo(200, 180);
      c.lineTo(270, 105); c.lineTo(282, 114); c.lineTo(214, 200); c.lineTo(222, 360); c.closePath(); c.fill();
      [[210, 95, 190, 48], [120, 112, 90, 32], [300, 104, 100, 34]].forEach(function (e) {
        var g = c.createRadialGradient(e[0], e[1] - 15, 5, e[0], e[1], e[2]);
        g.addColorStop(0, '#5E8A3A'); g.addColorStop(1, '#2F4A22');
        c.fillStyle = g; c.beginPath(); c.ellipse(e[0], e[1], e[2], e[3], 0, 0, 7); c.fill();
      });
    });
    canvas('rt_volcano', 520, 420, function (c) {
      var g = c.createLinearGradient(0, 60, 0, 420);
      g.addColorStop(0, '#5A3A32'); g.addColorStop(1, '#2A1A18');
      c.fillStyle = g; c.beginPath(); c.moveTo(0, 420); c.lineTo(205, 60); c.lineTo(315, 60); c.lineTo(520, 420); c.closePath(); c.fill();
      c.lineCap = 'round';
      [[240, 70, 170, 300, 12], [280, 70, 340, 250, 10], [260, 70, 250, 380, 8]].forEach(function (l) {   // lava streams
        var lg = c.createLinearGradient(l[0], l[1], l[2], l[3]);
        lg.addColorStop(0, 'rgba(255,220,90,1)'); lg.addColorStop(0.5, 'rgba(255,110,30,0.95)'); lg.addColorStop(1, 'rgba(200,40,20,0)');
        c.strokeStyle = lg; c.lineWidth = l[4]; c.beginPath(); c.moveTo(l[0], l[1]);
        c.quadraticCurveTo((l[0] + l[2]) / 2 + 20, (l[1] + l[3]) / 2, l[2], l[3]); c.stroke();
      });
      var cg = c.createRadialGradient(260, 62, 0, 260, 62, 70);
      cg.addColorStop(0, 'rgba(255,230,120,1)'); cg.addColorStop(1, 'rgba(255,90,20,0)');
      c.fillStyle = cg; c.fillRect(180, 10, 160, 110);
    });
    canvas('rt_beam', 512, 64, function (c) {                          // a soft beam of light
      var g = c.createLinearGradient(0, 0, 0, 64);
      g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = g; c.fillRect(0, 0, 512, 64);
    });
  }
};
