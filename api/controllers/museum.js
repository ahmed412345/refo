import MuseumModel from "../models/Museum.js";

import ArtifactModel from "../models/Artifact.js";

export const addMuseum = async (req, res) => {
    try {
        // 1. شيلنا openingDate و capacity من هنا لأنهم بقوا جوه ar و en
        const { ar, en, locationOnMap, workTime, ticketsPrice, pics } =
            req.body;

        // تحقق من وجود الاسم باللغتين لأنهم required في الـ Schema
        if (!ar?.name || !en?.name) {
            return res.status(400).json({
                message: "اسم المتحف مطلوب باللغتين العربية والإنجليزية",
            });
        }

        // تجميع الكلمات المفتاحية تلقائياً من جميع الحقول العربية والإنجليزية باستخدام Set لمنع التكرار
        const keywordsSet = new Set();

        const collectLocalizedKeywords = (langObj) => {
            if (!langObj) return;

            // الحقول النصية المباشرة (بما فيها الحقول المنقولة والجديدة)
            const stringFields = [
                langObj.name,
                langObj.about,
                langObj.type,
                langObj.owner,
                langObj.openingDate,
                langObj.renovationHistory,
                langObj.capacity,
                langObj.workingDays,
            ];

            stringFields.forEach((field) => {
                if (typeof field === "string" && field.trim()) {
                    keywordsSet.add(field.trim());
                }
            });

            // الحقول الجديدة اللي من نوع Array of Strings (accessibility & highlights)
            const arrayFields = [langObj.accessibility, langObj.highlights];
            arrayFields.forEach((arr) => {
                if (Array.isArray(arr)) {
                    arr.forEach((item) => {
                        if (typeof item === "string" && item.trim()) {
                            keywordsSet.add(item.trim());
                        }
                    });
                }
            });

            // المرور على المجموعات المتحفية (collectionData)
            if (Array.isArray(langObj.collectionData)) {
                langObj.collectionData.forEach((item) => {
                    if (item?.name) keywordsSet.add(item.name.trim());
                    if (item?.description)
                        keywordsSet.add(item.description.trim());

                    if (Array.isArray(item?.subCollection)) {
                        item.subCollection.forEach((sub) => {
                            if (typeof sub === "string" && sub.trim()) {
                                keywordsSet.add(sub.trim());
                            }
                        });
                    }
                });
            }

            // المرور على الفعاليات والمعارض (eventsAndExhibitions)
            if (Array.isArray(langObj.eventsAndExhibitions)) {
                langObj.eventsAndExhibitions.forEach((event) => {
                    if (event?.title) keywordsSet.add(event.title.trim());
                    if (event?.description)
                        keywordsSet.add(event.description.trim());
                });
            }
        };

        // تجميع بيانات اللغة العربية والإنجليزية
        collectLocalizedKeywords(ar);
        collectLocalizedKeywords(en);

        // تحويل الـ Set إلى مصفوفة وتصفية أي قيم فارغة
        const finalKeywords = Array.from(keywordsSet).filter(Boolean);

        // إنشاء المتحف في قاعدة البيانات
        const result = await MuseumModel.create({
            ar,
            en,
            locationOnMap,
            workTime,
            ticketsPrice,
            pics: pics || [],
            keywords: finalKeywords,
        });

        res.status(201).json({
            message: "تمت إضافة المتحف وتوليد الكلمات المفتاحية بنجاح",
            result,
        });
    } catch (error) {
        console.error("Error in addMuseum:", error);
        res.status(400).json({
            message: "فشل في إضافة المتحف",
            error: error.message,
        });
    }
};

export const getMuseums = async (req, res) => {
    const searchText = (req.query?.text || "")
        .replace(/^["']+|["']+$/g, "") // إزالة علامات التنصيص من البداية والنهاية إن وُجدت
        .trim();

    try {
        let query = {};

        if (searchText) {
            const escapedText = searchText.replace(
                /[.*+?^${}()|[\]\\]/g,
                "\\$&",
            );
            query = {
                $or: [
                    { "ar.name": { $regex: escapedText, $options: "i" } },
                    { "en.name": { $regex: escapedText, $options: "i" } },
                ],
            };
        }

        const result = await MuseumModel.find(query)
            .select("ar.name en.name")
            .limit(10);

        res.status(200).json({
            message: "تم",
            result,
        });
    } catch (e) {
        console.error("Error in getMuseums:", e);
        res.status(500).json({
            message: "فشل في جلب المتاحف",
            error: e.message,
        });
    }
};

export const addArtifact = async (req, res) => {
    try {
        const {
            ar,
            en,
            model3D,
            dimensions,
            currentLocation,
            pics,
            relatedArtifacts,
        } = req.body;

        // التحقق من الحقول الأساسية المطلوبة (required في الـ Schema)
        if (!ar?.name || !en?.name) {
            return res.status(400).json({
                message: "اسم الأثر مطلوب باللغتين العربية والإنجليزية",
            });
        }

        if (!currentLocation) {
            return res.status(400).json({
                message: "الموقع الحالي (المتحف) مطلوب",
            });
        }

        // تجميع الكلمات المفتاحية تلقائياً من جميع الحقول العربية والإنجليزية باستخدام Set لمنع التكرار
        const keywordsSet = new Set();

        const collectLocalizedKeywords = (langObj) => {
            if (!langObj) return;

            // الحقول النصية المباشرة
            const stringFields = [
                langObj.name,
                langObj.about,
                langObj.objectType,
                langObj.period,
                langObj.artist,
                langObj.excavationPlace,
                langObj.excavator,
                langObj.story,
            ];

            stringFields.forEach((field) => {
                if (typeof field === "string" && field.trim()) {
                    keywordsSet.add(field.trim());
                }
            });

            // مصفوفة المواد المصنوع منها الأثر (materials)
            if (Array.isArray(langObj.materials)) {
                langObj.materials.forEach((material) => {
                    if (typeof material === "string" && material.trim()) {
                        keywordsSet.add(material.trim());
                    }
                });
            }
        };

        // تجميع بيانات اللغة العربية والإنجليزية
        collectLocalizedKeywords(ar);
        collectLocalizedKeywords(en);

        // تحويل الـ Set إلى مصفوفة وتصفية أي قيم فارغة
        const finalKeywords = Array.from(keywordsSet).filter(Boolean);

        // إنشاء الأثر في قاعدة البيانات
        const result = await ArtifactModel.create({
            ar,
            en,
            model3D,
            dimensions,
            currentLocation,
            pics: pics || [],
            relatedArtifacts: relatedArtifacts || [],
            keywords: finalKeywords,
        });

        res.status(201).json({
            message: "تمت إضافة الأثر وتوليد الكلمات المفتاحية بنجاح",
            result,
        });
    } catch (error) {
        console.error("Error in addArtifact:", error);
        res.status(400).json({
            message: "فشل في إضافة الأثر",
            error: error.message,
        });
    }
};
