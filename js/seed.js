// נתוני דמה בלבד: שמות מומצאים ודוא"ל בדומיין שאינו קיים. אין כאן מידע אמיתי, וגם המטופלים במסמכים בדויים.
// המשימות לפי תוכנית הלימודים (curriculum.js). כמה עבודות כבר בדוקות כדי להדגים את תהליך הבדיקה.
// (הבדיקות האוטומטיות משתמשות בנתונים קבועים נפרדים: tests/fixtures/demo-state.js)
import { emptyState, createCycle, addStudent, addGroup, assignStudent, membersOf, setStudentActive, GROUP_COLORS, GROUP_SYMBOLS } from './logic.js';
import * as T from './tasks.js';
import * as C from './cycles.js';
import * as S from './submissions.js';
import * as R from './review.js';
import * as F from './feedback.js';
import * as X from './corrections.js';
import * as K from './rubrics.js';
import * as G from './grades.js';
import * as P from './gradepub.js';
import { defaultAdminEvents } from './admin-events.js';
import { buildDefaultLibrary } from './rubric-defaults.js';
import { TEMPLATE } from './curriculum.js';
import { ANCHORS } from './demo-anchors.js';

const FIRST = ['נועה', 'יובל', 'מאיה', 'איתי', 'שירה', 'עידו', 'תמר', 'אורי', 'ליאור', 'דנה', 'רועי', 'נטע', 'גיל', 'הילה', 'אמיר', 'רוני', 'עומר', 'מיכל', 'אביב', 'יעל', 'ניר', 'שקד', 'אלון', 'רז', 'טל', 'ענבר', 'דור', 'גפן', 'ים', 'סתיו'];
const LAST = ['כהן', 'לוי', 'מזרחי', 'פרץ', 'ביטון', 'אברהם', 'פרידמן', 'דהן', 'אזולאי', 'שמעון'];
// כל קבוצה עוקבת אחר שלושה מטופלים עם אותו מצב בריאותי
const GROUP_NAMES = ['סוכרת מסוג 2', 'אוטם בשריר הלב', 'שבץ מוחי', 'אסתמה', 'קוליטיס כיבית', 'טרשת נפוצה', 'אי ספיקת כליות כרונית', 'אוסטאופורוזיס', 'מחלת פרקינסון', 'סרטן השד'];

// מספר גרסת נתוני הדמו. כשהוא עולה, דפדפן עם נתוני דמה ישנים נטען מחדש אוטומטית (נתוני דמה בלבד).
export const DEMO_SEED = 9;

const teacher = { role: 'teacher', userId: 'teacher' };

export function buildDemoState() {
  let s = emptyState();
  s = createCycle(s, { name: 'מחזור דמה תשפ"ז', start: '2026-09-01', end: '2027-06-30', defenseDate: '2027-06-15' });
  GROUP_NAMES.forEach((name, i) => { s = addGroup(s, { name, color: GROUP_COLORS[i], symbol: GROUP_SYMBOLS[i] }); });
  FIRST.forEach((f, i) => { s = addStudent(s, { name: `${f} ${LAST[i % LAST.length]}`, email: `student${String(i + 1).padStart(2, '0')}@example.invalid` }); });
  // שלושה תלמידים בכל קבוצה, למעט תלמיד אחד ללא קבוצה ותלמיד אחד לא פעיל.
  s.students.forEach((st, i) => {
    if (i === 29) return;
    s = assignStudent(s, st.id, s.groups[Math.floor(i / 3) % s.groups.length].id, '2026-09-01');
  });
  s = setStudentActive(s, s.students[27].id, false);

  const ids = {};
  for (const it of TEMPLATE) {
    s = T.addTemplateItem(s, { title: it.title, kind: it.kind, startOffset: it.startOffset, duration: it.duration, weight: it.weight, dependsOn: it.dep ? [ids[it.dep]] : [], links: [], requiresSubmission: !!it.sub });
    ids[it.key] = s.taskTemplate[s.taskTemplate.length - 1].id;
  }
  s = T.applyTemplate(s, { mode: 'replace' });

  // חופשות דמה (תאריכים משוערים, להמחשה בלבד)
  s = T.addVacation(s, { title: 'חגי תשרי (דמה)', start: '2026-09-11', end: '2026-10-04' });
  s = T.addVacation(s, { title: 'חנוכה (דמה)', start: '2026-12-04', end: '2026-12-11' });
  s = T.addVacation(s, { title: 'חופשת פסח (דמה)', start: '2027-04-14', end: '2027-04-30' });

  const task = Object.fromEntries(TEMPLATE.map((it) => [it.key, s.tasks.find((t) => t.title === it.title)]));

  // מחוון לכל משימה מנוקדת. מחוון פרק ד׳ מתפצל: החלק האישי והחלק הקבוצתי.
  s.rubricLibrary = buildDefaultLibrary();
  for (const it of TEMPLATE.filter((x) => x.rubric)) {
    s = K.assignRubric(s, teacher, task[it.key].id, `rbk_${it.rubric}`);
    if (it.part !== undefined) {
      const tr = K.taskRubricOf(s, task[it.key].id);
      s = K.updateTaskRubric(s, teacher, task[it.key].id, { name: it.title, criteria: [tr.criteria[it.part]] });
    }
  }
  return fillWork(s, task);
}

