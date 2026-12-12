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
// songs = levels of the dance world. moves are used in order (as many as the band needs, repeating if needed).
FB.SONGS = {
  party:   { key: 0, lead: 0, sound: 'pop', moves: ['clap', 'jump', 'wave', 'spin', 'stomp', 'freeze', 'reach', 'squat', 'shake', 'sway', 'clap'] },
  animals: { key: 5, lead: 1, sound: 'bounce', moves: ['frog', 'bird', 'elephant', 'monkey', 'freeze', 'snake', 'lion', 'frog', 'bird', 'elephant', 'monkey'] },
  space:   { key: 9, lead: 2, sound: 'space', moves: ['rocket', 'floaty', 'earth', 'star', 'freeze', 'moonwalk', 'rocket', 'spin', 'floaty', 'star', 'earth'] }
};
