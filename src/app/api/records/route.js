const { connectDB } = require('../../../lib/db')
// import Shop from "@/lib/models/Shop";
const Record = require('../../../lib/models/Record');
const Shop = require('../../../lib/models/Shop');
import { NextResponse } from "next/server";


export async function POST(req) {
  await connectDB();

  const { shopName, quantity, price, fare } = await req.json();

  // Find the shop
  const shop = await Shop.findOne({ name: shopName });
  if (!shop) {
    return NextResponse.json({ error: "Shop not found" }, { status: 404 });
  }

  // Calculate totalPrice for this new record
  const recordTotalPrice = (quantity * price)+ Number(fare);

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
  try {
    await connectDB();

    // 1. Get all shops (with their current total)
    const shops = await Shop.find().lean(); // lean() = faster + plain JS objects
    const shopMap = {};

    shops.forEach(shop => {
      const id = shop._id.toString();
      shopMap[id] = {
        shopId: id,                    // added for frontend clarity
        shopName: shop.name,
        total: shop.total || 0,        // current saved total
        cumulativeTotal: shop.total || 0, // start point
        records: []
      };
    });

    // 2. Get all records sorted by date (oldest → newest)
    const records = await Record.find()
      .populate('shop', 'name')        // only need name (already have _id)
      .sort({ date: 1 })
      .lean();                         // faster

    // 3. Process records + calculate running total
    let skipped = 0;

    records.forEach(record => {
      // Guard against missing / deleted / invalid shop reference
      if (!record.shop || !record.shop._id) {
        skipped++;
        return; // skip this record
      }

      const shopId = record.shop._id.toString();

      // Skip if shop no longer exists in our shopMap
      if (!shopMap[shopId]) {
        skipped++;
        return;
      }

      const price = Number(record.totalPrice) || 0;

      // Update running total
      shopMap[shopId].cumulativeTotal += price;

      // Add record with cumulative value at this point
      shopMap[shopId].records.push({
        _id: record._id.toString(),
        quantity: record.quantity,
        fare: record.fare,
        price: record.price,
        totalPrice: price,
        date: record.date,
        cumulativeTotal: shopMap[shopId].cumulativeTotal
      });
    });

    // 4. Prepare response
    const result = Object.values(shopMap);

    // Optional: add some debug/info (you can remove later)
    const responseData = {
      shops: result,
      metadata: {
        totalShops: shops.length,
        totalRecordsProcessed: records.length,
        recordsSkipped: skipped,
        timestamp: new Date().toISOString()
      }
    };

    return NextResponse.json(responseData);

  } catch (error) {
    console.error('GET /api/records error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch records', details: error.message },
      { status: 500 }
    );
  }
}



export async function PUT(req) {
  try {
    await connectDB();

    const { id, quantity, fare, price } = await req.json();

    const record = await Record.findById(id);
    if (!record) {
      return NextResponse.json({ message: "Record not found" }, { status: 404 });
    }

    const oldTotalPrice = Number(record.totalPrice) || 0;

    const newTotalPrice =
      (Number(quantity) * Number(price)) + Number(fare);

    // update record
    record.quantity = quantity;
    record.fare = fare;
    record.price = price;
    record.totalPrice = newTotalPrice;
    record.date = new Date();

    await record.save();

    // 🔥 update shop total
    await Shop.findByIdAndUpdate(record.shop, {
      $inc: { total: newTotalPrice - oldTotalPrice }
    });

    return NextResponse.json(record);

  } catch (error) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}

export async function DELETE(req) {
  try {
    await connectDB();

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { message: "Record ID is required" },
        { status: 400 }
      );
    }

    const record = await Record.findById(id);
    if (!record) {
      return NextResponse.json(
        { message: "Record not found" },
        { status: 404 }
      );
    }

    const priceToRemove = Number(record.totalPrice) || 0;

    await Record.findByIdAndDelete(id);

    // 🔥 update shop total
    await Shop.findByIdAndUpdate(record.shop, {
      $inc: { total: -priceToRemove }
    });

    return NextResponse.json({
      message: "Record deleted successfully"
    });

  } catch (error) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}



