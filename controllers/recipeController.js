import mongoose from "mongoose";
import Recipe from "../models/recipeModel.js";

/** CREATE a new recipe */
export const createRecipe = async (req, res) => {
    try {
        console.log("📌 Received Request Body:", req.body);
        const { name, ingredients, instructions, cookingTime, difficulty } = req.body;

        if (!name || !ingredients || !instructions || !cookingTime) {
            return res.status(400).json({ message: "All fields except difficulty are required" });
        }

        const newRecipe = new Recipe({ name, ingredients, instructions, cookingTime, difficulty });
        await newRecipe.save();

        res.status(201).json({ message: "Recipe added successfully", recipe: newRecipe });
    } catch (error) {
        console.error("❌ Error creating recipe:", error);
        res.status(500).json({ message: "Server Error", error });
    }
};

/** GET all recipes */
export const getRecipes = async (req, res) => {
    try {
        const recipes = await Recipe.find();
        res.json(recipes);
    } catch (error) {
        res.status(500).json({ message: "Server Error", error });
    }
};

/** GET a single recipe by ID */
export const getRecipeById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ message: "Invalid Recipe ID" });
        }

        const recipe = await Recipe.findById(id);
        if (!recipe) return res.status(404).json({ message: "Recipe not found" });

        res.json(recipe);
    } catch (error) {
        res.status(500).json({ message: "Server Error", error });
    }
};

/** UPDATE a recipe */
export const updateRecipe = async (req, res) => {
    try {
        const updatedRecipe = await Recipe.findByIdAndUpdate(req.params.id, req.body, { new: true });
        if (!updatedRecipe) return res.status(404).json({ message: "Recipe not found" });
        res.json({ message: "Recipe updated successfully", recipe: updatedRecipe });
    } catch (error) {
        res.status(500).json({ message: "Server Error", error });
    }
};

/** DELETE a recipe */
export const deleteRecipe = async (req, res) => {
    try {
        const deletedRecipe = await Recipe.findByIdAndDelete(req.params.id);
        if (!deletedRecipe) return res.status(404).json({ message: "Recipe not found" });
        res.json({ message: "Recipe deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: "Server Error", error });
    }
};
