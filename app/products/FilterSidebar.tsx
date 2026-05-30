"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";

type Props = {
  categories: string[];
  brands: string[];
  isMobile?: boolean;
  onClose?: () => void;
};

// Persian labels for categories
const categoryLabels: Record<string, string> = {
  men: "عینک مردانه",
  women: "عینک زنانه",
  kids: "عینک کودک",
};

export default function FilterSidebar({ categories, brands, isMobile = false, onClose }: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [selectedBrand, setSelectedBrand] = useState<string>("");

  // Read from URL on mount and when URL changes
  useEffect(() => {
    const categoryParam = searchParams.get("category") || "";
    const brandParam = searchParams.get("brand") || "";
    setSelectedCategory(categoryParam);
    setSelectedBrand(brandParam);
  }, [searchParams]);

  function applyFilters(category?: string, brand?: string) {
    const params = new URLSearchParams();
    if (category) params.set("category", category);
    if (brand) params.set("brand", brand);
    const url = `/products${params.toString() ? `?${params.toString()}` : ""}`;
    router.push(url);
    if (isMobile && onClose) onClose();
  }

  function handleCategoryChange(category: string) {
    // If clicking the same category, deselect it (set to empty string)
    // Otherwise, select the new category
    const newCategory = selectedCategory === category ? "" : category;
    setSelectedCategory(newCategory);
    applyFilters(newCategory, selectedBrand);
  }

  function handleBrandChange(brand: string) {
    // If clicking the same brand, deselect it (set to empty string)
    // Otherwise, select the new brand
    const newBrand = selectedBrand === brand ? "" : brand;
    setSelectedBrand(newBrand);
    applyFilters(selectedCategory, newBrand);
  }

  function clearFilters() {
    setSelectedCategory("");
    setSelectedBrand("");
    router.push("/products");
    if (isMobile && onClose) onClose();
  }

  const filterContent = (
    <div className="space-y-6">
      {/* Categories Section */}
      <div>
        <h4 className="text-lg font-bold border-b border-gray-200 pb-2 mb-3">دسته‌بندی</h4>
        <div className="space-y-2">
          {categories.map((cat) => (
            <label key={cat} className="flex items-center justify-between cursor-pointer hover:bg-gray-50 p-2 rounded-md transition">
              <span className="text-gray-700">{categoryLabels[cat] || cat}</span>
              <input
                type="checkbox"
                checked={selectedCategory === cat}
                onChange={() => handleCategoryChange(cat)}
                className="w-4 h-4 text-teal-600 focus:ring-teal-500 rounded"
              />
            </label>
          ))}
        </div>
        {selectedCategory && (
          <button
            onClick={() => handleCategoryChange(selectedCategory)}
            className="text-xs text-teal-600 hover:text-teal-700 mt-2 mr-2"
          >
            ✕ حذف دسته‌بندی
          </button>
        )}
      </div>

      {/* Brands Section */}
      <div>
        <h4 className="text-lg font-bold border-b border-gray-200 pb-2 mb-3">برند</h4>
        <div className="max-h-48 overflow-y-auto space-y-2">
          {brands.map((brand) => (
            <label key={brand} className="flex items-center justify-between cursor-pointer hover:bg-gray-50 p-2 rounded-md transition">
              <span className="text-gray-700">{brand}</span>
              <input
                type="checkbox"
                checked={selectedBrand === brand}
                onChange={() => handleBrandChange(brand)}
                className="w-4 h-4 text-teal-600 focus:ring-teal-500 rounded"
              />
            </label>
          ))}
        </div>
        {selectedBrand && (
          <button
            onClick={() => handleBrandChange(selectedBrand)}
            className="text-xs text-teal-600 hover:text-teal-700 mt-2 mr-2"
          >
            ✕ حذف برند
          </button>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3 pt-4 border-t border-gray-200">
        <button
          className="flex-1 bg-teal-600 text-white py-2.5 rounded-lg font-medium hover:bg-teal-700 transition"
          onClick={() => applyFilters(selectedCategory, selectedBrand)}
        >
          اعمال فیلتر
        </button>
        <button
          className="flex-1 border border-gray-300 bg-white py-2.5 rounded-lg font-medium text-gray-700 hover:bg-gray-50 transition"
          onClick={clearFilters}
        >
          پاک کردن همه
        </button>
      </div>
    </div>
  );

  if (isMobile) {
    return (
      <div className="h-full flex flex-col">
        <div className="flex items-center justify-between pb-4 border-b border-gray-200 mb-4">
          <h3 className="text-xl font-bold">فیلترها</h3>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-gray-100 transition"
            aria-label="بستن"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="flex-1 overflow-y-auto">
          {filterContent}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 sticky top-24">
      {filterContent}
    </div>
  );
}