// עולם התנועה – dance along with שאלולי. Original songs (core/music.js) and original calls.
// Each move: call = what שאלולי says on the beat, anim = how שאלולי shows it (scenes/DanceScene.js), label = big text on screen.
// No camera and no scoring of the body: children copy the moves, and everyone who dances to the end gets the stars.
FB.MOVES = {
  clap:    { label: 'מוחאים כפיים', call: 'מוחאים כפיים!', anim: 'clap' },
  jump:    { label: 'קופצים', call: 'קופצים למעלה!', anim: 'jump' },
  spin:    { label: 'מסתובבים', call: 'מסתובבים סביב!', anim: 'spin' },
  wave:    { label: 'מנופפים', call: 'מנופפים בידיים!', anim: 'wave' },
  stomp:   { label: 'רוקעים', call: 'רוקעים ברגליים!', anim: 'stomp' },
  reach:   { label: 'מותחים למעלה', call: 'מותחים ידיים לשמיים!', anim: 'reach' },
  squat:   { label: 'מתכופפים', call: 'מתכופפים ונוגעים ברצפה!', anim: 'squat' },
  shake:   { label: 'מנערים', call: 'מנערים את כל הגוף!', anim: 'shake' },
  sway:    { label: 'מתנדנדים', call: 'מתנדנדים מצד לצד!', anim: 'sway' },
  // animals
  frog:    { label: 'כמו צפרדע', call: 'קופצים כמו צפרדע!', anim: 'jump' },
  elephant:{ label: 'כמו פיל', call: 'הולכים כבד כבד, כמו פיל!', anim: 'stomp' },
  bird:    { label: 'כמו ציפור', call: 'מנפנפים כנפיים, כמו ציפור!', anim: 'wave' },
  lion:    { label: 'כמו אריה', call: 'שואגים כמו אריה! רררר!', anim: 'reach' },
  monkey:  { label: 'כמו קוף', call: 'מקפצים ומתגרדים, כמו קוף!', anim: 'shake' },
  snake:   { label: 'כמו נחש', call: 'מתפתלים כמו נחש!', anim: 'sway' },
  // space
  rocket:  { label: 'טסים כמו טיל', call: 'שלוש, שתיים, אחת: טסים כמו טיל!', anim: 'reach' },
  floaty:  { label: 'מרחפים בחלל', call: 'מרחפים לאט, כמו אסטרונאוט!', anim: 'float' },
  earth:   { label: 'מסתובבים כמו כדור הארץ', call: 'מסתובבים כמו כדור הארץ!', anim: 'spin' },
  star:    { label: 'כוכב נוצץ', call: 'פותחים ידיים ורגליים, כמו כוכב!', anim: 'star' },
  moonwalk:{ label: 'צעדים על הירח', call: 'קופצים לאט, כמו על הירח!', anim: 'float' },
  // teens (13+): real dance moves instead of the little-kids moves
  step:    { label: 'צעד לצד', call: 'צעד לצד, וצעד חזרה!', anim: 'step' },
  shoulders:{ label: 'כתפיים על הקצב', call: 'מקפיצים כתפיים על הקצב!', anim: 'shoulders' },
  armwave: { label: 'גל בידיים', call: 'מעבירים גל מיד ליד!', anim: 'armwave' },
  pose:    { label: 'פוזה!', call: 'על כל פעמה: פוזה חדשה!', anim: 'pose' },
  robot:   { label: 'כמו רובוט', call: 'זזים כמו רובוט, חד וחזק!', anim: 'robot' },
  roll:    { label: 'גל בגוף', call: 'גל בכל הגוף, מלמעלה למטה!', anim: 'roll' },
  combo:   { label: 'קומבו!', call: 'קומבו: קפיצה, סיבוב, ירידה ופוזה!', anim: 'combo' },
  flamingo:{ label: 'כמו פלמינגו', call: 'עומדים על רגל אחת, כמו פלמינגו!', anim: 'flamingo' },
  eagle:   { label: 'כמו עיט', call: 'פורשים כנפיים ודואים, כמו עיט!', anim: 'eagle' },
  kangaroo:{ label: 'כמו קנגורו', call: 'קפיצות גדולות, כמו קנגורו!', anim: 'kangaroo' },
  cheetah: { label: 'כמו ברדלס', call: 'רצים במקום, מהר כמו ברדלס!', anim: 'cheetah' },
  astrobot:{ label: 'רובוט חלל', call: 'רובוט חלל: חד, חזק, ועוצרים!', anim: 'robot' },
  orbit:   { label: 'במסלול', call: 'מסתובבים לאט במסלול, כמו כוכב לכת!', anim: 'spin' },
  meteor:  { label: 'מטאור', call: 'מטאור נוחת: קופצים ויורדים למטה!', anim: 'meteor' },
  // freeze game: the music stops and everybody freezes
  freeze:  { label: 'קופאים!', call: 'כשהמוזיקה נעצרת: קופאים כמו פסל!', anim: 'freeze' }
};
FB.DANCE_LINES = {
  intro: 'שלום חברים! קומו, תתכוננו, ובואו נרקוד ביחד!',
  chorus: ['זזים, זזים, עם שאלולי!', 'כל הגוף רוקד איתי!', 'יופי! ממשיכים לרקוד!'],
  unfreeze: 'וממשיכים לרקוד!',
  end: 'וואו! רקדתם מדהים! כל הכבוד!'
};
// tempo (beats per minute) and how many bars each move lasts, by age band
FB.DANCE_BAND = {
  little: { bpm: 96, bars: 3, moves: 6 },
  kids:   { bpm: 106, bars: 3, moves: 7 },
  big:    { bpm: 116, bars: 2, moves: 9 },
  pro:    { bpm: 124, bars: 2, moves: 11 }
};
FB.DANCE_TEEN_BANDS = { pro: true };
// songs = levels of the dance world. moves are used in order (as many as the band needs, repeating if needed).
FB.SONGS = {
// teen = the list used for the 13+ band (FB.DANCE_TEEN_BANDS).
  party:   { key: 0, lead: 0, sound: 'pop', moves: ['clap', 'jump', 'wave', 'spin', 'stomp', 'freeze', 'reach', 'squat', 'shake', 'sway', 'clap'],
             teen: ['step', 'shoulders', 'armwave', 'pose', 'freeze', 'robot', 'roll', 'spin', 'combo', 'step', 'pose'] },
  animals: { key: 5, lead: 1, sound: 'bounce', moves: ['frog', 'bird', 'elephant', 'monkey', 'freeze', 'snake', 'lion', 'frog', 'bird', 'elephant', 'monkey'],
             teen: ['kangaroo', 'eagle', 'cheetah', 'flamingo', 'freeze', 'snake', 'kangaroo', 'cheetah', 'eagle', 'flamingo', 'combo'] },
  space:   { key: 9, lead: 2, sound: 'space', moves: ['rocket', 'floaty', 'earth', 'star', 'freeze', 'moonwalk', 'rocket', 'spin', 'floaty', 'star', 'earth'],
             teen: ['rocket', 'astrobot', 'orbit', 'meteor', 'freeze', 'floaty', 'astrobot', 'combo', 'orbit', 'meteor', 'pose'] }
};