// הגשות, בדיקות, משוב וציונים לדוגמה
function fillWork(state, task) {
  let s = state;
  const [g0, g1, g2] = s.groups;
  const dor = s.students[26];
  const active = (g) => membersOf(s, g.id).filter((m) => m.active !== false);

  const submit = (t, unitType, unitId, userId, fileName, at, doc) => {
    s = S.submitFile(s, { role: 'student', userId }, { taskId: t.id, unitType, unitId, fileName, size: 240000, now: at });
    const x = S.latestOf(s, t.id, unitType, unitId);
    s = S.completeConversion(s, x.id, { ok: true, now: at });
    s.submissions.find((y) => y.id === x.id).demoFile = doc;
    return x.id;
  };
  const groupSubmit = (t, g, at, doc = 'demo-generic') => submit(t, 'group', g.id, active(g)[0].id, `${t.title.split(':')[0]} - ${g.name}.docx`, at, doc);
  const approve = (t, unitType, unitId, at) => {
    s = T.reviewCompletion(s, teacher, t.id, unitType, unitId, 'approve');
    const x = S.latestOf(s, t.id, unitType, unitId);
    if (x) s = F.setChecked(s, teacher, x.id, true, { now: at });
  };
  const comment = (submissionId, categoryId, text, key = null, studentId = null) => {
    s = R.addComment(s, teacher, { submissionId, categoryId, text, studentId, ...(key ? { scope: 'local', anchor: ANCHORS[key] } : { scope: 'general' }) });
    return s.comments.at(-1).id;
  };
  // ניקוד לפי המחוון: ערך לכל קריטריון, לפי הסדר. null = עוד לא נוקד
  const score = (submissionId, points) => {
    s = K.startScoring(s, teacher, submissionId);
    const criteria = K.sheetOf(s, submissionId).snapshot.criteria;
    points.forEach((v, i) => { if (v !== null) s = K.setPoints(s, teacher, submissionId, criteria[i].id, v); });
  };
  const publishGrade = (t, studentIds, at) => { s = P.publishTaskGrades(s, teacher, t.id, studentIds, { now: at }); };

  // אישור נושאים: כל הקבוצות הגישו ואושרו. ראיון היכרות: רוב התלמידים השלימו.
  s.groups.forEach((g, i) => { groupSubmit(task.approval, g, `2026-10-${18 + i}T16:00:00`); approve(task.approval, 'group', g.id, '2026-10-29T10:00:00'); });
  s.groups.slice(0, 8).forEach((g) => active(g).forEach((m) => {
    s = T.setProgress(s, teacher, task.interview1.id, 'student', m.id, 100);
    s = T.reviewCompletion(s, teacher, task.interview1.id, 'student', m.id, 'approve');
  }));

  // הקדמה: רוב הקבוצות הגישו, אחת באיחור ואחת עוד לא
  s.groups.slice(0, 9).forEach((g, i) => groupSubmit(task.intro, g, i === 8 ? '2026-11-15T21:00:00' : `2026-11-0${1 + i}T17:00:00`, i === 1 ? 'demo-intro' : 'demo-generic'));
  [0, 3, 5].forEach((i) => {
    const g = s.groups[i];
    score(S.latestOf(s, task.intro.id, 'group', g.id).id, [i === 5 ? 2 : 3]);
    s = G.setGradeFromSheet(s, teacher, S.latestOf(s, task.intro.id, 'group', g.id).id, { now: '2026-11-18T12:00:00' });
    approve(task.intro, 'group', g.id, '2026-11-18T12:00:00');
    publishGrade(task.intro, active(g).map((m) => m.id), '2026-11-19T08:00:00');
  });
  // דוגמה: נבדקה וסומנה "סיימתי לבדוק", והמשוב עוד לא נשלח
  const introB = S.latestOf(s, task.intro.id, 'group', g1.id).id;
  comment(introB, 'cat_advice', 'נימוק אישי ברור לבחירת הנושא. כדאי להוסיף נתון אפידמיולוגי עדכני ואת מקורו.', 'why');
  comment(introB, 'cat_structure', 'חסרה סקירה קצרה של פרקי העבודה.');
  score(introB, [2]);
  s = F.setChecked(s, teacher, introB, true, { note: 'לשלוח יחד עם שאר המשובים השבוע', now: '2026-11-18T13:00:00' });

  // פרק א׳: קבוצה אחת עברה את כל התהליך, אחת הוחזרה לתיקון, ואחרות ממתינות לבדיקה
  const chA = groupSubmit(task.chapterA, g0, '2026-12-01T18:30:00', 'demo-chapterA');
  const q = comment(chA, 'cat_science', 'הסבר מדויק. הוסיפו גם את תפקיד הכבד בשמירה על רמת הגלוקוז בצום.', 'insulin');
  comment(chA, 'cat_science', 'כמה הייתה הירידה ב-HbA1c, וכמה משתתפים היו? בלי מספרים אי אפשר להעריך את הממצא.', 'article');
  comment(chA, 'cat_advice', 'פרק ברור ומסודר. הקפידו על הפניה למקור בסוף כל פסקה.');
  s = F.publishFeedback(s, teacher, chA, { now: '2026-12-03T09:00:00' });
  s = F.addThread(s, { role: 'student', userId: active(g0)[0].id }, q, { kind: 'question', text: 'להוסיף גם את הגלוקגון לתשובה?', now: '2026-12-03T19:00:00' });
  score(chA, [5, 7, 2, 1.5, 2]);
  s = G.setGradeFromSheet(s, teacher, chA, { now: '2026-12-03T10:00:00' });
  approve(task.chapterA, 'group', g0.id, '2026-12-03T10:00:00');
  publishGrade(task.chapterA, active(g0).map((m) => m.id), '2026-12-03T12:00:00');

  [1, 3, 4, 5].forEach((i) => groupSubmit(task.chapterA, s.groups[i], `2026-12-0${i}T15:00:00`));
  const chAc = groupSubmit(task.chapterA, g2, '2026-12-02T20:00:00');
  comment(chAc, 'cat_structure', 'הפרק מועתק ברצף ממקור אחד. נדרש סיכום משלב בניסוח שלכם.');
  s = X.returnForCorrection(s, teacher, chAc, { text: 'לנסח מחדש את הרקע המדעי מכמה מקורות, ולהוסיף הפניות.', dueDate: '2026-12-24', now: '2026-12-08T11:00:00' });

  // פרק ב׳ של דור פרידמן: גרסה 1 הוחזרה לתיקון עם משוב, וגרסה 2 בבדיקה (הערות טיוטה וניקוד חלקי)
  const v1 = submit(task.chapterB, 'student', dor.id, dor.id, 'פרק ב - סיפור המטופל.docx', '2026-11-25T19:00:00', 'demo-chapterB-v1');
  score(v1, [0, 1, 3, 3, 10, 2, null]);
  s = K.setRisk(s, teacher, v1, 'identifying', true);
  comment(v1, 'cat_science', 'יש להסיר את שם המטופל. בעבודה מציינים רק את האות הראשונה של שמו.', 'fullName');
  const dopamine = comment(v1, 'cat_science', 'דופמין אינו חוצה את מחסום הדם-מוח. איזו תרופה המטופל מקבל, ומה קורה לה במוח?', 'dopamine');
  comment(v1, 'cat_wording', 'במינוח הרפואי: "נוגדי קרישת דם", ולא "מדללי דם".', 'thinners1');
  comment(v1, 'cat_structure', 'עץ המשפחה צריך להיות תרשים של שלושה דורות, ולא רשימה.');
  s = X.returnForCorrection(s, teacher, v1, { text: 'להסיר את שם המטופל, לתקן את ההסבר על הטיפול התרופתי ואת המינוח, ולהגיש גרסה מתוקנת.', dueDate: '2026-12-13', now: '2026-11-30T10:00:00' });
  const ask = F.addThread(s, { role: 'student', userId: dor.id }, dopamine, { kind: 'question', text: 'התרופה היא Levodopa. להסביר גם מה תפקיד ה-Carbidopa?', now: '2026-11-30T18:00:00' });
  s = F.addThread(ask, teacher, dopamine, { kind: 'answer', answersId: ask.threads.at(-1).id, text: 'כן, בשתי שורות: למה נותנים אותן יחד.', now: '2026-12-01T08:00:00' });
  s = F.setFixed(s, { role: 'student', userId: dor.id }, dopamine, true, { now: '2026-12-10T17:00:00' });

  const v2 = submit(task.chapterB, 'student', dor.id, dor.id, 'פרק ב - גרסה מתוקנת.docx', '2026-12-10T20:00:00', 'demo-chapterB-v2');
  comment(v2, 'cat_advice', 'השם הוסר וההסבר על Levodopa ו-Carbidopa מדויק. תיקון טוב.');
  comment(v2, 'cat_science', 'תיאור תסמין טוב (רעד במנוחה). חסרים תסמינים נוספים: נוקשות ואיטיות בתנועה.', 'diagnosis');
  comment(v2, 'cat_science', 'B12 נמוך: מה המשמעות אצל המטופל הזה? קשרו לממצאים.', 'b12');
  comment(v2, 'cat_wording', 'עדיין כתוב "מדללי דם". המינוח הנדרש: "נוגדי קרישת דם".', 'thinners2');
  comment(v2, 'cat_structure', 'עץ המשפחה עדיין כתוב כרשימה. יש לצייר תרשים.', 'family');
  comment(v2, 'cat_advice', 'חסר ראיון המעקב. הוא ייבדק לאחר שלושה חודשים מהראיון הראשון.');
  score(v2, [1, 1, 3, 4, 13, null, null]);
  s = F.setChecked(s, teacher, v2, false, { note: 'להשלים ניקוד לעץ המשפחה ולשלוח משוב' });
  return s;
}

