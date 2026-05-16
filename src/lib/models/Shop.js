//import mongoose from "mongoose";
 const mongoose = require("mongoose");

const ShopSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
   total: { type: Number, default: 0 },
   paid: { type: Number, default: 0 }
});

// export default mongoose.models.Shop || mongoose.model("Shop", ShopSchema);
module.exports = mongoose.models.Shop || mongoose.model("Shop", ShopSchema);
