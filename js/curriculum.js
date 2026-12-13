// משימות ברירת המחדל לפי תוכנית הלימודים "מערכות רפואיות" (5 יח"ל, תשפ"ח): מבנה עבודת הגמר והניקוד של העבודה הכתובה.
// משמש את בנק המשימות של מורה חדש (starter.js) ואת הדמו (seed.js). המורה יכול לערוך הכול.
// המשקל של כל משימה הוא הניקוד שלה בתוכנית (סך הכול 100). הבחינה בעל פה אינה חלק מהציון במערכת.
// היסט וימים נספרים מתחילת המחזור (1 בספטמבר). בתוכנית מופיע מועד אחד בלבד (אישור נושאים עד סוף אוקטובר);
// שאר המועדים הם הצעה לדוגמה, והמורה קובע את שלו.
export const TEMPLATE = [
  { key: 'approval', sub: true, title: 'אישור נושאים ומטופלים', kind: 'group', startOffset: 0, duration: 61, weight: 0 },
  { key: 'interview1', title: 'ראיון היכרות עם המטופל', kind: 'personal', startOffset: 30, duration: 35, weight: 0 },
  { key: 'intro', sub: true, title: 'הקדמה', kind: 'group', startOffset: 45, duration: 28, weight: 3, rubric: 'intro' },
  { key: 'chapterA', sub: true, title: 'פרק א׳: רקע מדעי ומאמרים', kind: 'group', startOffset: 62, duration: 32, weight: 21, rubric: 'chapterA' },
  { key: 'chapterB', sub: true, title: 'פרק ב׳: סיפור המטופל', kind: 'personal', startOffset: 74, duration: 44, weight: 32, dep: 'interview1', rubric: 'chapterB' },
  { key: 'interview2', title: 'ראיון מעקב (3 חודשים לפחות אחרי הראשון)', kind: 'personal', startOffset: 155, duration: 35, weight: 0 },
  { key: 'expert', title: 'ראיון מומחה', kind: 'group', startOffset: 135, duration: 40, weight: 0 },
  { key: 'chapterC', sub: true, title: 'פרק ג׳: הערכה קלינית', kind: 'group', startOffset: 160, duration: 45, weight: 18, dep: 'chapterB', rubric: 'chapterC' },
  { key: 'patient', sub: true, title: 'פרק ד׳: משוב אישי למטופל', kind: 'personal', startOffset: 206, duration: 30, weight: 5, rubric: 'chapterD', part: 0 },
  { key: 'community', sub: true, title: 'פרק ד׳: משוב לקהילה (כלי דיגיטלי)', kind: 'group', startOffset: 195, duration: 56, weight: 10, rubric: 'chapterD', part: 1 },
  { key: 'reflection', sub: true, title: 'פרק ה׳: סיכום ורפלקציה', kind: 'personal', startOffset: 250, duration: 25, weight: 6, rubric: 'chapterE' },
  { key: 'biblio', sub: true, title: 'פרק ו׳: ביבליוגרפיה', kind: 'group', startOffset: 250, duration: 30, weight: 5, rubric: 'chapterF' },
  { key: 'appendices', sub: true, title: 'נספחים (תנאי סף)', kind: 'group', startOffset: 262, duration: 22, weight: 0, rubric: 'appendices' },
];
