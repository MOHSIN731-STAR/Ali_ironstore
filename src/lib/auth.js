// import jwt from "jsonwebtoken";
const jwt = require("jsonwebtoken");
import { cookies } from "next/headers";

export function verifyAuth(req) {
  const authHeader = req.headers.get("authorization");

  if (!authHeader) return null;

  // Expect: Authorization: Bearer TOKEN
  const token = authHeader.split(" ")[1];
  if (!token) return null;

  try {
    return jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    return null;
  }
}

