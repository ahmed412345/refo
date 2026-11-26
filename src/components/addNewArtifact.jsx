/* Created by Ahmed Eltahan - 2026 */
import { useState, useEffect, useRef } from "react";
import {
    Loader2,
    CheckCircle2,
    AlertCircle,
    Plus,
    Trash2,
    Landmark,
    Box,
    Ruler,
    Image as ImageIcon,
    Globe,
    Layers,
} from "lucide-react";
import { addArtifact } from "../services/addArtifact";
import CurrentLocationField from "./CurrentLocationField";

const DRAFT_KEY = "add-artifact-draft-v1";

const createLocalizedFields = () => ({
    name: "",
    about: "",
    objectType: "",
    period: "",
    artist: "",
    excavationPlace: "",
    excavator: "",
    story: "",
    materials: [""],
});

const createEmptyForm = () => ({
    ar: createLocalizedFields(),
    en: createLocalizedFields(),
    model3D: "",
    dimensions: {
        length: "",
        width: "",
        height: "",
        unit: "cm",
    },
    currentLocation: "", // هيتم ربطه بالـ Component المنفصل بتاع المتاحف
    pics: [""],
});

// قراءة المسودة المحفوظة (لو موجودة وسليمة)
const loadDraft = () => {
    try {
        const raw = localStorage.getItem(DRAFT_KEY);
        if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed?.ar && parsed?.en && parsed?.dimensions) {
                return parsed;
            }
        }
    } catch {
        /* تجاهل أي خطأ وابدأ بنموذج فاضي */
    }
    return createEmptyForm();
};

