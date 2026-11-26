import mongoose from "mongoose";
import ExcelJS from "exceljs";
import path from "path";
import dotenv from "dotenv";
import { Manuscript } from "../models/Manuscript.js"; // عدّل المسار حسب مكان الموديل عندك
import "../models/Person.js"; // عشان Mongoose يتعرف على ref: "Person"
import "../models/Concept.js"; // عشان Mongoose يتعرف على ref: "Concept"

dotenv.config();

// دالة معالجة التاريخ وتحويل 9999 إلى "بدون تاريخ"
const formatDate = (val) => {
    if (val === null || val === undefined) return "";
    const str = String(val).trim();
    if (!str || str === "9999") return "بدون تاريخ";
    return str;
};

// دالة لتجميع قيم متعددة في نفس الخلية بسطر جديد مع تجاهل القيم الفارغة
const joinValues = (arr) =>
    arr.filter((v) => v && String(v).trim() !== "").join("\n");

export const runExport = async () => {
    try {
        const mongoUri = process.env.MONGO_URI || process.env.DATABASE_URL;
        if (!mongoUri)
            throw new Error("رابط قاعدة البيانات غير موجود في ملف .env");

        console.log("⏳ جاري الاتصال بقاعدة البيانات...");
        await mongoose.connect(mongoUri);
        console.log("✅ تم الاتصال بنجاح!");

        const manuscripts = await Manuscript.find({})
            .select("-keywords -__v")
            .populate("contributors.data")
            .populate("subjects.data")
            .sort({ "basicInfo.code": 1 })
            .lean();

        console.log(`📊 جاري تجهيز ${manuscripts.length} مخطوطة...`);

        const workbook = new ExcelJS.Workbook();
        const ws = workbook.addWorksheet("مستوى المخطوطات", {
            views: [{ rightToLeft: true }],
        });

        // =========================================================================
        // 1. بناء صفوف الترويسة الثلاثة (79 عمود من A إلى CA)
        // =========================================================================
        const row1 = [
            "كود المخطوطة",
            "رقم تصنيف ديوي العشري",
            "المؤلف",
            "",
            "",
            "",
            "",
            "",
            "",
            "",
            "", // C1:K1
            "عنوان",
            "",
            "", // L1:N1
            "بيانات النشر",
            "", // O1:P1
            "الوصف المادي",
            "",
            "",
            "",
            "",
            "", // Q1:V1
            "التبصرات",
            "",
            "",
            "",
            "",
            "",
            "",
            "",
            "",
            "",
            "",
            "",
            "",
            "",
            "",
            "",
            "",
            "",
            "",
            "",
            "",
            "",
            "",
            "",
            "",
            "",
            "",
            "",
            "",
            "",
            "",
            "", // W1:BB1
            "الموضوع",
            "",
            "",
            "",
            "",
            "",
            "",
            "", // BC1:BJ1
            "المشاركون",
            "",
            "",
            "",
            "",
            "",
            "",
            "",
            "",
            "",
            "", // BK1:BU1
            "معلومات التخزين",
            "",
            "",
            "", // BV1:BY1
            "لغة المخطوط",
            "عصر المخطوطة", // BZ1, CA1
        ];

        const row2 = [
            "",
            "", // A, B
            "اسم شخص",
            "تاريخ الميلاد",
            "تاريخ الوفاة",
            "مكان الميلاد",
            "",
            "مكان الوفاة",
            "",
            "الدور",
            "ملاحظات", // C..K
            "بيان العنوان",
            "بيان المسئولية",
            "الشكل المغاير للعنوان", // L..N
            "تاريخ ميلادي",
            "تاريخ هجري", // O..P
            "عدد الأوراق",
            "نوع الورق",
            "الأبعاد",
            "الحبر",
            "الوسيط المادي",
            "تسجيل تنظيم وترتيب المواد", // Q..V
            "تبصرة عامة",
            "تبصرة نوع الخط",
            "أوله",
            "آخره",
            "الناسخ",
            "مكان النسخ",
            "",
            "السماعات",
            "الإجازات",
            "حالة المخطوط",
            "معه",
            "المحتويات",
            "الإتاحة",
            "الاستشهاد والمراجعة",
            "الملخص",
            "تبصرة الشكل المادي الإضافي المتاح",
            "تبصرة الاستنساخ",
            "ملاحظة المصدر الأصلي",
            "ملاحظة موقع الأصول / المتكررات",
            "",
            "",
            "",
            "تبصرة الشروط التي تحكم الاستخدام والاستنساخ",
            "تبصرة الملكية",
            "",
            "",
            "",
            "",
            "نسخة ومذكرة تعريف الإصدار",
            "معلومات التجليد",
            "تبصرة مطبوعات عن المواد الموصوفة",
            "تبصرة إجراء", // W..BB
            "شخص",
            "",
            "",
            "",
            "",
            "",
            "",
            "موضوع", // BC..BJ
            "العلاقة مع النص",
            "اسم الشخص",
            "تاريخ الميلاد",
            "تاريخ الوفاة",
            "مكان الميلاد",
            "",
            "مكان الوفاة",
            "",
            "الدور",
            "العنوان",
            "ملاحظات", // BK..BU
            "مكان المكتبة",
            "",
            "",
            "تاريخ التخزين", // BV..BY
            "",
            "", // BZ, CA
        ];

        const row3 = [
            "",
            "", // A, B
            "",
            "",
            "",
            "المدينة",
            "البلد",
            "المدينة",
            "البلد",
            "",
            "", // C..K
            "",
            "",
            "", // L..N
            "",
            "", // O..P
            "",
            "",
            "",
            "",
            "",
            "", // Q..V
            "",
            "",
            "",
            "",
            "",
            "البلد",
            "المدينة",
            "",
            "",
            "",
            "",
            "",
            "",
            "",
            "",
            "",
            "",
            "",
            "اسم المكتبة",
            "المدينة",
            "البلد",
            "رقم التسلسلي",
            "",
            "اسم المالك أو الوصي",
            "تواريخ المالك",
            "تاريخ الملكية",
            "مدينة الملكية",
            "بلد الملكية",
            "",
            "",
            "",
            "", // W..BB
            "اسم الشخص",
            "تاريخ الميلاد",
            "تاريخ الوفاة",
            "مدينة الميلاد",
            "بلد الميلاد",
            "مدينة الوفاة",
            "بلد الوفاة",
            "", // BC..BJ
            "",
            "",
            "",
            "",
            "المدينة",
            "البلد",
            "المدينة",
            "البلد",
            "",
            "",
            "", // BK..BU
            "المكتبة",
            "المدينة",
            "البلد",
            "", // BV..BY
            "",
            "", // BZ, CA
        ];

        ws.addRow(row1);
        ws.addRow(row2);
        ws.addRow(row3);

        // =========================================================================
        // 2. دمج الخلايا (Merged Cells) مطابق تمامًا لملف المستويات.xlsx
        // =========================================================================
        const merges = [
            // دمج رأسي للأعمدة الفردية من الصف 1 إلى 3
            "A1:A3",
            "B1:B3",
            "BZ1:BZ3",
            "CA1:CA3",

            // دمج الصف الأول (العناوين الرئيسية)
            "C1:K1", // المؤلف
            "L1:N1", // عنوان
            "O1:P1", // بيانات النشر
            "Q1:V1", // الوصف المادي
            "W1:BB1", // التبصرات
            "BC1:BJ1", // الموضوع
            "BK1:BU1", // المشاركون
            "BV1:BY1", // معلومات التخزين

            // دمج الصف الثاني مع الثالث (العناوين الفرعية التي ليس لها تفرع ثالث)
            "C2:C3",
            "D2:D3",
            "E2:E3",
            "J2:J3",
            "K2:K3",
            "L2:L3",
            "M2:M3",
            "N2:N3",
            "O2:O3",
            "P2:P3",
            "Q2:Q3",
            "R2:R3",
            "S2:S3",
            "T2:T3",
            "U2:U3",
            "V2:V3",
            "W2:W3",
            "X2:X3",
            "Y2:Y3",
            "Z2:Z3",
            "AA2:AA3",
            "AD2:AD3",
            "AE2:AE3",
            "AF2:AF3",
            "AG2:AG3",
            "AH2:AH3",
            "AI2:AI3",
            "AJ2:AJ3",
            "AK2:AK3",
            "AL2:AL3",
            "AM2:AM3",
            "AN2:AN3",
            "AS2:AS3",
            "AY2:AY3",
            "AZ2:AZ3",
            "BA2:BA3",
            "BB2:BB3",
            "BJ2:BJ3",
            "BK2:BK3",
            "BL2:BL3",
            "BM2:BM3",
            "BN2:BN3",
            "BS2:BS3",
            "BT2:BT3",
            "BU2:BU3",
            "BY2:BY3",

            // دمج أفقي في الصف الثاني (العناوين التي تحتها تفرعات في الصف الثالث)
            "F2:G2", // المؤلف -> مكان الميلاد (المدينة، البلد)
            "H2:I2", // المؤلف -> مكان الوفاة (المدينة، البلد)
            "AB2:AC2", // التبصرات -> مكان النسخ (البلد، المدينة)
            "AO2:AR2", // التبصرات -> موقع الأصول (اسم المكتبة، المدينة، البلد، رقم التسلسلي)
            "AT2:AX2", // التبصرات -> تبصرة الملكية (5 حقول)
            "BC2:BI2", // الموضوع -> شخص (7 حقول)
            "BO2:BP2", // المشاركون -> مكان الميلاد (المدينة، البلد)
            "BQ2:BR2", // المشاركون -> مكان الوفاة (المدينة، البلد)
            "BV2:BX2", // معلومات التخزين -> مكان المكتبة (المكتبة، المدينة، البلد)
        ];

        merges.forEach((range) => ws.mergeCells(range));

        // =========================================================================
        // 3. تعبئة البيانات من MongoDB
        // =========================================================================
        for (const ms of manuscripts) {
            const allContribs = Array.isArray(ms.contributors)
                ? ms.contributors
                : [];

            // فصل المؤلفين (task === "مؤلف") عن باقي المشاركين
            const authors = allContribs.filter(
                (c) => (c.task || "").trim() === "مؤلف",
            );
            const participants = allContribs.filter(
                (c) => (c.task || "").trim() !== "مؤلف",
            );

            // دالة لاستخراج بيانات مجموعة من الأشخاص (سواء مؤلفين أو مشاركين)
            const extractPeopleFields = (list) => {
                return {
                    relations: joinValues(list.map((c) => c.relate_to_text)),
                    names: joinValues(list.map((c) => c.data?.name)),
                    birthDates: joinValues(
                        list.map((c) =>
                            c.data?.birth_date
                                ? formatDate(c.data.birth_date)
                                : "",
                        ),
                    ),
                    deathDates: joinValues(
                        list.map((c) =>
                            c.data?.death_date
                                ? formatDate(c.data.death_date)
                                : "",
                        ),
                    ),
                    birthCities: joinValues(
                        list.map((c) => c.data?.birth_place?.city),
                    ),
                    birthCountries: joinValues(
                        list.map((c) => c.data?.birth_place?.country),
                    ),
                    deathCities: joinValues(
                        list.map((c) => c.data?.death_place?.city),
                    ),
                    deathCountries: joinValues(
                        list.map((c) => c.data?.death_place?.country),
                    ),
                    roles: joinValues(
                        list.map((c) => c.task || c.data?.author_role),
                    ),
                    analyticalTitles: joinValues(
                        list.map((c) => c.analytical_title),
                    ),
                    comments: joinValues(list.map((c) => c.data?.comments)),
                };
            };

            const authData = extractPeopleFields(authors);
            const partData = extractPeopleFields(participants);

            // استخراج الموضوعات
            const subjectsList = Array.isArray(ms.subjects) ? ms.subjects : [];
            const subjectsNames = joinValues(
                subjectsList.map((s) => s.data?.name || s.name),
            );

            // صف البيانات بالترتيب الدقيق للأعمدة الـ 79 (A إلى CA)
            const dataRow = [
                // A - B: البيانات الأساسية
                ms.basicInfo?.code ?? "",
                ms.basicInfo?.dewey_decimal || "",

                // C - K: المؤلف (9 أعمدة)
                authData.names,
                authData.birthDates,
                authData.deathDates,
                authData.birthCities,
                authData.birthCountries,
                authData.deathCities,
                authData.deathCountries,
                authData.roles,
                authData.comments,

                // L - N: عنوان (3 أعمدة)
                ms.titleInfo?.Title_Statement || "",
                ms.titleInfo?.responsibility_statement || "",
                ms.titleInfo?.variant_title || "",

                // O - P: بيانات النشر (عمودان) - O تاريخ ميلادي، P تاريخ هجري
                formatDate(ms.publicationDetails?.gregorian_date),
                formatDate(ms.publicationDetails?.hijri_date),

                // Q - V: الوصف المادي (6 أعمدة)
                ms.PhysicalDescription?.page_count || "",
                ms.PhysicalDescription?.paper_type || "",
                ms.PhysicalDescription?.dimensions || "",
                ms.PhysicalDescription?.ink || "",
                ms.PhysicalDescription?.carrier_type || "",
                ms.PhysicalDescription?.arrangement_statement || "",

                // W - BB: التبصرات (32 عمود)
                ms.notes?.general_notes || "",
                ms.notes?.script_type_notes || "",
                ms.notes?.beginning_text || "",
                ms.notes?.ending_text || "",
                ms.notes?.scribe || "",
                ms.notes?.scribe_location?.country || "",
                ms.notes?.scribe_location?.city || "",
                ms.notes?.auditions || "",
                ms.notes?.ijazas || "",
                ms.notes?.condition || "",
                ms.notes?.bound_with || "",
                ms.notes?.contents || "",
                ms.notes?.availability || "",
                ms.notes?.citations || "",
                ms.notes?.summary || "",
                ms.notes?.additional_physical_form_available_note || "",
                ms.notes?.reproduction_note || "",
                ms.notes?.original_source_note || "",
                ms.notes?.location_of_originals?.library_name || "",
                ms.notes?.location_of_originals?.city || "",
                ms.notes?.location_of_originals?.country || "",
                ms.notes?.location_of_originals?.serialNumber || "",
                ms.notes?.usage_terms_note || "",
                ms.notes?.ownership_note?.owner_name || "",
                ms.notes?.ownership_note?.owner_dates || "",
                formatDate(ms.notes?.ownership_note?.ownership_date),
                ms.notes?.ownership_note?.ownership_city || "",
                ms.notes?.ownership_note?.ownership_country || "",
                ms.notes?.copyVersionNote || "",
                ms.notes?.bindingInfo || "",
                ms.notes?.relatedPubsNote || "",
                ms.notes?.actionNote || "",

                // BC - BJ: الموضوع (7 أعمدة موضوع كشخص + عمود الموضوع)
                "",
                "",
                "",
                "",
                "",
                "",
                "", // حقول الموضوع كشخص (غير موجودة في السكيما الحالية فتترك فارغة للحفاظ على الهيكل)
                subjectsNames,

                // BK - BU: المشاركون (11 عمود مرتبة حسب MARC: $i, $a, $d, $e, $t)
                partData.relations, // BK: العلاقة مع النص ($i)
                partData.names, // BL: اسم الشخص ($a)
                partData.birthDates, // BM: تاريخ الميلاد ($d)
                partData.deathDates, // BN: تاريخ الوفاة ($d)
                partData.birthCities, // BO: مدينة الميلاد
                partData.birthCountries, // BP: بلد الميلاد
                partData.deathCities, // BQ: مدينة الوفاة
                partData.deathCountries, // BR: بلد الوفاة
                partData.roles, // BS: الدور ($e)
                partData.analyticalTitles, // BT: العنوان التحليلي ($t)
                partData.comments, // BU: ملاحظات

                // BV - BY: معلومات التخزين (4 أعمدة)
                ms.storageInfo?.name || "",
                ms.storageInfo?.city || "",
                ms.storageInfo?.country || "",
                formatDate(ms.storageInfo?.storage_date),

                // BZ - CA: اللغة والعصر (عمودان)
                ms.additionalInfo?.manuscript_language?.name || "",
                ms.additionalInfo?.manuscript_era?.name || "",
            ];

            const addedRow = ws.addRow(dataRow);
            addedRow.alignment = {
                vertical: "top",
                horizontal: "right",
                wrapText: true,
            };
        }

        // =========================================================================
        // 4. تنسيق الهيدر وعرض الأعمدة
        // =========================================================================
        const headerColors = ["FF3B2818", "FF5C4028", "FF7A583A"]; // تدرج بني متناسق للصفوف الثلاثة
        [1, 2, 3].forEach((rowIdx, i) => {
            const r = ws.getRow(rowIdx);
            r.height = 26;
            r.eachCell((cell) => {
                cell.font = {
                    bold: true,
                    color: { argb: "FFFFFFFF" },
                    size: 11,
                };
                cell.fill = {
                    type: "pattern",
                    pattern: "solid",
                    fgColor: { argb: headerColors[i] },
                };
                cell.alignment = {
                    vertical: "middle",
                    horizontal: "center",
                    wrapText: true,
                };
                cell.border = {
                    top: { style: "thin", color: { argb: "FFD9CBB8" } },
                    left: { style: "thin", color: { argb: "FFD9CBB8" } },
                    bottom: { style: "thin", color: { argb: "FFD9CBB8" } },
                    right: { style: "thin", color: { argb: "FFD9CBB8" } },
                };
            });
        });

        // ضبط عرض افتراضي مناسب لجميع الأعمدة الـ 79
        ws.columns.forEach((col, index) => {
            // أعمدة النصوص الطويلة تأخذ عرض أكبر
            const wideCols = [2, 11, 12, 22, 24, 25, 33, 36, 63, 71]; // 0-based index
            col.width = wideCols.includes(index) ? 32 : 18;
        });

        // تجميد أول 3 صفوف للترويسة وأول عمودين (الكود وديوي) لسهولة التصفح والإحصاء
        ws.views = [
            { rightToLeft: true, state: "frozen", xSplit: 2, ySplit: 3 },
        ];

        const outputPath = path.join(
            process.cwd(),
            "Gawhar_Levels_Export.xlsx",
        );
        await workbook.xlsx.writeFile(outputPath);

        console.log(
            `🎉 تم استخراج الملف بنجاح بنفس هيكل المستويات في:\n${outputPath}`,
        );
    } catch (error) {
        console.error("❌ حدث خطأ أثناء التصدير:", error);
    } finally {
        await mongoose.disconnect();
        process.exit(0);
    }
};
