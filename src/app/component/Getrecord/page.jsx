"use client";

import { useEffect, useRef, useState } from "react";
import axios from "axios";

export default function RecordsPage() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openShop, setOpenShop] = useState(null);
  const [newRecordId, setNewRecordId] = useState(null);

  // 🖨️ PRINT STATES
  const [printShop, setPrintShop] = useState(null);
  const [rowCount, setRowCount] = useState(1);
  const [selectedRows, setSelectedRows] = useState([]);

  // 📝 EDIT POPUP STATE
  const [editRecord, setEditRecord] = useState(null); 
  const [editValues, setEditValues] = useState({ quantity: 0, fare: 0, price: 0 });

  const fetchedRef = useRef(false);

  async function fetchData() {
    try {
      setLoading(true);
      const res = await axios.get("/api/records");
      const responseData = res.data;

      const shops = Array.isArray(responseData)
        ? responseData
        : responseData?.shops || [];

      setData(shops);

      let latestRecordId = null;
      let latestDate = null;

      shops.forEach(shop => {
        if (shop.records?.length > 0) {
          const lastRecord = shop.records[shop.records.length - 1];
          const recordDate = new Date(lastRecord.date);
          if (!latestDate || recordDate > latestDate) {
            latestDate = recordDate;
            latestRecordId = lastRecord._id;
          }
        }
      });

      setNewRecordId(latestRecordId || null);
    } catch (err) {
      console.error("Failed to fetch records:", err);
      alert("Failed to load data. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function saveEdit() {
    try {
      const { quantity, fare, price } = editValues;
      await axios.put("/api/records", { 
        id: editRecord._id, 
        quantity, 
        fare, 
        price 
      });
      alert("Record updated successfully");
      setEditRecord(null);
      fetchData();
    } catch (err) {
      console.error(err);
      alert("Failed to update record");
    }
  }

  async function deleteRecord(id) {
    try {
      if (!confirm("Are you sure you want to delete this record?")) return;
      await axios.delete(`/api/records?id=${id}`);
      alert("Record deleted successfully");
      fetchData();
    } catch (err) {
      console.error(err);
      alert("Failed to delete record");
    }
  }

  useEffect(() => {
    if (fetchedRef.current) return;
    fetchedRef.current = true;
    fetchData();
  }, []);

  useEffect(() => {
    if (!newRecordId) return;
    const t = setTimeout(() => setNewRecordId(null), 3000);
    return () => clearTimeout(t);
  }, [newRecordId]);

  if (loading) return <p className="p-6">Loading...</p>;

  return (
    <>
      {/* 🖨️ PRINT CSS */}
      <style jsx global>{`
        @media print {
          body { margin: 0; padding: 0; }
          .no-print { display: none !important; }
          .print-area { position: static !important; width: 100% !important; margin: 0; padding: 0; }
          table { width: 100%; border-collapse: collapse; page-break-inside: auto; }
          thead { display: table-header-group; }
          tr { page-break-inside: avoid; page-break-after: auto; }
        }
      `}</style>

      <div className="p-6 no-print">
        <h1 className="text-2xl font-bold mb-6">Shops Overview</h1>

        {/* 🔵 SHOPS GRID */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {data.map((shop, index) => (
            <div
              key={index}
              onClick={() => setOpenShop(openShop === index ? null : index)}
              className={`cursor-pointer border rounded p-4 transition ${
                openShop === index ? "border-blue-600 bg-blue-50" : "bg-white"
              }`}
            >
              <p className="font-bold text-lg">{shop.shopName}</p>
              <p className="text-sm text-gray-500">{shop.records.length} records</p>
              <p className="mt-2 font-bold text-blue-600">کل رقم :{shop.total}</p>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  const last = shop.records[shop.records.length - 1];
                  setPrintShop(shop);
                  setRowCount(1);
                  setSelectedRows(last ? [last._id] : []);
                }}
                className="mt-3 w-full bg-green-600 text-white py-1 rounded text-sm"
              >
                Print
              </button>
            </div>
          ))}
        </div>

        {/* 🟡 OPEN SHOP TABLE */}
        {openShop !== null && (
          <div className="mt-8 border rounded">
            <div className="flex justify-between bg-gray-100 px-3 py-2 font-bold">
              <p>{data[openShop].shopName}</p>
              <p className="bg-blue-700 text-white rounded px-2 py-1">بقایا رقم :{data[openShop].total}</p>
            </div>

            <table className="w-full border text-sm">
              <thead className="bg-gray-100">
                <tr>
                  <th className="border p-2">Date</th>
                  <th className="border p-2">DG سیمنٹ</th>
                  <th className="border p-2">رقم</th>
                  <th className="border p-2">کرایہ</th>
                  <th className="border p-2">کل رقم</th>
                  <th className="border p-2">Actions</th>
                </tr>
              </thead>
              <tbody>
                {data[openShop].records.map(record => (
                  <tr
                    key={record._id}
                    className={record._id === newRecordId ? "bg-black text-white" : "hover:bg-gray-50"}
                  >
                    <td className="border p-2">{new Date(record.date).toLocaleDateString()}</td>
                    <td className="border p-2 text-center">{record.quantity}</td>
                    <td className="border p-2 text-center">{record.price}</td>
                    <td className="border p-2 text-center">{record.fare}</td>
                    <td className="border p-2 text-center font-semibold">Rs {record.totalPrice}</td>
                    <td className="border p-2 flex gap-1 justify-center">
                      {/* <button
                        onClick={() => {
                          setEditRecord(record);
                          setEditValues({
                            quantity: record.quantity,
                            fare: record.fare,
                            price: record.price
                          });
                        }}
                        className="px-2 py-1 bg-yellow-400 text-white rounded text-xs"
                      >
                        Edit
                      </button> */}
                      <button
                        onClick={() => deleteRecord(record._id)}
                        className="px-2 py-1 bg-red-600 text-white rounded text-xs"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* 🖨️ PRINT POPUP */}
      {printShop && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 print-area">
          <div className="bg-white p-4 rounded w-full max-w-[520px]">
            <h2 className="font-bold text-lg mb-2 text-center">{printShop.shopName}</h2>

            <input
              type="number"
              min="1"
              max={printShop.records.length}
              value={rowCount}
              onChange={(e) => {
                const val = Number(e.target.value);
                setRowCount(val);
                setSelectedRows(printShop.records.slice(-val).map(r => r._id));
              }}
              className="border w-full p-2 my-2 no-print"
            />

            <table className="w-full border text-sm">
              <thead className="bg-gray-100">
                <tr>
                  <th className="border p-1">Date</th>
                  <th className="border p-1">DG سیمنٹ</th>
                  <th className="border p-1">رقم</th>
                  <th className="border p-1">کرایہ</th>
                  <th className="border p-1">کل رقم</th>
                </tr>
              </thead>
              <tbody>
                {printShop.records
                  .filter(r => selectedRows.includes(r._id))
                  .map(r => (
                    <tr key={r._id}>
                      <td className="border p-1">{new Date(r.date).toLocaleDateString()}</td>
                      <td className="border p-1 text-center">{r.quantity}</td>
                      <td className="border p-1 text-center">{r.price}</td>
                      <td className="border p-1 text-center">{r.fare}</td>
                      <td className="border p-1 text-center font-semibold">Rs {r.totalPrice}</td>
                    </tr>
                  ))}
              </tbody>
            </table>

            <p className="text-sm font-semibold flex justify-end mt-3">
              بقایا رقم:
              <span className="font-bold ml-1">{printShop.total}</span>
            </p>

            <div className="flex justify-end gap-2 mt-4 no-print">
              <button onClick={() => setPrintShop(null)} className="px-3 py-1 border rounded">Cancel</button>
              <button onClick={() => window.print()} className="px-3 py-1 bg-blue-600 text-white rounded">Print</button>
            </div>
          </div>
        </div>
      )}

      {/* 🟢 EDIT RECORD POPUP */}
      {editRecord && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white p-4 rounded w-full max-w-[400px]">
            <h2 className="font-bold text-lg mb-2 text-center">Edit Record</h2>

            <label className="block my-1">
              Quantity:
              <input
                type="number"
                value={editValues.quantity}
                onChange={(e) => setEditValues({ ...editValues, quantity: Number(e.target.value) })}
                className="border w-full p-2"
              />
            </label>

            <label className="block my-1">
              Price:
              <input
                type="number"
                value={editValues.price}
                onChange={(e) => setEditValues({ ...editValues, price: Number(e.target.value) })}
                className="border w-full p-2"
              />
            </label>

            <label className="block my-1">
              Fare:
              <input
                type="number"
                value={editValues.fare}
                onChange={(e) => setEditValues({ ...editValues, fare: Number(e.target.value) })}
                className="border w-full p-2"
              />
            </label>

            <div className="flex justify-end gap-2 mt-4">
              <button
                onClick={() => setEditRecord(null)}
                className="px-3 py-1 border rounded"
              >
                Cancel
              </button>
              <button
                onClick={saveEdit}
                className="px-3 py-1 bg-blue-600 text-white rounded"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
