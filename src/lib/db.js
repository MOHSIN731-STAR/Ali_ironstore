
const mongoose = require("mongoose");
// import mongoose from "mongoose";

export async function connectDB() {

  try {
    await mongoose.connect(process.env.MONGODB_URI, {
       tlsAllowInvalidCertificates: true,
  tlsAllowInvalidHostnames: true,
    });
    console.log('MongoDB connected successfully');
  } catch (error) {
    console.error('MongoDB connection error:', error);
    process.exit(1);
  }
}
