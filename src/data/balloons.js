// משחק הבלונים – data (the scene is src/scenes/BalloonScene.js). Plain ES5 data so tools/voice_lines.js can list the lines.
// שאלולי says which balloon to pop ("פוצצו את הבלון עם הכוכב!"); balloons float up; arrows pick a balloon, OK pops it.
// Difficulty = FB.band(profile) (age + chosen difficulty): more balloons, faster, and for the big ones a sideways drift.
FB.BALLOON_BANDS = {
  little: { count: 3, rise: 10500, drift: 0,  rounds: 5, targets: 1 },
  kids:   { count: 4, rise: 8500,  drift: 0,  rounds: 6, targets: 1 },
  big:    { count: 5, rise: 6800,  drift: 40, rounds: 7, targets: 2 },
  pro:    { count: 6, rise: 5400,  drift: 70, rounds: 8, targets: 2 }
};
// Shapes drawn on the balloon (white symbol). Key -> Hebrew name.
FB.BALLOON_SHAPES = { circle: 'עיגול', square: 'ריבוע', triangle: 'משולש', star: 'כוכב', heart: 'לב', diamond: 'מעוין' };
// Animals: the same 3D pictures as the quiz (assets/pic). Key -> Hebrew name.
FB.BALLOON_ANIMALS = { a_dog: 'כלב', a_cat: 'חתול', a_cow: 'פרה', a_duck: 'ברווז', a_pig: 'חזיר', a_horse: 'סוס', a_sheep: 'כבשה',
  a_frog: 'צפרדע', a_lion: 'אריה', a_monkey: 'קוף', a_elephant: 'פיל', a_owl: 'ינשוף', a_fish: 'דג', a_bee: 'דבורה' };
FB.BALLOON_COLORS = [0xF0524D, 0xFF9A2E, 0xFFD23F, 0x3FC26B, 0x48B4FF, 0x6C4BE0, 0xFF6FA8];
// What a level asks for: 'shapes', 'animals' or 'mix'
FB.BALLOON_PROMPT = function (name) { return 'פוצצו את הבלון עם ה' + name + '!'; };
FB.BALLOON_LINES = {
  start: 'הבלונים עפים! בחרו בלון בחצים, ולחצו OK כדי לפוצץ.',
  wrong: 'אופס, זה לא הבלון הזה. נסו שוב!',
  more: 'יש עוד אחד! מצאו אותו!',
  win: 'פוצצתם את כל הבלונים! איזה עיניים חדות!'
};
