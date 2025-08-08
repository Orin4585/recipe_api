import { expect } from "chai";
import request from "supertest";
import mongoose from "mongoose";
import dotenv from "dotenv";
import User from "./models/userModel.js";
import Recipe from "./models/recipeModel.js";
import app from "./index.js";

dotenv.config();

const logResponse = (testName, res) => {
  console.log(`\n----- ${testName} Response -----`);
  console.log(`Status: ${res.status}`);
  console.log(`Headers: ${JSON.stringify(res.headers, null, 2)}`);
  console.log(`Body: ${JSON.stringify(res.body, null, 2)}`);
  console.log('------------------------------\n');
};

describe("Recipe & Auth API Tests", function () {
  this.timeout(10000);
  let recipeId;
  let authToken;
  const testUser = { username: "testuser", email: "testuser@example.com", password: "password123" };

  before(async () => {
    await mongoose.disconnect();
    await mongoose.connect(process.env.MONGODB_URI_TEST);
    await User.deleteMany();
    await Recipe.deleteMany();
  });

  it("should register a new user", async () => {
    const res = await request(app).post("/api/auth/register").send(testUser);
    logResponse("User Registration", res);
    expect(res.status).to.equal(201);
    expect(res.body).to.have.property("message").equal("User registered successfully");
  });

  it("should log in the user", async () => {
    const res = await request(app).post("/api/auth/login").send({ email: testUser.email, password: testUser.password });
    logResponse("User Login", res);
    expect(res.status).to.equal(200);
    expect(res.body).to.have.property("token");
    authToken = res.body.token;
  });

  it("should create a new recipe", async () => {
    const recipeData = {
      name: "Test Recipe",
      ingredients: ["eggs", "milk", "flour"],
      instructions: "Mix ingredients and cook on stove.",
      cookingTime: 30,
      difficulty: "Easy"
    };
    const res = await request(app).post("/api/recipe").set("Authorization", `Bearer ${authToken}`).send(recipeData);
    logResponse("Create Recipe", res);
    expect(res.status).to.equal(201);
    expect(res.body).to.have.property("recipe");
    recipeId = res.body.recipe._id;
  });

  it("should fetch all recipes", async () => {
    const res = await request(app).get("/api/recipe");
    logResponse("Fetch All Recipes", res);
    expect(res.status).to.equal(200);
    expect(res.body).to.be.an("array");
  });

  it("should fetch a single recipe by ID", async () => {
    const res = await request(app).get(`/api/recipe/${recipeId}`);
    logResponse("Fetch Single Recipe", res);
    expect(res.status).to.equal(200);
    expect(res.body).to.have.property("name");
  });

  it("should update a recipe", async () => {
    const updateData = { name: "Updated Test Recipe" };
    const res = await request(app).put(`/api/recipe/${recipeId}`).set("Authorization", `Bearer ${authToken}`).send(updateData);
    logResponse("Update Recipe", res);
    expect(res.status).to.equal(200);
  });

  it("should delete a recipe", async () => {
    const res = await request(app).delete(`/api/recipe/${recipeId}`).set("Authorization", `Bearer ${authToken}`);
    logResponse("Delete Recipe", res);
    expect(res.status).to.equal(200);
  });

  after(async () => {
    await mongoose.connection.close();
  });
});
