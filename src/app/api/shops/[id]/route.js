const { connectDB } = require('../../../../lib/db');
// import Shop from "@/lib/models/Shop";
const Shop = require('../../../../lib/models/Shop');
import { NextResponse } from "next/server";

export async function PUT(req, context) {
  try {
    await connectDB();

    const { id } = await context.params; // ✅ FIX
    const body = await req.json();

    const updatedShop = await Shop.findByIdAndUpdate(
      id,
      body,
      { new: true }
    );

    if (!updatedShop) {
      return NextResponse.json(
        { message: "Shop not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(updatedShop);
  } catch (error) {
    return NextResponse.json(
      { message: error.message },
      { status: 500 }
    );
  }
}
export async function DELETE(req, context) {
  try {
    await connectDB();

    const { id } = await context.params; // ✅ FIX

    await Shop.findByIdAndDelete(id);

    return NextResponse.json({
      message: "Shop deleted successfully",
    });
  } catch (error) {
    return NextResponse.json(
      { message: error.message },
      { status: 500 }
    );
  }
}

