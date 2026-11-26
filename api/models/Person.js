import { Schema, model } from "mongoose";

const PersonSchema = new Schema({
    name: String,

    birth_date: String,
    death_date: String,
    birth_place: {
        country: String,
        city: String,
    },
    death_place: {
        country: String,
        city: String,
    },
    comments: String,

    author_role: String,
    
    url: String,
});

export const Person = model("Person", PersonSchema);
