// import { connectDB } from "@/lib/db";
const { connectDB } = require('../../../lib/db');
// import Shop from "@/lib/models/Shop";
const Shop = require('../../../lib/models/Shop');
import { NextResponse } from "next/server";
// import Record from "@/lib/models/Record";
const Record = require('../../../lib/models/Record');
export async function POST(req) {
  await connectDB();

  const { shopName, quantity, price, fare } = await req.json();

  // Find the shop
  const shop = await Shop.findOne({ name: shopName });
  if (!shop) {
    return NextResponse.json({ error: "Shop not found" }, { status: 404 });
  }

  // Calculate totalPrice for this new record
  const recordTotalPrice = (quantity * price) + fare;

  // Add the new record
  const record = await Record.create({
    shop: shop._id,
    quantity,
    price,
    fare,
    totalPrice: recordTotalPrice,
  });

  // ✅ Increment the shop's total based on current total
  const newShopTotal = (shop.total || 0) + recordTotalPrice;
  shop.total = newShopTotal;
  await shop.save();

  return NextResponse.json({
    message: "Record added and shop total updated ✅",
    record,
    shop: {
      shopId: shop._id,
      previousTotal: shop.total - recordTotalPrice, // previous value
      added: recordTotalPrice,
      total: shop.total, // updated total
    },
  });
}


export async function GET() {
  await connectDB();

  const shops = await Shop.find();

  const result = shops.map(shop => ({
    shopId: shop._id,
    shopName: shop.name,
    total: shop.total, // ⭐ DB wali saved value
  }));

  return NextResponse.json(result);
}

/* 🔵 PATCH: update single shop total */
export async function PATCH(req) {
  try {
    await connectDB();

    const body = await req.json();

    if (!body?.shopId) {
      return NextResponse.json(
        { error: "shopId missing" },
        { status: 400 }
      );
    }

    const updatedShop = await Shop.findByIdAndUpdate(
      body.shopId,
      { total: Number(body.total) },
      { new: true }
    );

    if (!updatedShop) {
      return NextResponse.json(
        { error: "Shop not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: "Shop total updated successfully ✅",
      shop: {
        shopId: updatedShop._id,
        total: updatedShop.total,
      },
    });
  } catch (error) {
    console.error("PATCH ERROR:", error);

    return NextResponse.json(
      { error: "Server error", details: error.message },
      { status: 500 }
    );
  }
}