// מצב כולל לדמו: מחזור א׳ המלא, ומחזור ב׳ קטן ונפרד (עם תלמידה אחת שמופיעה בשני המחזורים, מקרה נדיר).
// בנק המשימות משותף לשני המחזורים.
export function buildDemoRoot() {
  let root = C.migrate(buildDemoState());
  root.cycles[0].data.adminEvents = defaultAdminEvents(root.cycles[0]);
  const aId = root.activeCycleId;
  root = C.addCycle(root, { name: 'מחזור דמה תשפ"ח', start: '2027-09-01', end: '2028-06-30', defenseDate: '2028-06-15' });
  const bId = root.activeCycleId;
  root = C.applyToCycle(root, bId, (s) => {
    s = addGroup(s, { name: 'סוכרת מסוג 1', color: GROUP_COLORS[0], symbol: GROUP_SYMBOLS[0] });
    s = addGroup(s, { name: 'אפילפסיה', color: GROUP_COLORS[1], symbol: GROUP_SYMBOLS[1] });
    const names = ['גל אשכנזי', 'מור חביב', 'ערן סעדה', 'ליה בן דוד', 'תום רגב'];
    names.forEach((n, i) => { s = addStudent(s, { name: n, email: `cycleb${i + 1}@example.invalid` }); });
    s = addStudent(s, { name: 'שירה פרידמן', email: 'student05@example.invalid' });
    s.students.forEach((st, i) => { s = assignStudent(s, st.id, s.groups[i % 2].id, '2027-09-01'); });
    return T.applyTemplate(s, { mode: 'replace' });
  });
  // משימות בבנק שלא נוספו לאף מחזור: להדגמת ההוספה מהבנק למחזור
  for (const [title, kind, startOffset, duration] of [['פוסטר מדעי', 'group', 260, 21], ['סימולציה של הבחינה בעל פה', 'personal', 275, 10], ['מצגת סיכום לבית הספר', 'group', 280, 7]]) {
    root = C.applyToCycle(root, bId, (s) => T.addTemplateItem(s, { title, kind, startOffset, duration, weight: 0 }), { bankOnly: true });
  }
  return { ...C.setActiveCycle(root, aId), demoSeed: DEMO_SEED };
}
