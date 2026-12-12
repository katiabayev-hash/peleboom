// משחק הזיכרון – data (the scene is src/scenes/MemoryScene.js). Plain data so tools/voice_lines.js can list the lines to record.
FB.MEMORY_PAIRS = {            // [easy, normal, challenge]
  little: [2, 3, 4],
  kids:   [3, 4, 6],
  big:    [4, 6, 8],
  pro:    [6, 8, 10]
};
FB.MEMORY_PEEK = { little: 2600, kids: 1900, big: 1200, pro: 0 };   // all cards shown face up for a moment at the start
// Picture sets (key in FB.PICS -> Hebrew name, said when a pair is found)
FB.MEMORY_SETS = {
  animals: { a_dog: 'כלב', a_cat: 'חתול', a_cow: 'פרה', a_rooster: 'תרנגול', a_duck: 'ברווז', a_pig: 'חזיר', a_horse: 'סוס', a_sheep: 'כבשה',
    a_frog: 'צפרדע', a_owl: 'ינשוף', a_lion: 'אריה', a_monkey: 'קוף', a_elephant: 'פיל', a_bee: 'דבורה', a_wolf: 'זאב', a_peacock: 'טווס',
    a_dolphin: 'דולפין', a_whale: 'לווייתן', a_parrot: 'תוכי', a_fish: 'דג', a_snake: 'נחש', a_bird: 'ציפור', a_gorilla: 'גורילה' },
  nature: { p_rain: 'גשם', p_wind: 'רוח', p_storm: 'סערה', p_snow: 'שלג', p_sun: 'שמש', p_rainbow: 'קשת', p_volcano: 'הר געש',
    p_rock: 'סלע', p_drop: 'טיפה', p_mountain: 'הר', p_wave: 'גל', p_fire: 'אש' },
  space: { s_moon: 'ירח', s_star: 'כוכב', s_earth: 'כדור הארץ', s_saturn: 'שבתאי', s_rocket: 'טיל', s_astronaut: 'אסטרונאוט',
    s_bike: 'אופניים', s_boat: 'סירה', s_bulb: 'נורה', p_sun: 'שמש', a_bird: 'ציפור' }
};

FB.MEMORY_LINES = {
  peek: 'הסתכלו טוב וזכרו איפה כל תמונה!',
  start: 'מצאו את כל הזוגות! הפכו שני קלפים בכל פעם.',
  go: 'עכשיו מצאו את הזוגות!',
  hint: 'כמעט! נסו לזכור איפה ראיתם כל תמונה.',
  win: 'מצאתם את כל הזוגות! איזה זיכרון!'
};
