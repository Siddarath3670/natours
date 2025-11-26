import mongoose from "mongoose";
import fs from "fs";
import dotenv from "dotenv";
import { Tour } from "../src/models/tourModel.js";
import { User } from "../src/models/userModel.js";
import { Review } from "../src/models/reviewModel.js";
import connectDB from "../src/db/index.js";
import { app } from "../src/app.js";
import path from "path";
import { fileURLToPath } from "url";
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({
  path: "./.env",
});

const PORT = process.env.PORT;

connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log("server running on port", PORT);
    });
  })
  .catch((err) => {
    console.log("conn faioed", err);
  });

//read json file

const tours = JSON.parse(fs.readFileSync(`${__dirname}/tours.json`, "utf-8"));
const users = JSON.parse(fs.readFileSync(`${__dirname}/users.json`, "utf-8"));
const reviews = JSON.parse(
  fs.readFileSync(`${__dirname}/reviews.json`, "utf-8")
);

const import_data = async () => {
  try {
    await Tour.create(tours);
    await User.create(users, { validateBeforeSave: false });
    await Review.create(reviews);
    console.log("data successfully imported");
  } catch (error) {
    console.log(error);
  }
  process.exit();
};

//delete dta from collection
const deleteData = async () => {
  try {
    await Tour.deleteMany();
    await User.deleteMany();
    await Review.deleteMany();
    console.log("data successfully deleted");
  } catch (error) {
    console.log(error);
  }
  process.exit();
};

if (process.argv[2] === "--import") {
  import_data();
} else if (process.argv[2] === "--delete") {
  deleteData();
}

console.log(process.argv);
