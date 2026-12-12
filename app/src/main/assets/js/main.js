import { fetchDrugs, saveStudentResult, uploadDrugsSeed } from "./firebase_db.js";

const statusEl = document.getElementById("status");
const containerEl = document.getElementById("drugsContainer");
const reloadBtn = document.getElementById("reloadBtn");
const testSaveBtn = document.getElementById("testSaveBtn");
const seedDrugsBtn = document.getElementById("seedDrugsBtn");

const CACHE_KEY = "pharmasim_drugs_cache_v1";

const SAMPLE_DRUGS = {
  omeprazole_20: {
    drug_id: "omeprazole_20",
    trade_name_ar: "لوسيك / أوميبرازول ٢٠ ملغ",
    trade_name_en: "Losec / Omeprazole",
    scientific_name: "Omeprazole",
    concentration: "20 mg",
    dosage_form: "كبسولات (Capsules)",
    shelf_location: "رف الجهاز الهضمي - A1",
    box_model: "box_capsule",
    standard_dose: "كبسولة واحدة (20 ملغ) مرة واحدة يومياً صباحاً قبل الإفطار بـ 30 دقيقة"
  },
  antacid_mag_al: {
    drug_id: "antacid_mag_al",
    trade_name_ar: "مالوكس شراب معلق",
    trade_name_en: "Maalox Suspension",
    scientific_name: "Magnesium Hydroxide + Aluminum Hydroxide",
    concentration: "200 mg / 200 mg per 5 ml",
    dosage_form: "شراب معلق (Oral Suspension)",
    shelf_location: "رف الجهاز الهضمي - A2",
    box_model: "bottle_syrup",
    standard_dose: "5 إلى 10 مل بعد الوجبات بساعة وعند النوم (فصل ساعتين عن أي أدوية أخرى)"
  },
  paracetamol_500: {
    drug_id: "paracetamol_500",
    trade_name_ar: "بنادول / باراسيتامول ٥٠٠ ملغ",
    trade_name_en: "Panadol / Paracetamol",
    scientific_name: "Paracetamol (Acetaminophen)",
    concentration: "500 mg",
    dosage_form: "أقراص (Tablets)",
    shelf_location: "رف المسكنات وخافضات الحرارة - B1",
    box_model: "box_tablet",
    standard_dose: "قرص إلى قرصين (500 - 1000 ملغ) كل 4 إلى 6 ساعات عند اللزوم"
  },
  ibuprofen_400: {
    drug_id: "ibuprofen_400",
    trade_name_ar: "بروفين / إيبوبروفين ٤٠٠ ملغ",
    trade_name_en: "Brufen / Ibuprofen",
    scientific_name: "Ibuprofen",
    concentration: "400 mg",
    dosage_form: "أقراص مغلفة (Film-coated Tablets)",
    shelf_location: "رف المسكنات ومضادات الالتهاب - B2",
    box_model: "box_tablet",
    standard_dose: "قرص واحد (400 ملغ) كل 6 إلى 8 ساعات بعد الأكل"
  },
  ped_paracetamol_syrup: {
    drug_id: "ped_paracetamol_syrup",
    trade_name_ar: "شراب باراسيتامول للأطفال ١٢٠ ملغ / ٥ مل",
    trade_name_en: "Pediatric Paracetamol Syrup",
    scientific_name: "Paracetamol",
    concentration: "120 mg / 5 ml",
    dosage_form: "شراب فموي (Oral Syrup)",
    shelf_location: "قسم الأطفال - رف P1",
    box_model: "bottle_syrup",
    standard_dose: "10 - 15 ملغ لكل كغ من وزن الطفل كل 4 - 6 ساعات"
  },
  ors_sachets: {
    drug_id: "ors_sachets",
    trade_name_ar: "محلول الإماهة الفموية (أكياس)",
    trade_name_en: "Oral Rehydration Salts (ORS)",
    scientific_name: "Sodium Chloride + Potassium Chloride + Sodium Citrate + Glucose",
    concentration: "WHO Reduced Osmolarity Formula",
    dosage_form: "أكياس مسحوق للمحلول (Powder Sachets)",
    shelf_location: "رف الجهاز الهضمي - A3",
    box_model: "box_sachet",
    standard_dose: "تُذاب محتويات الكيس في كمية الماء المحددة ويُشرب بعد كل نوبة إسهال"
  },
  amlodipine_5: {
    drug_id: "amlodipine_5",
    trade_name_ar: "أملوديبين ٥ ملغ",
    trade_name_en: "Amlodipine",
    scientific_name: "Amlodipine Besylate",
    concentration: "5 mg",
    dosage_form: "أقراص (Tablets)",
    shelf_location: "قسم الأمراض المزمنة - الضغط والقلب - C1",
    box_model: "box_tablet",
    standard_dose: "قرص واحد (5 ملغ) مرة واحدة يومياً حسب وصفة الطبيب"
  }
};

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
      "قاعدة البيانات متصلة لكن المسار /drugs فارغ حالياً. اضغط على زر «رفع أدوية تجريبية لـ /drugs» أو ارفع ملف drugs.json في Realtime Database > Data."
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

seedDrugsBtn?.addEventListener("click", async () => {
  statusEl.textContent = "جاري رفع الأدوية التجريبية إلى /drugs...";
  try {
    await uploadDrugsSeed(SAMPLE_DRUGS);
    statusEl.textContent = "تم رفع الأدوية إلى /drugs بنجاح! جاري التحديث...";
    await loadDrugs();
  } catch (err) {
    console.error("Seed error:", err);
    statusEl.textContent = `فشل رفع الأدوية (${formatError(err)}) — تحقق من صلاحيات الكتابة في Firebase`;
  }
});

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
