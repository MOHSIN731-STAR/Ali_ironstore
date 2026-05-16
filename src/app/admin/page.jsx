"use client";

import { useEffect, useState } from "react";
import axios from "axios";

export default function AdminPage() {
  const [shops, setShops] = useState([]);
  const [loading, setLoading] = useState(true);

 

  // 🔹 FETCH SHOPS
  async function fetchShops() {
    try {
      setLoading(true);
      const { data } = await axios.get("/api/update-totals");

      const withInput = data.map(s => ({
        ...s,
        editTotal: s.total,
        saving: false,
      }));

      setShops(withInput);
    } catch (err) {
      console.error("Fetch Error:", err);
      alert("Failed to fetch shops");
    } finally {
      setLoading(false);
    }
  }


 

  // 🔹 UPDATE SHOP TOTAL
  async function updateShopTotal(shopId, editTotal) {
    setShops(prev =>
      prev.map(s =>
        s.shopId === shopId ? { ...s, saving: true } : s
      )
    );

    try {
      const { data } = await axios.patch("/api/update-totals", {
        shopId,
        total: Number(editTotal),
      });

      setShops(prev =>
        prev.map(s =>
          s.shopId === shopId
            ? {
                ...s,
                total: data.shop.total,
                editTotal: data.shop.total,
                saving: false,
              }
            : s
        )
      );
    } catch (err) {
      console.error("Update Error:", err);
      alert("Update failed");
      setShops(prev =>
        prev.map(s =>
          s.shopId === shopId ? { ...s, saving: false } : s
        )
      );
    }
  }

  useEffect(() => {
    fetchShops();
  }, []);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">
        Shop Total Management
      </h1>

      {/* 🔹 SHOPS GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {shops.map(shop => (
          <div
            key={shop.shopId}
            className="border p-4 rounded shadow-sm bg-white"
          >
            <h2 className="font-bold mb-3 text-center">
              {shop.shopName}
            </h2>

            <input
              type="number"
              value={shop.editTotal}
              onChange={e =>
                setShops(prev =>
                  prev.map(s =>
                    s.shopId === shop.shopId
                      ? { ...s, editTotal: e.target.value }
                      : s
                  )
                )
              }
              className="border px-3 py-1 rounded w-full mb-3"
            />

            <button
              onClick={() =>
                updateShopTotal(shop.shopId, shop.editTotal)
              }
              disabled={shop.saving}
              className="bg-green-600 text-white w-full py-1 rounded"
            >
              {shop.saving ? "Saving..." : "Update"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
