import mongoose from "mongoose";
const RecipeSchema = new mongoose.Schema({
    name: { type: String, required: true },
    ingredients: { type: [String], required: true },
    instructions: { type: String, required: true },
    cookingTime: { type: Number, required: true }, // in minutes
    difficulty: { type: String, enum: ["Easy", "Medium", "Hard"], default: "Medium" }
}, {
    timestamps: true
});

export default mongoose.model("Recipe", RecipeSchema);
