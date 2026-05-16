import { NextResponse } from "next/server";
// import bcrypt from "bcryptjs";
const bcrypt = require('bcryptjs');
// import User from "@/models/User";
const User = require('../../../../lib/models/User');
import { connectDB } from "../../../../lib/db";

export async function POST(req) {
  try {
    await connectDB();

    const body = await req.json();
    console.log("BODY 👉", body);

    const { name, email, password } = body;

    if (!name || !email || !password) {
      return NextResponse.json(
        { message: "All fields required" },
        { status: 400 }
      );
    }

    const userExists = await User.findOne({ email });
    if (userExists) {
      return NextResponse.json(
        { message: "User already exists" },
        { status: 400 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
    });

    return NextResponse.json({ message: "Registered", user });

  } catch (error) {
    console.error("REGISTER ERROR ❌", error);
    return NextResponse.json(
      { message: "Internal Server Error", error: error.message },
      { status: 500 }
    );
  }
}
