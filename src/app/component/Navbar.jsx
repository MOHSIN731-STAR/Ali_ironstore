"use client";
import { useState } from "react";
import Link from "next/link";
export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <nav className="bg-blue-800 text-white">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          
          {/* Logo */}
          <div className="text-xl font-bold">
          <Link href="/" className="hover:text-blue-200">Ali Steel Store</Link>
          </div>

          {/* Desktop Menu */}
          <div className="hidden md:flex space-x-6">
            <Link href="/" className="hover:text-blue-200">Home</Link>
            <Link href="/admin" className="hover:text-blue-200">Updated price</Link>

            <Link href="/component/Shops_show" className="hover:text-blue-200">Shop List</Link>
            <Link href="/component/Getrecord" className="hover:text-blue-200">Record/Print</Link>
            {/* <Link href="/component/Login" className="hover:text-blue-200">Login</Link> */}

            
            
          </div>

          {/* Mobile Button */}
          <button
            className="md:hidden"
            onClick={() => setOpen(!open)}
          >
            ☰
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {open && (
        <div className="md:hidden bg-blue-800 px-4 pb-4 space-y-2">
          <Link href="/" className="block hover:text-blue-200">Home</Link>
          <Link href="/Shop-list" className="block hover:text-blue-200">Shop List</Link>

          <Link href="/admin" className="block hover:text-blue-200">Updete price</Link>
          <Link href="/services" className="block hover:text-blue-200">Services</Link>
          <Link href="/contact" className="block hover:text-blue-200">Contact</Link>
          <Link href="/component/Getrecord" className="block hover:text-blue-200">Record/Print</Link>
          {/* <Link href="/component/Login" className="block hover:text-blue-200">Login</Link> */}
        </div>
      )}
    </nav>
  );
}
