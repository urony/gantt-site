// מערכת שהוקמה לפני 13.12.2026 שמרה בבנק המשימות את תוכנית הדוגמה הישנה. כאן היא מוחלפת בתוכנית הלימודים.
// ההחלפה נעשית מהאתר בפעולות הבנק הרגילות, ולכן פועלת גם אצל מורה שהשרת שלו עוד לא עודכן.
// משימות שכבר נוספו למחזור לא משתנות; המורה רק מקבל על כך הודעה.
import { TEMPLATE } from './curriculum.js';

export const OLD_PLAN_TITLES = new Set(['בחירת נושא וקבוצה', 'הצעת מחקר', 'יומן עבודה אישי', 'סיכום אישי קצר', 'סקירת ספרות', 'תכנון שיטת העבודה', 'איסוף נתונים', 'ניתוח ותוצאות', 'טיוטה ראשונה', 'תיקונים לפי משוב', 'רפלקציה אישית', 'הגשה סופית', 'הגנה בעל פה']);
const MIN_MATCHES = 5; // פחות מזה: כנראה משימות שהמורה הוסיף בעצמו, לא תוכנית הדוגמה

const isOld = (x) => OLD_PLAN_TITLES.has(x.title);

export function needsBankUpgrade(state) {
  const bank = (state && state.taskTemplate) || [];
  const old = bank.filter(isOld).length;
  if (old >= MIN_MATCHES) return true;
  // החלפה שנקטעה באמצע: נשארו כמה ישנות לצד משימות מהתוכנית החדשה
  return old > 0 && TEMPLATE.filter((it) => bank.some((t) => t.title === it.title)).length >= MIN_MATCHES;
}

export const cycleUsesOldPlan = (state) => ((state && state.tasks) || []).filter(isOld).length >= MIN_MATCHES;

// קודם מוסיפים את החדשות ורק אחר כך מוחקים את הישנות, כדי שקטיעה באמצע לא תשאיר בנק ריק.
// כל פעולת בנק מחזירה את המצב המעודכן, ולכן אין צורך בבקשה נוספת ביניהן (מול שרת Google כל בקשה היא שניות).
// onProgress({ done, total }) מעדכן את הממשק.
const stateOf = (r) => (r && Array.isArray(r.taskTemplate) ? r : null);
export async function upgradeBank(api, onProgress = () => {}) {
  let state = await api.getState();
  if (!needsBankUpgrade(state)) return false;
  const missing = TEMPLATE.filter((it) => !state.taskTemplate.some((t) => t.title === it.title)).length;
  const total = missing + state.taskTemplate.filter(isOld).length;
  let done = 0; onProgress({ done, total });
  const ids = {};
  for (const it of TEMPLATE) {
    let item = state.taskTemplate.find((t) => t.title === it.title);
    if (!item) {
      const r = await api.addTemplateItem({ title: it.title, kind: it.kind, startOffset: it.startOffset, duration: it.duration, weight: it.weight, dependsOn: it.dep && ids[it.dep] ? [ids[it.dep]] : [], links: [], requiresSubmission: !!it.sub });
      state = stateOf(r) || await api.getState();
      item = state.taskTemplate.find((t) => t.title === it.title);
      onProgress({ done: ++done, total });
    }
    ids[it.key] = item.id;
  }
  for (const old of state.taskTemplate.filter(isOld)) { await api.deleteTemplateItem(old.id); onProgress({ done: ++done, total }); }
  return true;
}
