"use client";
import { useState } from "react";
import axios from "axios";

export default function RecordForm({ shopName }) {
  const [quantity, setQuantity] = useState(0);
  const [fare, setFare] = useState(0);
  const [price, setPrice] = useState(0);

  const totalPrice = quantity * price + Number(fare);

  async function handleSubmit(e) {
    e.preventDefault();

    try {
      await axios.post("/api/records", {
        shopName,
        quantity: Number(quantity),
        fare: Number(fare),
        price: Number(price),
      });

      alert("Record saved");

      setQuantity(0);
      setFare(0);
      setPrice(0);
    } catch (error) {
      console.error(error);
      alert("Error saving record");
    }
  }

  return (
    <div className="w-full max-w-md mx-auto bg-white border rounded-xl shadow-sm p-4 sm:p-6">
      
      <h2 className="font-bold text-lg sm:text-xl mb-1 text-center">
        Shop: {shopName}
      </h2>

      <form onSubmit={handleSubmit} className="space-y-4">

        {/* Quantity */}
        <div>
          <label className="block mb-1 font-bold text-sm sm:text-base">
            DG سیمنٹ
          </label>
          <input
            type="number"
            value={quantity}
            onChange={e => setQuantity(e.target.value)}
            placeholder="Quantity"
            className="w-full border rounded-lg px-3 py-2 text-base focus:outline-none focus:ring-2 focus:ring-green-500"
          />
        </div>

        {/* Fare */}
        <div>
          <label className="block mb-1 font-bold text-sm sm:text-base">
            کرایہ
          </label>
          <input
            type="number"
            value={fare}
            onChange={e => setFare(e.target.value)}
            placeholder="Fare"
            className="w-full border rounded-lg px-3 py-2 text-base focus:outline-none focus:ring-2 focus:ring-green-500"
          />
        </div>

        {/* Price */}
        <div>
          <label className="block mb-1 font-bold text-sm sm:text-base">
            رقم
          </label>
          <input
            type="number"
            value={price}
            onChange={e => setPrice(e.target.value)}
            placeholder="Price"
            className="w-full border rounded-lg px-3 py-2 text-base focus:outline-none focus:ring-2 focus:ring-green-500"
          />
        </div>

        {/* Total */}
        <div className="bg-gray-100 rounded-lg p-3 text-center font-semibold text-base sm:text-lg">
          Total Price: <span className="text-green-600">{totalPrice}</span>
        </div>

        {/* Submit */}
        <button
          type="submit"
          className="w-full bg-green-600 hover:bg-green-700 text-white py-3 rounded-lg font-semibold text-base transition"
        >
          Save Record
        </button>

      </form>
    </div>
  );
}
