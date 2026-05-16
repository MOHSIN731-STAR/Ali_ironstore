// import { connectDB } from "@/lib/db";
const { connectDB } = require('../../../lib/db');
// import Shop from "@/lib/models/Shop";
const Shop = require('../../../lib/models/Shop');
import { NextResponse } from "next/server";
const { verifyAuth}=require( "../../../lib/auth");


export async function POST(req) {
  await connectDB();
  const { name } = await req.json();

  const shop = await Shop.create({ name });
  return NextResponse.json(shop);
}


export async function GET(req) {
  // const user = verifyAuth(req);

  // if (!user) {
  //   return NextResponse.json(
  //     { message: "Unauthorized. please Login required." },
  //     { status: 401 }
  //   );
  // }
  await connectDB();
  const shops = await Shop.find();
  return NextResponse.json(shops);
}