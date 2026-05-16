"use client";

import { useEffect, useState } from "react";
import axios from "axios";

export default function ShopsPage() {
  const [shops, setShops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editId, setEditId] = useState(null);
  const [editName, setEditName] = useState("");
    const [shopName, setShopName] = useState("");
    const [adding, setAdding] = useState(false);

  // 🔹 GET SHOPS
  async function fetchShops() {
    try {
      setLoading(true);
      const res = await axios.get("/api/shops");
      setShops(res.data);
    } catch (err) {
      alert("Data load nahi hua");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchShops();
  }, []);

  // 🔹 DELETE
  async function handleDelete(id) {
    if (!confirm("Delete karna hai?")) return;

    try {
      await axios.delete(`/api/shops/${id}`);
      setShops(shops.filter((shop) => shop._id !== id));
    } catch (err) {
      alert("Delete failed");
    }
  }

  // 🔹 UPDATE
  async function handleUpdate(id) {
    try {
      const res = await axios.put(`/api/shops/${id}`, {
        name: editName,
      });

      setShops(
        shops.map((shop) =>
          shop._id === id ? res.data : shop
        )
      );

      setEditId(null);
      setEditName("");
    } catch (err) {
      alert("Update failed");
    }
  }
   async function addShop() {
      if (!shopName.trim()) {
        alert("Shop name required");
        return;
      }
  
      try {
        setAdding(true);
        const { data } = await axios.post("/api/shops", { name: shopName });
  
        setShopName("");
        fetchShops(); // refresh list
      } catch (err) {
        console.error("Add Shop Error:", err);
        alert("Failed to add shop");
      } finally {
        setAdding(false);
      }
    }

  if (loading) return <p className="p-6">Loading...</p>;

  return (
    <div className="p-6">
            <div className="flex gap-2 mb-6 max-w-md">
        <input
          type="text"
          placeholder="New shop name"
          value={shopName}
          onChange={e => setShopName(e.target.value)}
          className="border px-3 py-2 rounded w-full"
        />
        <button
          onClick={addShop}
          disabled={adding}
          className="bg-blue-600 text-white px-4 rounded"
        >
          {adding ? "Adding..." : "Add"}
        </button>
      </div>

      {loading && <p>Loading...</p>}
      <h1 className="text-2xl font-bold mb-6">Shops</h1>

      {/* 🔹 3 COLUMN GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {shops.map((shop) => (
          <div
            key={shop._id}
            className="border rounded-lg p-4 shadow hover:shadow-lg transition"
          >
            {/* NAME / INPUT */}
            {editId === shop._id ? (
              <input
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="border p-2 w-full rounded mb-3"
              />
            ) : (
              <h2 className="text-lg font-semibold mb-3">
                {shop.name}
              </h2>
            )}

            {/* BUTTONS */}
            <div className="flex gap-2">
              {editId === shop._id ? (
                <button
                  onClick={() => handleUpdate(shop._id)}
                  className="bg-green-600 text-white px-3 py-1 rounded"
                >
                  Save
                </button>
              ) : (
                <button
                  onClick={() => {
                    setEditId(shop._id);
                    setEditName(shop.name);
                  }}
                  className="bg-blue-600 text-white px-3 py-1 rounded"
                >
                  Update
                </button>
              )}

              <button
                onClick={() => handleDelete(shop._id)}
                className="bg-red-600 text-white px-3 py-1 rounded"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