const AddNewArtifactPage = () => {
    const [loading, setLoading] = useState(false);
    const [status, setStatus] = useState({ type: "", message: "" });

    const skipNextSave = useRef(false);
    const [formData, setFormData] = useState(loadDraft);

    // حفظ تلقائي للمسودة مع كل تعديل
    useEffect(() => {
        if (skipNextSave.current) {
            skipNextSave.current = false;
            return;
        }
        try {
            localStorage.setItem(DRAFT_KEY, JSON.stringify(formData));
        } catch {
            /* التخزين ممتلئ أو ممنوع */
        }
    }, [formData]);

    // تحديث الحقول النصية داخل ar أو en
    const handleLocalizedChange = (lang, field, value) => {
        setFormData((prev) => ({
            ...prev,
            [lang]: {
                ...prev[lang],
                [field]: value,
            },
        }));
    };

    // إدارة مصفوفة المواد (materials) لكل لغة
    const handleMaterialChange = (lang, index, value) => {
        const updated = [...formData[lang].materials];
        updated[index] = value;
        setFormData((prev) => ({
            ...prev,
            [lang]: {
                ...prev[lang],
                materials: updated,
            },
        }));
    };

    const handleAddMaterial = (lang) => {
        setFormData((prev) => ({
            ...prev,
            [lang]: {
                ...prev[lang],
                materials: [...prev[lang].materials, ""],
            },
        }));
    };

    const handleRemoveMaterial = (lang, index) => {
        if (formData[lang].materials.length === 1) return;
        const updated = formData[lang].materials.filter((_, i) => i !== index);
        setFormData((prev) => ({
            ...prev,
            [lang]: {
                ...prev[lang],
                materials: updated,
            },
        }));
    };

    // تحديث الأبعاد (dimensions)
    const handleDimensionChange = (field, value) => {
        setFormData((prev) => ({
            ...prev,
            dimensions: {
                ...prev.dimensions,
                [field]: value,
            },
        }));
    };

    // إدارة مصفوفة الصور (pics)
    const handlePicChange = (index, value) => {
        const updated = [...formData.pics];
        updated[index] = value;
        setFormData((prev) => ({ ...prev, pics: updated }));
    };

    const handleAddPic = () => {
        setFormData((prev) => ({ ...prev, pics: [...prev.pics, ""] }));
    };

    const handleRemovePic = (index) => {
        if (formData.pics.length === 1) return;
        const updated = formData.pics.filter((_, i) => i !== index);
        setFormData((prev) => ({ ...prev, pics: updated }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // 1. التحقق من الحقول الإلزامية باللغتين (name, about, objectType, period)
        const isArComplete =
            formData.ar.name.trim() &&
            formData.ar.about.trim() &&
            formData.ar.objectType.trim() &&
            formData.ar.period.trim();

        const isEnComplete =
            formData.en.name.trim() &&
            formData.en.about.trim() &&
            formData.en.objectType.trim() &&
            formData.en.period.trim();

        if (!isArComplete || !isEnComplete) {
            setStatus({
                type: "error",
                message:
                    "يرجى ملء الحقول الإلزامية (الاسم، النبذة، نوع القطعة، الفترة التاريخية) باللغتين العربية والإنجليزية.",
            });
            return;
        }

        // 2. التحقق من الموقع الحالي (المتحف)
        if (!formData.currentLocation.trim()) {
            setStatus({
                type: "error",
                message: "يرجى اختيار الموقع الحالي (المتحف) للأثر.",
            });
            return;
        }

        setLoading(true);
        setStatus({ type: "", message: "" });

        try {
            // تجهيز الأبعاد (إرسال الأرقام الموجودة فقط)
            const dimensionsPayload = {
                unit: formData.dimensions.unit || "cm",
                ...(formData.dimensions.length !== "" && {
                    length: parseFloat(formData.dimensions.length),
                }),
                ...(formData.dimensions.width !== "" && {
                    width: parseFloat(formData.dimensions.width),
                }),
                ...(formData.dimensions.height !== "" && {
                    height: parseFloat(formData.dimensions.height),
                }),
            };

            const payload = {
                ar: {
                    ...formData.ar,
                    materials: formData.ar.materials
                        .map((m) => m.trim())
                        .filter(Boolean),
                },
                en: {
                    ...formData.en,
                    materials: formData.en.materials
                        .map((m) => m.trim())
                        .filter(Boolean),
                },
                model3D: formData.model3D.trim() || undefined,
                dimensions: dimensionsPayload,
                currentLocation: formData.currentLocation,
                pics: formData.pics.map((p) => p.trim()).filter(Boolean),
            };

            await addArtifact(payload);

            setStatus({
                type: "success",
                message: "تمت إضافة الأثر بنجاح وبدعم كامل للغتين!",
            });

            // مسح المسودة وتفريغ الفورم بعد النجاح
            try {
                localStorage.removeItem(DRAFT_KEY);
            } catch {
                /* تجاهل */
            }
            skipNextSave.current = true;
            setFormData(createEmptyForm());
        } catch (error) {
            setStatus({
                type: "error",
                message: error.message || "حدث خطأ أثناء حفظ الأثر",
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div
            className="min-h-screen bg-gradient-to-br from-gray-50 via-gray-100/50 to-gray-50 py-10 px-4 sm:px-6 lg:px-8 dir-rtl"
            dir="rtl"
        >
            <div className="max-w-5xl mx-auto">
                {/* الهيدر */}
                <div className="bg-white p-6 sm:p-8 rounded-3xl shadow-sm border border-gray-100 mb-8 flex items-center justify-between flex-wrap gap-4">
                    <div className="flex items-center gap-4">
                        <div className="w-14 h-14 rounded-2xl bg-accent/10 flex items-center justify-center text-accent">
                            <Landmark className="w-8 h-8" />
                        </div>
                        <div>
                            <h1 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight">
                                لوحة إضافة أثر ثنائي اللغة
                            </h1>
                            <p className="text-gray-500 text-sm mt-1">
                                أضف بيانات القطعة الأثرية وتفاصيلها التاريخية
                                والفنية باللغتين العربية والإنجليزية.
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2 bg-accent/5 border border-accent/20 px-4 py-2 rounded-xl text-accent text-sm font-bold">
                        <Globe size={18} />
                        <span>عربي / English</span>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-8">
                    {/* 1. البيانات ثنائية اللغة */}
                    <div className="bg-white p-6 sm:p-8 rounded-3xl shadow-sm border border-gray-100 space-y-6">
                        <div className="flex items-center gap-2 border-b border-gray-100 pb-4">
                            <span className="w-3 h-3 rounded-full bg-accent"></span>
                            <h2 className="text-xl font-bold text-gray-800">
                                1. البيانات الأساسية والتاريخية (Artifact
                                Details)
                            </h2>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            {/* العمود العربي */}
                            <div className="bg-gray-50/60 p-5 rounded-2xl border border-gray-200/60 space-y-4">
                                <div className="flex items-center justify-between border-b border-gray-200 pb-2 text-emerald-700 font-bold text-sm">
                                    <span>🇸🇦 البيانات بالعربية (Arabic)</span>
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-gray-600 mb-1">
                                        اسم الأثر (Name AR){" "}
                                        <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="مثال: قناع توت عنخ آمون الذهبي"
                                        className="w-full border border-gray-200 bg-white p-3 rounded-xl outline-none focus:ring-2 focus:ring-accent text-sm font-medium"
                                        value={formData.ar.name}
                                        onChange={(e) =>
                                            handleLocalizedChange(
                                                "ar",
                                                "name",
                                                e.target.value,
                                            )
                                        }
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-xs font-semibold text-gray-600 mb-1">
                                            نوع القطعة (Object Type AR){" "}
                                            <span className="text-red-500">
                                                *
                                            </span>
                                        </label>
                                        <input
                                            type="text"
                                            placeholder="مثال: قناع جنائزي"
                                            className="w-full border border-gray-200 bg-white p-3 rounded-xl outline-none focus:ring-2 focus:ring-accent text-sm"
                                            value={formData.ar.objectType}
                                            onChange={(e) =>
                                                handleLocalizedChange(
                                                    "ar",
                                                    "objectType",
                                                    e.target.value,
                                                )
                                            }
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-gray-600 mb-1">
                                            الفترة التاريخية (Period AR){" "}
                                            <span className="text-red-500">
                                                *
                                            </span>
                                        </label>
                                        <input
                                            type="text"
                                            placeholder="مثال: الدولة الحديثة - الأسرة 18"
                                            className="w-full border border-gray-200 bg-white p-3 rounded-xl outline-none focus:ring-2 focus:ring-accent text-sm"
                                            value={formData.ar.period}
                                            onChange={(e) =>
                                                handleLocalizedChange(
                                                    "ar",
                                                    "period",
                                                    e.target.value,
                                                )
                                            }
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-gray-600 mb-1">
                                        نبذة عن الأثر (About AR){" "}
                                        <span className="text-red-500">*</span>
                                    </label>
                                    <textarea
                                        rows="3"
                                        placeholder="اكتب وصفاً دقيقاً للقطعة الأثرية..."
                                        className="w-full border border-gray-200 bg-white p-3 rounded-xl outline-none focus:ring-2 focus:ring-accent resize-none text-sm"
                                        value={formData.ar.about}
                                        onChange={(e) =>
                                            handleLocalizedChange(
                                                "ar",
                                                "about",
                                                e.target.value,
                                            )
                                        }
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-gray-600 mb-1">
                                        القصة / الخلفية التاريخية (Story AR)
                                    </label>
                                    <textarea
                                        rows="3"
                                        placeholder="القصة وراء اكتشاف الأثر أو استخدامه..."
                                        className="w-full border border-gray-200 bg-white p-3 rounded-xl outline-none focus:ring-2 focus:ring-accent resize-none text-sm"
                                        value={formData.ar.story}
                                        onChange={(e) =>
                                            handleLocalizedChange(
                                                "ar",
                                                "story",
                                                e.target.value,
                                            )
                                        }
                                    />
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                                    <div>
                                        <label className="block text-xs font-semibold text-gray-600 mb-1">
                                            الصانع / الفنان
                                        </label>
                                        <input
                                            type="text"
                                            placeholder="غير معروف"
                                            className="w-full border border-gray-200 bg-white p-2.5 rounded-xl outline-none focus:ring-2 focus:ring-accent text-xs"
                                            value={formData.ar.artist}
                                            onChange={(e) =>
                                                handleLocalizedChange(
                                                    "ar",
                                                    "artist",
                                                    e.target.value,
                                                )
                                            }
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-gray-600 mb-1">
                                            مكان الاكتشاف
                                        </label>
                                        <input
                                            type="text"
                                            placeholder="وادي الملوك"
                                            className="w-full border border-gray-200 bg-white p-2.5 rounded-xl outline-none focus:ring-2 focus:ring-accent text-xs"
                                            value={formData.ar.excavationPlace}
                                            onChange={(e) =>
                                                handleLocalizedChange(
                                                    "ar",
                                                    "excavationPlace",
                                                    e.target.value,
                                                )
                                            }
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-gray-600 mb-1">
                                            المُكتشف
                                        </label>
                                        <input
                                            type="text"
                                            placeholder="هوارد كارتر"
                                            className="w-full border border-gray-200 bg-white p-2.5 rounded-xl outline-none focus:ring-2 focus:ring-accent text-xs"
                                            value={formData.ar.excavator}
                                            onChange={(e) =>
                                                handleLocalizedChange(
                                                    "ar",
                                                    "excavator",
                                                    e.target.value,
                                                )
                                            }
                                        />
                                    </div>
                                </div>

                                {/* المواد المصنوع منها الأثر (عربي) */}
                                <div className="pt-2 border-t border-gray-200 space-y-2">
                                    <div className="flex items-center justify-between">
                                        <label className="text-xs font-semibold text-gray-600 flex items-center gap-1">
                                            <Layers
                                                size={14}
                                                className="text-accent"
                                            />
                                            المواد المصنوع منها (Materials AR)
                                        </label>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleAddMaterial("ar")
                                            }
                                            className="text-xs text-accent font-bold hover:underline flex items-center gap-1 cursor-pointer"
                                        >
                                            <Plus size={13} /> إضافة مادة
                                        </button>
                                    </div>
                                    {formData.ar.materials.map((mat, idx) => (
                                        <div key={idx} className="flex gap-2">
                                            <input
                                                type="text"
                                                placeholder="مثال: ذهب، لازورد، كوارتز..."
                                                className="flex-1 border border-gray-200 bg-white p-2 rounded-xl text-xs outline-none focus:ring-1 focus:ring-accent"
                                                value={mat}
                                                onChange={(e) =>
                                                    handleMaterialChange(
                                                        "ar",
                                                        idx,
                                                        e.target.value,
                                                    )
                                                }
                                            />
                                            {formData.ar.materials.length >
                                                1 && (
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleRemoveMaterial(
                                                            "ar",
                                                            idx,
                                                        )
                                                    }
                                                    className="text-red-500 hover:bg-red-50 p-2 rounded-xl cursor-pointer"
                                                >
                                                    <Trash2 size={15} />
                                                </button>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* العمود الإنجليزي */}
                            <div
                                className="bg-gray-50/60 p-5 rounded-2xl border border-gray-200/60 space-y-4"
                                dir="ltr"
                            >
                                <div className="flex items-center justify-between border-b border-gray-200 pb-2 text-blue-700 font-bold text-sm">
                                    <span>🇬🇧 English Data (English)</span>
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-gray-600 mb-1 text-right">
                                        Artifact Name (EN){" "}
                                        <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="e.g. Golden Mask of Tutankhamun"
                                        className="w-full border border-gray-200 bg-white p-3 rounded-xl outline-none focus:ring-2 focus:ring-accent text-sm text-left font-medium"
                                        value={formData.en.name}
                                        onChange={(e) =>
                                            handleLocalizedChange(
                                                "en",
                                                "name",
                                                e.target.value,
                                            )
                                        }
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-xs font-semibold text-gray-600 mb-1 text-right">
                                            Object Type (EN){" "}
                                            <span className="text-red-500">
                                                *
                                            </span>
                                        </label>
                                        <input
                                            type="text"
                                            placeholder="e.g. Funerary Mask"
                                            className="w-full border border-gray-200 bg-white p-3 rounded-xl outline-none focus:ring-2 focus:ring-accent text-sm text-left"
                                            value={formData.en.objectType}
                                            onChange={(e) =>
                                                handleLocalizedChange(
                                                    "en",
                                                    "objectType",
                                                    e.target.value,
                                                )
                                            }
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-gray-600 mb-1 text-right">
                                            Period (EN){" "}
                                            <span className="text-red-500">
                                                *
                                            </span>
                                        </label>
                                        <input
                                            type="text"
                                            placeholder="e.g. New Kingdom - 18th Dynasty"
                                            className="w-full border border-gray-200 bg-white p-3 rounded-xl outline-none focus:ring-2 focus:ring-accent text-sm text-left"
                                            value={formData.en.period}
                                            onChange={(e) =>
                                                handleLocalizedChange(
                                                    "en",
                                                    "period",
                                                    e.target.value,
                                                )
                                            }
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-gray-600 mb-1 text-right">
                                        About (EN){" "}
                                        <span className="text-red-500">*</span>
                                    </label>
                                    <textarea
                                        rows="3"
                                        placeholder="Write an accurate description of the artifact..."
                                        className="w-full border border-gray-200 bg-white p-3 rounded-xl outline-none focus:ring-2 focus:ring-accent resize-none text-sm text-left"
                                        value={formData.en.about}
                                        onChange={(e) =>
                                            handleLocalizedChange(
                                                "en",
                                                "about",
                                                e.target.value,
                                            )
                                        }
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-gray-600 mb-1 text-right">
                                        Story / Background (EN)
                                    </label>
                                    <textarea
                                        rows="3"
                                        placeholder="The story behind its discovery or historical context..."
                                        className="w-full border border-gray-200 bg-white p-3 rounded-xl outline-none focus:ring-2 focus:ring-accent resize-none text-sm text-left"
                                        value={formData.en.story}
                                        onChange={(e) =>
                                            handleLocalizedChange(
                                                "en",
                                                "story",
                                                e.target.value,
                                            )
                                        }
                                    />
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                                    <div>
                                        <label className="block text-xs font-semibold text-gray-600 mb-1 text-right">
                                            Artist
                                        </label>
                                        <input
                                            type="text"
                                            placeholder="Unknown"
                                            className="w-full border border-gray-200 bg-white p-2.5 rounded-xl outline-none focus:ring-2 focus:ring-accent text-xs text-left"
                                            value={formData.en.artist}
                                            onChange={(e) =>
                                                handleLocalizedChange(
                                                    "en",
                                                    "artist",
                                                    e.target.value,
                                                )
                                            }
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-gray-600 mb-1 text-right">
                                            Excavation Place
                                        </label>
                                        <input
                                            type="text"
                                            placeholder="Valley of the Kings"
                                            className="w-full border border-gray-200 bg-white p-2.5 rounded-xl outline-none focus:ring-2 focus:ring-accent text-xs text-left"
                                            value={formData.en.excavationPlace}
                                            onChange={(e) =>
                                                handleLocalizedChange(
                                                    "en",
                                                    "excavationPlace",
                                                    e.target.value,
                                                )
                                            }
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-gray-600 mb-1 text-right">
                                            Excavator
                                        </label>
                                        <input
                                            type="text"
                                            placeholder="Howard Carter"
                                            className="w-full border border-gray-200 bg-white p-2.5 rounded-xl outline-none focus:ring-2 focus:ring-accent text-xs text-left"
                                            value={formData.en.excavator}
                                            onChange={(e) =>
                                                handleLocalizedChange(
                                                    "en",
                                                    "excavator",
                                                    e.target.value,
                                                )
                                            }
                                        />
                                    </div>
                                </div>

                                {/* المواد المصنوع منها الأثر (إنجليزي) */}
                                <div className="pt-2 border-t border-gray-200 space-y-2">
                                    <div className="flex items-center justify-between">
                                        <label className="text-xs font-semibold text-gray-600 flex items-center gap-1">
                                            <Layers
                                                size={14}
                                                className="text-accent"
                                            />
                                            Materials (EN)
                                        </label>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleAddMaterial("en")
                                            }
                                            className="text-xs text-accent font-bold hover:underline flex items-center gap-1 cursor-pointer"
                                        >
                                            <Plus size={13} /> Add Material
                                        </button>
                                    </div>
                                    {formData.en.materials.map((mat, idx) => (
                                        <div key={idx} className="flex gap-2">
                                            <input
                                                type="text"
                                                placeholder="e.g. Gold, Lapis Lazuli, Quartz..."
                                                className="flex-1 border border-gray-200 bg-white p-2 rounded-xl text-xs outline-none focus:ring-1 focus:ring-accent text-left"
                                                value={mat}
                                                onChange={(e) =>
                                                    handleMaterialChange(
                                                        "en",
                                                        idx,
                                                        e.target.value,
                                                    )
                                                }
                                            />
                                            {formData.en.materials.length >
                                                1 && (
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleRemoveMaterial(
                                                            "en",
                                                            idx,
                                                        )
                                                    }
                                                    className="text-red-500 hover:bg-red-50 p-2 rounded-xl cursor-pointer"
                                                >
                                                    <Trash2 size={15} />
                                                </button>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* 2. الموقع الحالي (المتحف) والمواصفات الفنية */}
                    <div className="bg-white p-6 sm:p-8 rounded-3xl shadow-sm border border-gray-100 space-y-6">
                        <div className="flex items-center gap-2 border-b border-gray-100 pb-4">
                            <Ruler className="text-accent" size={22} />
                            <h2 className="text-xl font-bold text-gray-800">
                                2. الموقع والأبعاد والنموذج ثلاثي الأبعاد
                            </h2>
                        </div>
                        <CurrentLocationField
                            formData={formData}
                            setFormData={setFormData}
                        />


                        {/* الأبعاد (Dimensions) */}
                        <div className="bg-gray-50/60 p-4 rounded-2xl border border-gray-200/60 space-y-3">
                            <span className="text-xs font-bold text-gray-700 block">
                                الأبعاد الفيزيائية (Dimensions)
                            </span>
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                                <div>
                                    <label className="block text-xs font-semibold text-gray-600 mb-1">
                                        الطول (Length)
                                    </label>
                                    <input
                                        type="number"
                                        step="any"
                                        placeholder="مثال: 54"
                                        className="w-full border border-gray-200 bg-white p-2.5 rounded-xl text-sm outline-none focus:ring-2 focus:ring-accent"
                                        value={formData.dimensions.length}
                                        onChange={(e) =>
                                            handleDimensionChange(
                                                "length",
                                                e.target.value,
                                            )
                                        }
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-gray-600 mb-1">
                                        العرض (Width)
                                    </label>
                                    <input
                                        type="number"
                                        step="any"
                                        placeholder="مثال: 39.3"
                                        className="w-full border border-gray-200 bg-white p-2.5 rounded-xl text-sm outline-none focus:ring-2 focus:ring-accent"
                                        value={formData.dimensions.width}
                                        onChange={(e) =>
                                            handleDimensionChange(
                                                "width",
                                                e.target.value,
                                            )
                                        }
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-gray-600 mb-1">
                                        الارتفاع (Height)
                                    </label>
                                    <input
                                        type="number"
                                        step="any"
                                        placeholder="مثال: 49"
                                        className="w-full border border-gray-200 bg-white p-2.5 rounded-xl text-sm outline-none focus:ring-2 focus:ring-accent"
                                        value={formData.dimensions.height}
                                        onChange={(e) =>
                                            handleDimensionChange(
                                                "height",
                                                e.target.value,
                                            )
                                        }
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-gray-600 mb-1">
                                        الوحدة (Unit)
                                    </label>
                                    <select
                                        className="w-full border border-gray-200 bg-white p-2.5 rounded-xl text-sm outline-none focus:ring-2 focus:ring-accent"
                                        value={formData.dimensions.unit}
                                        onChange={(e) =>
                                            handleDimensionChange(
                                                "unit",
                                                e.target.value,
                                            )
                                        }
                                    >
                                        <option value="cm">سم (cm)</option>
                                        <option value="m">متر (m)</option>
                                        <option value="mm">مم (mm)</option>
                                    </select>
                                </div>
                            </div>
                        </div>

                        {/* رابط النموذج ثلاثي الأبعاد (model3D) */}
                        <div>
                            <label className="block text-xs font-semibold text-gray-600 mb-1 flex items-center gap-1.5">
                                <Box size={15} className="text-accent" />
                                رابط النموذج ثلاثي الأبعاد (3D Model URL -
                                اختياري)
                            </label>
                            <input
                                type="url"
                                placeholder="https://example.com/models/artifact.glb"
                                dir="ltr"
                                className="w-full border border-gray-200 bg-gray-50/50 p-3 rounded-xl text-sm outline-none focus:ring-2 focus:ring-accent font-mono text-left"
                                value={formData.model3D}
                                onChange={(e) =>
                                    setFormData((prev) => ({
                                        ...prev,
                                        model3D: e.target.value,
                                    }))
                                }
                            />
                        </div>
                    </div>

                    {/* 3. صور الأثر (pics) */}
                    <div className="bg-white p-6 sm:p-8 rounded-3xl shadow-sm border border-gray-100 space-y-4">
                        <div className="flex items-center justify-between border-b border-gray-100 pb-4">
                            <div className="flex items-center gap-2">
                                <ImageIcon className="text-accent" size={22} />
                                <h2 className="text-xl font-bold text-gray-800">
                                    3. صور الأثر ({formData.pics.length})
                                </h2>
                            </div>
                            <button
                                type="button"
                                onClick={handleAddPic}
                                className="bg-accent/10 text-accent hover:bg-accent/20 px-4 py-2 rounded-xl font-bold text-sm transition-all flex items-center gap-1.5 cursor-pointer"
                            >
                                <Plus size={16} /> إضافة صورة
                            </button>
                        </div>

                        <div className="space-y-3">
                            {formData.pics.map((pic, index) => (
                                <div key={index} className="flex gap-2">
                                    <input
                                        type="url"
                                        dir="ltr"
                                        placeholder="https://example.com/image.jpg"
                                        className="flex-1 border border-gray-200 bg-gray-50/50 p-3 rounded-xl text-xs outline-none focus:ring-2 focus:ring-accent font-mono text-left"
                                        value={pic}
                                        onChange={(e) =>
                                            handlePicChange(
                                                index,
                                                e.target.value,
                                            )
                                        }
                                    />
                                    {formData.pics.length > 1 && (
                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleRemovePic(index)
                                            }
                                            className="text-red-500 hover:text-red-700 hover:bg-red-50 px-3 rounded-xl border border-gray-200 cursor-pointer"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* التنبيهات وحالة الإرسال */}
                    {status.message && (
                        <div
                            className={`flex items-center gap-3 p-4 rounded-2xl shadow-xs ${
                                status.type === "success"
                                    ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                                    : "bg-red-50 text-red-800 border border-red-200"
                            }`}
                        >
                            {status.type === "success" ? (
                                <CheckCircle2
                                    size={22}
                                    className="shrink-0 text-emerald-600"
                                />
                            ) : (
                                <AlertCircle
                                    size={22}
                                    className="shrink-0 text-red-600"
                                />
                            )}
                            <span className="text-sm font-bold">
                                {status.message}
                            </span>
                        </div>
                    )}

                    {/* زر الحفظ النهائي */}
                    <div className="flex justify-end pt-2">
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full sm:w-auto min-w-[240px] bg-accent text-white py-4 px-8 rounded-2xl font-black text-base hover:bg-opacity-90 transition-all flex items-center justify-center gap-3 cursor-pointer shadow-xl hover:shadow-2xl active:scale-95 disabled:opacity-70"
                        >
                            {loading ? (
                                <>
                                    <Loader2
                                        className="animate-spin"
                                        size={22}
                                    />
                                    <span>جاري حفظ الأثر...</span>
                                </>
                            ) : (
                                "حفظ ونشر الأثر باللغتين 🚀"
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AddNewArtifactPage;
