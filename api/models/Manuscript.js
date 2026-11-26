import { Schema, model } from "mongoose";

const ManuscriptSchema = new Schema({
    basicInfo: {
        code: { type: Number, unique: true },
        dewey_decimal: String,
    },

    titleInfo: {
        Title_Statement: String, // بيان العنوان
        responsibility_statement: String, // بيان المسئولية
        variant_title: String, // الشكل المغاير للعنوان
    },

    publicationDetails: {
        hijri_date: String, // تاريخ هجري
        gregorian_date: Number, // تاريخ ميلادي
    },

    PhysicalDescription: {
        page_count: String,
        paper_type: String,
        dimensions: String, // الأبعاد
        ink: String,
        carrier_type: String, // الوسيط المادي
        arrangement_statement: String, // تسجيل وتنظيم وترتيب المواد
    },

    notes: {
        general_notes: String, // تبصرة عامة
        script_type_notes: String, // تبصرة نوع الخط
        beginning_text: String, // أوله
        ending_text: String, // آخره
        scribe: String, // الناسخ
        scribe_location: {
            country: String,
            city: String,
        },
        auditions: String, // السماعات
        ijazas: String, // الإجازات
        condition: String, // حالة المخطوط
        bound_with: String, // معه
        contents: String, // المحتويات
        availability: String, // الإتاحة
        citations: String, // الاستشهادات والمراجع
        summary: String, // الملخص
        additional_physical_form_available_note: String, // تبصرة الشكل المادي الإضافي المتاح
        reproduction_note: String, // تبصرة الاستنساخ
        original_source_note: String, // ملاحظة المصدر الأصلي
        location_of_originals: {
            library_name: String,
            country: String,
            city: String,
            serialNumber: String,
        },
        usage_terms_note: String, // تبصرة الشروط التي تحكم الاستخدام والاستنساخ
        ownership_note: {
            owner_name: String, // اسم المالك أو الوصي
            owner_dates: String, // تواريخ المالك
            ownership_date: String, // تاريخ الملكية
            ownership_city: String, // مدينة الملكية
            ownership_country: String, // بلد الملكية
        },
        copyVersionNote: String, // نسخة ومذكرة تعريف الإصدار
        bindingInfo: String, // معلومات التجليد
        relatedPubsNote: String, // تبصرة مطبوعات عن المواد الموصوفة
        actionNote: String, // تبصرة إجراء
    },

    subjects: [
        { name: String, data: { type: Schema.Types.ObjectId, ref: "Concept" } },
    ],

    contributors: [
        {
            data: { type: Schema.Types.ObjectId, ref: "Person" },
            task: String, //"مؤلف" "ناسخ"

            relate_to_text: String,

            analytical_title: String,//العنوان التحليلي

            shared_role: String,

            authorship_place: {
                country: String,
                city: String,
            },
        },
    ],

    storageInfo: {
        name: String,
        country: String,
        city: String,
        storage_date: String,
    },

    additionalInfo: {
        manuscript_language: {
            name: String,
        },
        manuscript_era: {
            name: String,
        },
    },

    // مصفوفة  بحث
    keywords: [String],
});

export const Manuscript = model("Manuscript", ManuscriptSchema);
