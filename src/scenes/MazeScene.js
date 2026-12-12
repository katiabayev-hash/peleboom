// Maze: walk שאלולי through a hedge maze with the arrows. A new maze every time (random depth-first maze).
// Level data: { type: 'maze', treasure: true } = collect the stars first, then the chest opens.
// OK = a hint (dots along the shortest way for a moment). Mouse / touch: tap toward where to walk.
// Size by FB.band(profile) (age + difficulty): FB.MAZE_SIZES.
FB.MazeScene = class extends Phaser.Scene {
  constructor() { super('Maze'); }
  create(data) {
    var self = this;
    this.worldId = data.world; this.levelIdx = data.level;
    this.w = FB.world(data.world); this.lv = this.w.levels[data.level];
    this.profile = FB.Save.profile();
    this.band = FB.band(this.profile);
    this.treasure = !!this.lv.treasure;
    var size = FB.MAZE_SIZES[this.band] || FB.MAZE_SIZES.kids;
    this.cols = size[0] + (this.treasure ? 2 : 0); this.rows = size[1] + (this.treasure ? 1 : 0);
    this.steps = 0; this.bumps = 0; this.hints = 0; this.done = false; this.moving = false;

    this.cameras.main.fadeIn(250, 27, 15, 74);
    FB.BG.add(this, this.w.bg || 'adventure', 16);
    FB.text(this, FB.W - 120, 80, this.lv.name, 44, '#fff4c2', { fontStyle: '700' }).setOrigin(1, 0.5);
    this.info = FB.text(this, 260, 80, '', 38, '#ffffff', { fontStyle: '700' }).setOrigin(0, 0.5);

    this.maze = this.generate(this.cols, this.rows);
    this.layout();
    this.drawBoard();
    this.place();
    this.updateInfo();

    this.hero = FB.Character(this, 200, 1065, 280, { bubbleAt: { x: 230, y: 470, w: 400 }, bubbleSize: 32 });
    FB.CornerBar.touch(this, ['home', 'sound']);                   // small corner buttons (touch / mouse)
    FB.Remote.set(function (a) {
      if (a === 'BACK') { self.askExit(); return; }
      if (self.done) return;
      if (a === 'OK') { self.hint(); return; }
      self.step({ UP: [0, -1], DOWN: [0, 1], LEFT: [-1, 0], RIGHT: [1, 0] }[a]);
    });
    this.input.on('pointerdown', function (p) {
      if (self.done) return;
      var dx = p.x - self.player.x, dy = p.y - self.player.y;
      if (Math.abs(dx) < self.cell * 0.4 && Math.abs(dy) < self.cell * 0.4) return;
      self.step(Math.abs(dx) > Math.abs(dy) ? [dx > 0 ? 1 : -1, 0] : [0, dy > 0 ? 1 : -1]);
    });
    this.hero.say(this.treasure ? FB.MAZE_LINES.startTreasure : FB.MAZE_LINES.start, 3200);
    this.time.delayedCall(3600, function () { if (!self.done && self.steps < 3) self.hero.say(FB.MAZE_LINES.hintTip, 2800); });
  }

  // Recursive-backtracker maze. walls[y][x] = {n, e, s, w} true where a wall stands.
  generate(cols, rows) {
    var walls = [], seen = [], x, y;
    for (y = 0; y < rows; y++) { walls.push([]); seen.push([]); for (x = 0; x < cols; x++) { walls[y].push({ n: true, e: true, s: true, w: true }); seen[y].push(false); } }
    var stack = [[cols - 1, 0]]; seen[0][cols - 1] = true;               // start top-right (Hebrew reads right to left)
    var D = [[0, -1, 'n', 's'], [1, 0, 'e', 'w'], [0, 1, 's', 'n'], [-1, 0, 'w', 'e']];
    while (stack.length) {
      var c = stack[stack.length - 1], opts = [];
      D.forEach(function (d) { var nx = c[0] + d[0], ny = c[1] + d[1]; if (nx >= 0 && ny >= 0 && nx < cols && ny < rows && !seen[ny][nx]) opts.push(d); });
      if (!opts.length) { stack.pop(); continue; }
      var d = FB.pick(opts), nx = c[0] + d[0], ny = c[1] + d[1];
      walls[c[1]][c[0]][d[2]] = false; walls[ny][nx][d[3]] = false;
      seen[ny][nx] = true; stack.push([nx, ny]);
    }
    return walls;
  }

  layout() {
    var x0 = 470, x1 = 1860, y0 = 150, y1 = 1050;
    this.cell = Math.floor(Math.min((x1 - x0) / this.cols, (y1 - y0) / this.rows));
    this.ox = Math.round((x0 + x1) / 2 - this.cell * this.cols / 2);
    this.oy = Math.round((y0 + y1) / 2 - this.cell * this.rows / 2);
  }
  cx(x) { return this.ox + (x + 0.5) * this.cell; }
  cy(y) { return this.oy + (y + 0.5) * this.cell; }

  // grass board, light path tiles, hedge walls with a darker edge
  drawBoard() {
    var g = this.add.graphics(), c = this.cell, W = this.cols * c, H = this.rows * c, x, y;
    g.fillStyle(0x000000, 0.25).fillRoundedRect(this.ox - 22, this.oy - 14, W + 44, H + 44, 30);
    g.fillStyle(0x2f7d3a, 1).fillRoundedRect(this.ox - 26, this.oy - 26, W + 52, H + 52, 30);
    for (y = 0; y < this.rows; y++) for (x = 0; x < this.cols; x++) {
      g.fillStyle((x + y) % 2 ? 0xF4E3B5 : 0xEAD6A0, 1).fillRect(this.ox + x * c, this.oy + y * c, c, c);
    }
    var t = Math.max(10, Math.round(c * 0.16));
    var hedge = this.add.graphics();
    function wall(x1, y1, x2, y2) {
      hedge.lineStyle(t + 6, 0x1d5a27, 1).lineBetween(x1, y1, x2, y2);
      hedge.lineStyle(t, 0x3fa34d, 1).lineBetween(x1, y1, x2, y2);
      hedge.fillStyle(0x3fa34d, 1).fillCircle(x1, y1, t * 0.5).fillCircle(x2, y2, t * 0.5);
    }
    for (y = 0; y < this.rows; y++) for (x = 0; x < this.cols; x++) {
      var w = this.maze[y][x], X = this.ox + x * c, Y = this.oy + y * c;
      if (w.n) wall(X, Y, X + c, Y);
      if (w.w) wall(X, Y, X, Y + c);
      if (x === this.cols - 1 && w.e) wall(X + c, Y, X + c, Y + c);
      if (y === this.rows - 1 && w.s) wall(X, Y + c, X + c, Y + c);
    }
    this.trailG = this.add.graphics();         // footprints on the visited path, under the player
  }

  // player top-right, goal bottom-left (as far as possible); stars on dead ends for the treasure maze
  place() {
    var self = this, c = this.cell;
    this.pos = [this.cols - 1, 0];
    var far = this.distances(this.pos), goal = [0, this.rows - 1], best = -1, x, y;
    for (y = 0; y < this.rows; y++) for (x = 0; x < this.cols; x++) if (far[y][x] > best && x < this.cols / 2) { best = far[y][x]; goal = [x, y]; }
    this.goal = goal;
    this.goalIcon = FB.Icon(this, this.treasure ? 'chest' : 'star', this.cx(goal[0]), this.cy(goal[1]), c * 0.78);
    this.tweens.add({ targets: this.goalIcon, scale: 1.12, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    if (this.treasure) {
      this.lock = FB.Icon(this, 'lock', this.cx(goal[0]) + c * 0.28, this.cy(goal[1]) - c * 0.26, c * 0.38);
      this.stars = [];
      var ends = [];
      for (y = 0; y < this.rows; y++) for (x = 0; x < this.cols; x++) {
        var w = this.maze[y][x], open = (!w.n) + (!w.e) + (!w.s) + (!w.w);
        if (open === 1 && !(x === this.pos[0] && y === this.pos[1]) && !(x === goal[0] && y === goal[1])) ends.push([x, y]);
      }
      ends.sort(function (a, b) { return far[b[1]][b[0]] - far[a[1]][a[0]]; });
      var need = FB.MAZE_STARS[this.band] || 3, picks = FB.shuffle(ends.slice(0, Math.max(need, Math.ceil(ends.length * 0.7)))).slice(0, need);
      while (picks.length < need) {                          // tiny mazes: fill with any free cell
        var rx = Math.floor(Math.random() * this.cols), ry = Math.floor(Math.random() * this.rows);
        if (!(rx === this.pos[0] && ry === this.pos[1]) && !(rx === goal[0] && ry === goal[1]) && !picks.some(function (p) { return p[0] === rx && p[1] === ry; })) picks.push([rx, ry]);
      }
      picks.forEach(function (p) {
        var s = FB.Icon(self, 'star', self.cx(p[0]), self.cy(p[1]), c * 0.6);
        self.tweens.add({ targets: s, angle: 360, duration: 5000, repeat: -1 });
        self.stars.push({ x: p[0], y: p[1], icon: s });
      });
      this.need = need; this.got = 0;
    }
    this.best = this.pathLength();
    var img = this.add.image(this.cx(this.pos[0]), this.cy(this.pos[1]), 'shaalooli');
    img.setScale(c * 0.92 / img.height).setOrigin(0.5, 0.58);
    this.player = img;
    this.tweens.add({ targets: img, y: img.y - c * 0.05, duration: 500, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.baseY = img.y;
    this.hintG = this.add.graphics().setDepth(5);
  }

  // breadth-first distances from a cell
  distances(from) {
    var d = [], q = [from], x, y, self = this;
    for (y = 0; y < this.rows; y++) { d.push([]); for (x = 0; x < this.cols; x++) d[y].push(-1); }
    d[from[1]][from[0]] = 0;
    while (q.length) {
      var c = q.shift(), w = this.maze[c[1]][c[0]];
      [[0, -1, 'n'], [1, 0, 'e'], [0, 1, 's'], [-1, 0, 'w']].forEach(function (m) {
        var nx = c[0] + m[0], ny = c[1] + m[1];
        if (!w[m[2]] && nx >= 0 && ny >= 0 && nx < self.cols && ny < self.rows && d[ny][nx] < 0) { d[ny][nx] = d[c[1]][c[0]] + 1; q.push([nx, ny]); }
      });
    }
    return d;
  }
  // the next target: the nearest star still on the board, or the goal
  target() {
    if (this.treasure && this.got < this.need) {
      var d = this.distances(this.pos), best = null;
      this.stars.forEach(function (s) { if (!s.taken && (!best || d[s.y][s.x] < d[best.y][best.x])) best = s; });
      return [best.x, best.y];
    }
    return this.goal;
  }
  // shortest way from here to the current target, as a list of cells
  route() {
    var t = this.target(), d = this.distances(t), out = [], c = this.pos.slice(), self = this, guard = 0;
    while ((c[0] !== t[0] || c[1] !== t[1]) && guard++ < 500) {
      var w = this.maze[c[1]][c[0]], next = null;
      [[0, -1, 'n'], [1, 0, 'e'], [0, 1, 's'], [-1, 0, 'w']].forEach(function (m) {
        var nx = c[0] + m[0], ny = c[1] + m[1];
        if (!next && !w[m[2]] && nx >= 0 && ny >= 0 && nx < self.cols && ny < self.rows && d[ny][nx] === d[c[1]][c[0]] - 1) next = [nx, ny];
      });
      if (!next) break;
      out.push(next); c = next;
    }
    return out;
  }
  // total length of a good route at the start (stars in nearest-first order, then the goal): to judge the result
  pathLength() {
    var save = this.pos.slice(), got = this.got, total = 0, guard = 0;
    if (this.treasure) this.stars.forEach(function (s) { s.taken = false; });
    while (guard++ < 20) {
      var r = this.route(); total += r.length;
      if (r.length) this.pos = r[r.length - 1];
      if (this.treasure && this.got < this.need) {
        var p = this.pos; this.stars.forEach(function (s) { if (s.x === p[0] && s.y === p[1]) s.taken = true; });
        this.got++;
      } else break;
    }
    if (this.treasure) this.stars.forEach(function (s) { s.taken = false; });
    this.pos = save; this.got = got;
    return Math.max(1, total);
  }

  step(dir) {
    if (!dir || this.moving || this.done) return;
    var w = this.maze[this.pos[1]][this.pos[0]];
    var side = dir[1] < 0 ? 'n' : dir[0] > 0 ? 'e' : dir[1] > 0 ? 's' : 'w';
    var self = this, img = this.player;
    if (dir[0]) img.setFlipX(dir[0] > 0);
    if (w[side]) {                                       // a hedge: a small bump, no penalty except counting
      this.bumps++;
      FB.Audio.sfx('edge');
      this.moving = true;
      this.tweens.add({ targets: img, x: img.x + dir[0] * this.cell * 0.12, duration: 70, yoyo: true, onComplete: function () { self.moving = false; } });
      if (this.bumps % 8 === 0) { this.hero.think(); this.hero.say(FB.MAZE_LINES.bump, 2400); }
      return;
    }
    var from = this.pos.slice();
    this.pos = [this.pos[0] + dir[0], this.pos[1] + dir[1]];
    this.steps++;
    this.moving = true;
    FB.Audio.sfx('move');
    // a footprint where we were
    this.trailG.fillStyle(0xC9A86A, 0.55).fillCircle(this.cx(from[0]), this.cy(from[1]) + this.cell * 0.1, this.cell * 0.08);
    this.tweens.killTweensOf(img);
    this.tweens.add({ targets: img, x: this.cx(this.pos[0]), y: this.cy(this.pos[1]), duration: 140, ease: 'Quad.easeOut', onComplete: function () {
      self.moving = false;
      self.tweens.add({ targets: img, y: img.y - self.cell * 0.05, duration: 500, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      self.arrive();
    } });
    this.updateInfo();
  }

  arrive() {
    var self = this, p = this.pos;
    if (this.treasure) {
      this.stars.forEach(function (s) {
        if (s.taken || s.x !== p[0] || s.y !== p[1]) return;
        s.taken = true; self.got++;
        FB.Audio.sfx('star');
        self.tweens.add({ targets: s.icon, scale: 1.8, alpha: 0, y: s.icon.y - self.cell * 0.6, duration: 450, onComplete: function () { s.icon.destroy(); } });
        self.updateInfo();
        if (self.got === self.need) {
          self.hero.cheer(); self.hero.say(FB.MAZE_LINES.open, 2400);
          if (self.lock) self.tweens.add({ targets: self.lock, y: self.lock.y - 40, alpha: 0, angle: 30, duration: 500 });
        } else self.hero.say(FB.MAZE_LINES.star, 1200);
      });
    }
    if (p[0] === this.goal[0] && p[1] === this.goal[1]) {
      if (this.treasure && this.got < this.need) { FB.Audio.sfx('locked'); this.hero.say(FB.MAZE_LINES.locked, 2600); return; }
      this.win();
    }
  }

  hint() {
    var self = this, r = this.route();
    if (!r.length) return;
    this.hints++;
    FB.Audio.sfx('select');
    this.hero.say(FB.MAZE_LINES.hint, 2000);
    var g = this.hintG, n = Math.min(r.length, 6 + 2 * (this.band === 'little' ? 2 : 1));
    g.clear();
    r.slice(0, n).forEach(function (c, i) {
      g.fillStyle(FB.C.orange, 1 - i / (n + 2)).fillCircle(self.cx(c[0]), self.cy(c[1]), self.cell * 0.12);
    });
    if (this.hintTimer) this.hintTimer.remove();
    this.hintTimer = this.time.delayedCall(2600, function () { g.clear(); });
  }

  win() {
    var self = this;
    this.done = true; this.hintG.clear();
    FB.Audio.sfx('win');
    this.hero.cheer();
    this.hero.say(this.treasure ? FB.MAZE_LINES.winTreasure : FB.MAZE_LINES.win, 2800);
    this.tweens.add({ targets: this.player, y: this.player.y - this.cell * 0.4, duration: 220, yoyo: true, repeat: 2 });
    var gx = this.cx(this.goal[0]), gy = this.cy(this.goal[1]);
    for (var i = 0; i < 14; i++) {
      var st = FB.Icon(this, i % 3 ? 'star' : 'heart', gx, gy, this.cell * 0.35), a = Math.PI * 2 * i / 14;
      this.tweens.add({ targets: st, x: gx + Math.cos(a) * this.cell * 1.6, y: gy + Math.sin(a) * this.cell * 1.6, alpha: 0, angle: 200, duration: 900, delay: 100 });
    }
    // stars: 3 = close to the best way and no hints; a hint or a long detour costs one each (always at least one)
    var detour = this.steps > this.best * 1.6 ? 1 : 0, firstTry = Math.max(1, 3 - Math.min(2, this.hints) - detour);
    var score = Math.max(80, 300 - Math.max(0, this.steps - this.best) * 4 - this.hints * 40);
    this.time.delayedCall(3200, function () {
      FB.go(self, 'Result', { world: self.worldId, level: self.levelIdx, score: score, firstTry: firstTry, recovered: self.hints > 0 ? 1 : 0, total: 3,
        maze: { steps: self.steps, best: self.best, treasure: self.treasure } });
    });
  }

  updateInfo() {
    this.info.setText('צעדים: ' + this.steps + (this.treasure ? '   ·   כוכבים: ' + this.got + ' / ' + this.need : ''));
  }

  askExit() {
    var self = this;
    FB.Audio.hush();
    FB.Dialog(this, 'לצאת מהמבוך?', [{ id: 'stay', label: 'להמשיך לשחק', color: FB.C.green }, { id: 'exit', label: 'לצאת', color: FB.C.violet }], function (id) {
      if (id === 'exit') FB.go(self, 'Levels', { world: self.worldId });
    });
  }
};
