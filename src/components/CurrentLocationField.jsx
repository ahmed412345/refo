/* Created by Ahmed Eltahan - 2026 */
import { useState, useEffect, useRef } from "react";
import {
    MapPin,
    Search,
    Loader2,
    Check,
    X,
    ChevronDown,
    AlertCircle,
} from "lucide-react";
import { getMuseums } from "../services/getMuseums";

export default function CurrentLocationField({ formData, setFormData }) {
    const [museums, setMuseums] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [isOpen, setIsOpen] = useState(false);
    const [selectedMuseum, setSelectedMuseum] = useState(null);

    const containerRef = useRef(null);

    // إغلاق القائمة عند الضغط خارج المكون
    useEffect(() => {
        const handleClickOutside = (e) => {
            if (
                containerRef.current &&
                !containerRef.current.contains(e.target)
            ) {
                setIsOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () =>
            document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    // تصفير الاختيار لو الفورم اتفضّى بعد الحفظ
    useEffect(() => {
        if (!formData.currentLocation) {
            setSelectedMuseum(null);
        }
    }, [formData.currentLocation]);

    // جلب المتاحف مع Debounce أثناء البحث
    useEffect(() => {
        const timer = setTimeout(async () => {
            setLoading(true);
            setError("");
            try {
                const res = await getMuseums(search.trim());
                const list = Array.isArray(res) ? res : res?.result || [];
                setMuseums(list);

                // لو فيه ID محفوظ في المسودة (localStorage)، نربطه باسم المتحف تلقائياً
                if (formData.currentLocation && !selectedMuseum) {
                    const found = list.find(
                        (m) => m._id === formData.currentLocation,
                    );
                    if (found) setSelectedMuseum(found);
                }
            } catch (e) {
                console.error("Error fetching museums:", e);
                setError("فشل في تحميل قائمة المتاحف");
            } finally {
                setLoading(false);
            }
        }, 350);

        return () => clearTimeout(timer);
    }, [search]);

    const handleSelect = (museum) => {
        setSelectedMuseum(museum);
        setFormData((prev) => ({
            ...prev,
            currentLocation: museum._id,
        }));
        setIsOpen(false);
    };

    const handleClear = (e) => {
        e.stopPropagation();
        setSelectedMuseum(null);
        setFormData((prev) => ({
            ...prev,
            currentLocation: "",
        }));
    };

    return (
        <div ref={containerRef} className="relative space-y-1.5">
            <label className="block text-xs font-semibold text-gray-600 flex items-center gap-1.5">
                <MapPin size={15} className="text-accent" />
                الموقع الحالي / المتحف (Current Location){" "}
                <span className="text-red-500">*</span>
            </label>

            {/* زر عرض الاختيار الحالي وفتح القائمة */}
            <div
                onClick={() => setIsOpen((prev) => !prev)}
                className={`w-full border bg-gray-50/50 p-3 rounded-xl flex items-center justify-between cursor-pointer transition-all ${
                    isOpen
                        ? "border-accent ring-2 ring-accent/20 bg-white"
                        : "border-gray-200 hover:border-gray-300"
                }`}
            >
                {selectedMuseum ? (
                    <div className="flex flex-col text-right">
                        <span className="text-sm font-bold text-gray-900">
                            {selectedMuseum.ar?.name}
                        </span>
                        <span className="text-xs text-gray-500" dir="ltr">
                            {selectedMuseum.en?.name}
                        </span>
                    </div>
                ) : formData.currentLocation ? (
                    <span className="text-xs font-mono text-gray-700">
                        ID: {formData.currentLocation}
                    </span>
                ) : (
                    <span className="text-sm text-gray-400">
                        اختر المتحف الموجود به الأثر...
                    </span>
                )}

                <div className="flex items-center gap-1.5 shrink-0">
                    {formData.currentLocation && (
                        <button
                            type="button"
                            onClick={handleClear}
                            className="p-1 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                            title="مسح الاختيار"
                        >
                            <X size={16} />
                        </button>
                    )}
                    <ChevronDown
                        size={18}
                        className={`text-gray-400 transition-transform ${
                            isOpen ? "rotate-180 text-accent" : ""
                        }`}
                    />
                </div>
            </div>

            {/* القائمة المنسدلة */}
            {isOpen && (
                <div className="absolute z-30 mt-2 w-full bg-white border border-gray-200 rounded-2xl shadow-xl overflow-hidden">
                    {/* شريط البحث */}
                    <div className="p-2.5 border-b border-gray-100 bg-gray-50/70">
                        <div className="relative">
                            <Search
                                size={15}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                            />
                            <input
                                type="text"
                                placeholder="ابحث باسم المتحف (عربي أو إنجليزي)..."
                                className="w-full bg-white border border-gray-200 rounded-xl pr-9 pl-3 py-2 text-xs outline-none focus:ring-2 focus:ring-accent"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                autoFocus
                            />
                        </div>
                    </div>

                    {/* النتائج */}
                    <div className="max-h-60 overflow-y-auto divide-y divide-gray-100">
                        {loading ? (
                            <div className="p-5 flex items-center justify-center gap-2 text-xs text-gray-500">
                                <Loader2
                                    size={16}
                                    className="animate-spin text-accent"
                                />
                                <span>جاري البحث عن المتاحف...</span>
                            </div>
                        ) : error ? (
                            <div className="p-4 flex items-center justify-center gap-2 text-xs text-red-600">
                                <AlertCircle size={15} />
                                <span>{error}</span>
                            </div>
                        ) : museums.length === 0 ? (
                            <div className="p-5 text-center text-xs text-gray-400">
                                لا توجد متاحف مطابقة للبحث
                            </div>
                        ) : (
                            museums.map((museum) => {
                                const isSelected =
                                    formData.currentLocation === museum._id;
                                return (
                                    <button
                                        key={museum._id}
                                        type="button"
                                        onClick={() => handleSelect(museum)}
                                        className={`w-full px-4 py-3 flex items-center justify-between gap-3 text-right transition-colors cursor-pointer ${
                                            isSelected
                                                ? "bg-accent/10"
                                                : "hover:bg-gray-50"
                                        }`}
                                    >
                                        <div className="flex flex-col">
                                            <span
                                                className={`text-sm font-bold ${
                                                    isSelected
                                                        ? "text-accent"
                                                        : "text-gray-800"
                                                }`}
                                            >
                                                {museum.ar?.name}
                                            </span>
                                            <span
                                                className="text-xs text-gray-500"
                                                dir="ltr"
                                            >
                                                {museum.en?.name}
                                            </span>
                                        </div>
                                        {isSelected && (
                                            <Check
                                                size={18}
                                                className="text-accent shrink-0"
                                            />
                                        )}
                                    </button>
                                );
                            })
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
