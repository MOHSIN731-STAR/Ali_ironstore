"use client";
import { useEffect, useState } from "react";
import axios from "axios";
import RecordForm from "./component/RecordForm";


export default function Home() {
  const [shops, setShops] = useState([]);
  const [selectedShop, setSelectedShop] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function fetchShops() {
      try {
        setLoading(true);
        const res = await axios.get("/api/shops");
        setShops(res.data);
      } catch (error) {
        console.error("Failed to fetch shops", error);
        alert("Shops load nahi ho sakay");
      } finally {
        setLoading(false);
      }
    }

    fetchShops();
  }, []);

  return (
    <>
   
    <div className="p-10">
      <h1 className="text-2xl font-bold mb-4">Select Shop</h1>

      {loading && <p>Loading shops...</p>}

      <div className="flex gap-3 mb-6 flex-wrap">
        {shops.map(shop => (
          <button
            key={shop._id}
            onClick={() => setSelectedShop(shop.name)}
            className={`px-4 py-2 rounded text-white 
              ${selectedShop === shop.name ? "bg-green-600" : "bg-blue-600"}`}
          >
            {shop.name}
          </button>
        ))}
      </div>

      {selectedShop && (
        <RecordForm shopName={selectedShop} />
      )}
    </div>
    </>
  );
}
