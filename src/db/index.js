import mongoose from "mongoose";
import { DB_NAME } from "../constants.js";

const connectDB = async () => {
  try {
    const connectInstance = await mongoose.connect(
      `${process.env.MONGODB_URL}/${DB_NAME}`
    );
    console.log(`db connected success`);
  } catch (error) {
    console.log("conn req failed", error.name, error.message);
    process.exit(1);
  }
};

export default connectDB;
