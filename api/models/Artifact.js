import { Schema, model } from "mongoose";

const localizedContentSchema = new Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
        },
        about: {
            type: String,
            required: true,
            trim: true,
        },
        objectType: {
            type: String,
            required: true,
            trim: true,
        },
        period: {
            type: String,
            required: true,
            trim: true,
        },
        artist: {
            type: String,
            trim: true,
        },
        excavationPlace: {
            type: String,
            trim: true,
        },
        excavator: {
            type: String,
            trim: true,
        },
        story: {
            type: String,
            trim: true,
        },
        // الحقول الخارجية المشتركة
        materials: [
            {
                type: String,
                trim: true,
            },
        ],
    },
    { _id: false }, // لمنع إنشاء _id مستقل داخل كائني ar و en
);

// 2. الـ Schema الرئيسية للـ Artifact
const artifactSchema = new Schema(
    {
        // استخدام الـ Schema الفرعية للغة العربية
        ar: {
            type: localizedContentSchema,
            required: true,
        },

        // استخدام الـ Schema الفرعية للغة الإنجليزية
        en: {
            type: localizedContentSchema,
            required: true,
        },

        model3D: {
            type: String,
            trim: true,
        },

        dimensions: {
            length: Number,
            width: Number,
            height: Number,
            unit: { type: String, default: "cm" },
        },
        currentLocation: {
            type: Schema.Types.ObjectId,
            ref: "Museum",
            required: true,
        },
        pics: [
            {
                type: String,
                trim: true,
            },
        ],
        relatedArtifacts: [
            {
                type: Schema.Types.ObjectId,
                ref: "Artifact",
            },
        ],
        // حقل الكلمات الدلالية الخارجي
        keywords: [
            {
                type: String,
                trim: true,
                lowercase: true,
            },
        ],
    },
    {
        timestamps: true,
    },
);

export default model("Artifact", artifactSchema);
