"use client";

import { useState } from "react";
import FilterSidebar from "@/app/products/FilterSidebar";

type Props = {
  categories: string[];
  brands: string[];
};

export default function MobileFilterDrawer({ categories, brands }: Props) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      {/* Filter Button */}
      <button
        onClick={() => setIsOpen(true)}
        className="w-full flex items-center justify-center gap-2 bg-white border border-gray-200 rounded-lg py-3 px-4 text-gray-700 font-medium hover:bg-gray-50 transition"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
        </svg>
        فیلترها
        {categories.length > 0 && (
          <span className="bg-teal-100 text-teal-700 text-xs px-2 py-0.5 rounded-full">
            {categories.length} دسته
          </span>
        )}
      </button>

      {/* Drawer Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 transition-opacity lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Drawer */}
      <div
        className={`fixed inset-y-0 right-0 z-50 w-[85vw] max-w-sm transform bg-white shadow-2xl transition-transform duration-300 ease-out lg:hidden ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="h-full flex flex-col p-5 overflow-y-auto">
          <FilterSidebar
            categories={categories}
            brands={brands}
            isMobile={true}
            onClose={() => setIsOpen(false)}
          />
        </div>
      </div>
    </>
  );
}