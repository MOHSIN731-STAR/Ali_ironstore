const mongoose = require("mongoose");
const RecordSchema = new mongoose.Schema(
  {
    shop: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Shop",
      required: true,
    },
    quantity: Number,
    price: Number,
    fare: Number,
    totalPrice: Number,
    date: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports =
  mongoose.models.Record || mongoose.model("Record", RecordSchema);