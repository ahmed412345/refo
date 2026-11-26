import { Schema, model } from "mongoose";

const ConceptSchema = new Schema({
    name: {
        type: String,
        unique: true,
    },
});

export const Concept = model("Concept", ConceptSchema);
