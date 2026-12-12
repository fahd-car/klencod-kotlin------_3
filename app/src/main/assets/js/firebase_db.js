import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-app.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-analytics.js";
import {
  getDatabase,
  ref,
  get,
  set,
  push,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.5.0/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyCCR2cAfIP7AE12kVEZ7_Tb9HOrAggpqa8",
  authDomain: "tatbac-b5351.firebaseapp.com",
  // تأكد من مطابقة هذا الرابط لرابط Realtime Database في لوحة Firebase لمشروع tatbac-b5351
  databaseURL: "https://tatbac-b5351-default-rtdb.firebaseio.com",
  projectId: "tatbac-b5351",
  storageBucket: "tatbac-b5351.firebasestorage.app",
  messagingSenderId: "845433164716",
  appId: "1:845433164716:web:73d51cdd489f6b899b6009",
  measurementId: "G-GXRYL5BZLQ"
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

let analytics = null;
try {
  analytics = getAnalytics(app);
} catch (e) {
  console.warn("Analytics skipped:", e);
}

// جلب جميع الأدوية من المسار /drugs
export async function fetchDrugs() {
  const snapshot = await get(ref(db, "drugs"));
  if (!snapshot.exists()) return [];
  const raw = snapshot.val();
  return Object.entries(raw).map(([id, item]) => ({ id, ...item }));
}

// رفع أو استبدال قائمة الأدوية دفعة واحدة في /drugs
export async function uploadDrugsSeed(drugsObject) {
  await set(ref(db, "drugs"), drugsObject);
}

// جلب جميع الحالات المرضية من المسار /cases
export async function fetchCases() {
  const snapshot = await get(ref(db, "cases"));
  if (!snapshot.exists()) return [];
  const raw = snapshot.val();
  return Object.entries(raw).map(([id, item]) => ({ id, ...item }));
}

// حفظ نتيجة الطالب في المسار /student_results
export async function saveStudentResult(resultData) {
  const resultsRef = ref(db, "student_results");
  return await push(resultsRef, {
    ...resultData,
    createdAt: serverTimestamp()
  });
}

export { app, db, analytics };
