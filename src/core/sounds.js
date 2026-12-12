// Real recordings (animals, rain, wind, thunder, lava) – assets/sfx/<name>.mp3, CC0 from Freesound (see assets/sfx/CREDITS.md).
// FB.Sounds.play('lion', onDone) plays it once; stop() cuts it.
FB.Sounds = {
  _el: null,
  play: function (name, done, vol) {
    this.stop();
    if (!FB.Audio.on || !name) { if (done) done(); return; }
    if (!this._el) this._el = new Audio();
    var el = this._el, fired = false;
    function end() { if (!fired) { fired = true; if (done) done(); } }
    el.src = 'assets/sfx/' + name + '.mp3';
    el.volume = vol === undefined ? 1 : vol;
    el.onended = end; el.onerror = end;
    var p = el.play();
    if (p && p.catch) p.catch(end);
  },
  stop: function () { if (this._el) { this._el.onended = null; try { this._el.pause(); } catch (e) {} } }
};
// Pictures used on answer cards: key -> folder name in Microsoft Fluent Emoji (3D style, MIT licence).
FB.PICS = {
  a_dog: 'Dog face', a_cat: 'Cat face', a_cow: 'Cow face', a_rooster: 'Rooster', a_duck: 'Duck', a_pig: 'Pig face', a_horse: 'Horse face',
  a_sheep: 'Ewe', a_frog: 'Frog', a_owl: 'Owl', a_lion: 'Lion', a_monkey: 'Monkey face', a_elephant: 'Elephant', a_bee: 'Honeybee',
  a_wolf: 'Wolf', a_cricket: 'Cricket', a_peacock: 'Peacock', a_gorilla: 'Gorilla', a_dolphin: 'Dolphin', a_whale: 'Spouting whale',
  a_parrot: 'Parrot', a_mosquito: 'Mosquito', a_fish: 'Fish', a_snake: 'Snake', a_bird: 'Bird',
  p_rain: 'Cloud with rain', p_wind: 'Wind face', p_storm: 'Cloud with lightning', p_snow: 'Snowflake', p_sun: 'Sun', p_rainbow: 'Rainbow',
  p_volcano: 'Volcano', p_rock: 'Rock', p_drop: 'Droplet', p_mountain: 'Snow-capped mountain', p_wave: 'Water wave', p_fire: 'Fire',
  s_moon: 'Full moon', s_star: 'Star', s_earth: 'Globe showing europe-africa', s_saturn: 'Ringed planet', s_rocket: 'Rocket',
  s_astronaut: 'Astronaut', s_cook: 'Cook', s_doctor: 'Health worker', s_bike: 'Bicycle', s_boat: 'Sailboat', s_bulb: 'Light bulb',
  b_eye: 'Eye', b_ear: 'Ear', b_nose: 'Nose', b_tongue: 'Tongue', b_mouth: 'Mouth', b_hand: 'Raised hand', b_foot: 'Foot', b_leg: 'Leg',
  b_muscle: 'Flexed biceps', b_tooth: 'Tooth', b_brain: 'Brain', b_heart: 'Anatomical heart', b_lungs: 'Lungs', b_bone: 'Bone',
  b_blood: 'Drop of blood', b_apple: 'Red apple', b_carrot: 'Carrot', b_broccoli: 'Broccoli', b_lollipop: 'Lollipop', b_candy: 'Candy',
  b_milk: 'Glass of milk', b_bread: 'Bread', b_water: 'Potable water', b_toothbrush: 'Toothbrush', b_soap: 'Soap', b_bed: 'Bed', b_glasses: 'Glasses'
};
