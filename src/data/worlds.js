// Worlds and their levels. A level points to a question set in FB.QUESTIONS (see sky.js).
// open:false = shown as "coming soon" (later: free world + paid worlds, bought only from a parents' screen).
FB.WORLDS = [
  { id: 'nature', name: 'עולם הטבע', color: 0x2F9E5B, icon: 'leaf', open: true, bg: 'nature',
    intro: 'מוכנים? בואו נצא לטבע ונקשיב לו!',
    levels: [
      { name: 'מי משמיע את הקול?', icon: 'a_lion', set: 'animals', type: 'sound' },
      { name: 'גשם, רוח וסערה', icon: 'p_storm', set: 'weather', type: 'quiz' },
      { name: 'הר געש וים', icon: 'p_volcano', set: 'earth', type: 'quiz' }
    ] },
  { id: 'space', name: 'עולם החלל', color: 0x3B3FB8, icon: 'planet', open: true, bg: 'space',
    intro: 'מוכנים? חגרו חגורות, אנחנו טסים לחלל!',
    levels: [
      { name: 'השמש והירח', icon: 's_moon', set: 'sunmoon', type: 'quiz' },
      { name: 'כוכבי הלכת', icon: 's_saturn', set: 'planets', type: 'quiz' },
      { name: 'אסטרונאוטים וחלליות', icon: 's_rocket', set: 'astro', type: 'quiz' }
    ] },
  { id: 'science', name: 'עולם המדע', color: 0x1E88D8, icon: 'flask', open: true, bg: 'science',
    intro: 'מוכנים? בואו נגלה למה השמיים כחולים!',
    episode: 'פרק 1: למה השמיים כחולים?',
    levels: [
      { name: 'למה השמיים כחולים?', icon: 'sun', set: 'sky', type: 'quiz' },
      { name: 'האור והקשת', icon: 'rainbow', set: 'light', type: 'quiz' },
      { name: 'אתגר הזמן', icon: 'clock', set: ['sky', 'light'], type: 'timed', count: 6 }
    ] },
  { id: 'dance', name: 'עולם התנועה', color: 0xE0457B, icon: 'heart', open: true, bg: 'dance',
    intro: 'מוכנים? קומו מהספה, רוקדים עם שאלולי!',
    levels: [
      { name: 'מסיבת ריקודים', icon: 'star', song: 'party', type: 'dance' },
      { name: 'ריקוד החיות', icon: 'a_monkey', song: 'animals', type: 'dance' },
      { name: 'ריקוד החלל', icon: 's_rocket', song: 'space', type: 'dance' }
    ] },
  { id: 'words', name: 'עולם המילים והחשיבה', color: 0xD0477E, icon: 'letters', open: true,
    intro: 'מוכנים? בואו נאמן את הזיכרון!',
    levels: [
      { name: 'זיכרון חיות', icon: 'a_dog', set: 'animals', type: 'memory' },
      { name: 'זיכרון טבע', icon: 'p_rainbow', set: 'nature', type: 'memory' },
      { name: 'זיכרון חלל', icon: 's_rocket', set: 'space', type: 'memory' },
      { name: 'משחק הבלונים', icon: 'balloon', set: 'mix', type: 'balloon' }   // shapes and animals
    ] },
  { id: 'adventure', name: 'עולם ההרפתקאות', color: 0xC9701E, icon: 'chest', open: true, bg: 'adventure',
    intro: 'מוכנים? יוצאים להרפתקה גדולה!',
    levels: [
      { name: 'מבוך היער', icon: 'leaf', type: 'maze' },
      { name: 'חידות בדרך', icon: 'magnifier', set: 'riddles', type: 'quiz' },
      { name: 'מבוך האוצר', icon: 'chest', type: 'maze', treasure: true }
    ] },
  { id: 'body', name: 'עולם גוף האדם', color: 0x17A398, icon: 'b_heart', open: true, bg: 'body',
    intro: 'מוכנים? בואו נכיר את הגוף המופלא שלנו!',
    levels: [
      { name: 'החושים שלנו', icon: 'b_eye', set: 'senses', type: 'quiz' },
      { name: 'איפה זה בגוף?', icon: 'b_hand', type: 'body' },
      { name: 'גוף בריא', icon: 'b_apple', set: 'health', type: 'quiz' }
    ] }
];
// Which scene plays a level of this type
FB.sceneFor = function (type) { return { dance: 'Dance', memory: 'Memory', balloon: 'Balloon', maze: 'Maze', body: 'Body' }[type] || 'Quiz'; };
FB.world = function (id) { for (var i = 0; i < FB.WORLDS.length; i++) if (FB.WORLDS[i].id === id) return FB.WORLDS[i]; return null; };

// Seconds per question in the time challenge (no penalty when time runs out, only a speed bonus).
FB.TIMER = { little: 30, kids: 22, big: 16, pro: 12 };
