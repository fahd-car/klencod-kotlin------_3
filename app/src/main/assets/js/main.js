import { fetchDrugs, saveStudentResult } from "./firebase_db.js";

const statusEl = document.getElementById("status");
const containerEl = document.getElementById("drugsContainer");
const reloadBtn = document.getElementById("reloadBtn");
const testSaveBtn = document.getElementById("testSaveBtn");

const CACHE_KEY = "pharmasim_drugs_cache_v1";

function formatError(err) {
  if (!err) return "خطأ غير معروف";
  if (typeof err === "string") return err;
  return err.message || err.code || String(err);
}

async function loadDrugs() {
  statusEl.textContent = "جاري جلب الأدوية من Firebase...";
  try {
    const drugs = await fetchDrugs();
    localStorage.setItem(CACHE_KEY, JSON.stringify(drugs));
    renderDrugs(drugs);
    statusEl.textContent = `تم تحميل ${drugs.length} دواءً من Firebase بنجاح`;
  } catch (error) {
    console.error("Error loading drugs:", error);
    const errText = formatError(error);
    const cachedRaw = localStorage.getItem(CACHE_KEY);

    if (cachedRaw) {
      const cachedDrugs = JSON.parse(cachedRaw);
      renderDrugs(cachedDrugs);
      statusEl.textContent = `تعذر الاتصال (${errText}) — عرض ${cachedDrugs.length} دواءً من الذاكرة المحلية`;
    } else {
      renderEmpty(
        `تعذر جلب البيانات من Firebase.\nالسبب: ${errText}\nتأكد من الإنترنت، رابط databaseURL، وقواعد Realtime Database.`
      );
      statusEl.textContent = `فشل الاتصال: ${errText}`;
    }
  }
}

function renderDrugs(drugs) {
  if (!Array.isArray(drugs) || drugs.length === 0) {
    renderEmpty(
      "قاعدة البيانات متصلة لكن المسار /drugs فارغ حالياً. ارفع ملف drugs.json في Realtime Database > Data."
    );
    return;
  }

  containerEl.innerHTML = drugs
    .map((drug) => {
      const tradeAr = drug.trade_name_ar || drug.name || drug.id;
      const tradeEn = drug.trade_name_en || "";
      const sci = drug.scientific_name || "";
      const conc = drug.concentration || "";
      const shelf = drug.shelf_location || "غير محدد";
      const dose = drug.standard_dose || "";

      return `
        <div class="drug-card">
          <div class="drug-name">${escapeHtml(tradeAr)} ${conc ? `(${escapeHtml(conc)})` : ""}</div>
          <div class="drug-meta">
            ${tradeEn ? `<div><strong>الاسم الإنجليزي:</strong> ${escapeHtml(tradeEn)}</div>` : ""}
            ${sci ? `<div><strong>المادة الفعالة:</strong> ${escapeHtml(sci)}</div>` : ""}
            <div><strong>الموقع في الصيدلية:</strong> ${escapeHtml(shelf)}</div>
            ${dose ? `<div><strong>الجرعة القياسية:</strong> ${escapeHtml(dose)}</div>` : ""}
          </div>
        </div>
      `;
    })
    .join("");
}

function renderEmpty(message) {
  containerEl.innerHTML = `<div class="empty">${escapeHtml(message).replaceAll("\n", "<br>")}</div>`;
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

reloadBtn.addEventListener("click", loadDrugs);

testSaveBtn.addEventListener("click", async () => {
  statusEl.textContent = "جاري حفظ نتيجة تجريبية في Firebase...";
  try {
    await saveStudentResult({
      studentName: "طالب تجريبي",
      caseId: "case_gerd_01",
      score: 90,
      selectedDrug: "omeprazole_20",
      notes: "اختبار اتصال من تطبيق KlenCode IDE"
    });
    statusEl.textContent = "تم حفظ النتيجة التجريبية في /student_results بنجاح";
  } catch (err) {
    console.error("Save error:", err);
    const errText = formatError(err);
    statusEl.textContent = `تعذر حفظ النتيجة (${errText}) — تحقق من صلاحيات الكتابة في Firebase`;
  }
});

loadDrugs();
