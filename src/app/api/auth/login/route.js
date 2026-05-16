import { NextResponse } from "next/server";
// import bcrypt from "bcryptjs";
const bcrypt = require('bcryptjs');
// import User from "@/models/User";
const User = require('../../../../lib/models/User');
import { connectDB } from "../../../../lib/db";
// import jwt from "jsonwebtoken";
const jwt = require('jsonwebtoken');

export async function POST(req) {
  try {
    await connectDB();
    const { email, password } = await req.json();

    const user = await User.findOne({ email });
    if (!user) {
      return NextResponse.json({ message: "Invalid credentials" }, { status: 401 });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return NextResponse.json({ message: "Invalid credentials" }, { status: 401 });
    }

    const token = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    // Cookie me set bhi kar do
    const res = NextResponse.json({ 
      message: "Login successful",
      token  // 👈 token frontend me bhi aa raha hai
    });

    res.cookies.set("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production", // localhost me work kare
      sameSite: "strict",
      path: "/",
      maxAge: 60 * 60 * 24, // 1 day
    });

    return res;
  } catch (error) {
    return NextResponse.json({ message: "Error", error }, { status: 500 });
  }
}

