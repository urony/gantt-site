// גרסת הפרוטוקול בין האתר (לקוח) לשרת של המורה. האתר מתעדכן מיד אצל כולם, ושרת כל מורה מתעדכן ברקע (ברירת מחדל: הפצה מלאה, 100%; הפצה מדורגת אפשרית אך אינה נדרשת),
// ולכן שני הצדדים חייבים להבין זה את זה בטווח גרסאות (COMPATIBILITY_POLICY.md, סעיף 6).
//  * API_VERSION: הגרסה שהבנייה הזאת "מדברת". מעלים אותה רק כשמשתנה חוזה הבקשות/תשובות באופן שגרסה ישנה אינה מבינה.
//  * MIN_CLIENT_API: הלקוח הישן ביותר שהשרת עדיין משרת. לקוח ישן יותר מקבל client_outdated ("לטעון מחדש").
//  * MIN_SERVER_API: השרת הישן ביותר שהלקוח עדיין עובד איתו. שרת ישן יותר מקבל server_outdated ("המורה עדיין לא עודכן").
// חסר מספר (לקוח או שרת מלפני המנגנון) נחשב גרסה 1.
export const API_VERSION = 3; // 3: פעולות חדשות importVacations, updateVacation, setCycleSchool (ייבוא חופשות משרד החינוך)
export const MIN_CLIENT_API = 1;
export const MIN_SERVER_API = 1;
export const LEGACY_API = 1;

export const CLIENT_OUTDATED_MESSAGE = 'גרסת האתר שנטענה אצלך ישנה מדי. יש לרענן את הדף (Ctrl+F5) ואז להיכנס שוב.';
export const SERVER_OUTDATED_MESSAGE = 'הפעולה הזאת דורשת עדכון של המערכת, והעדכון עדיין לא הותקן אצלכם. הוא מותקן אוטומטית ברקע, בדרך כלל תוך יממה. עד אז כל שאר המערכת ממשיכה לעבוד כרגיל. אם זה נמשך יותר מיום, פנו לתמיכה.';

export const apiOf = (v) => (Number.isInteger(v) && v >= 1 ? v : LEGACY_API);

// יכולות שדורשות גרסת שרת מינימלית. לקוח חדש מול שרת שעדיין לא עודכן מציג את SERVER_OUTDATED_MESSAGE ולא שגיאה טכנית.
// שרת שאינו מדווח גרסה (null) נבדק בפועל: פעולה לא מוכרת (unknown_action) מומרת לאותה הודעה ב-outdatedServerMessage.
export const FEATURE_MIN_API = { moeVacations: 3 };
export const serverSupports = (serverApi, feature) => serverApi == null || apiOf(serverApi) >= (FEATURE_MIN_API[feature] || 1);
export const outdatedServerMessage = (e) => (e && e.code === 'unknown_action' ? SERVER_OUTDATED_MESSAGE : null);
