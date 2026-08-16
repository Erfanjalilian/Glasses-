"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/app/context/CartContext";

// Updated Product type based on your new API structure
type Product = {
  id: number;
  title: string;
  price: number;
  primary_price: number;
  inventory: number;
  description: string;
  category: {
    id: number;
    title: string;
    parent: any;
  };
  category_list: {
    id: number;
    title: string;
    slug: string;
  }[];
  attribute_groups: {
    title: string;
    attributes: {
      id: number;
      title: string;
      value: string;
    }[];
  }[];
  photo: {
    id: number;
    original: string;
    xs: string;
    sm: string;
    md: string;
    lg: string;
  };
  photos: any[];
  vendor: any;
  status: { name: string; value: number };
  created_at: string;
  updated_at: string;
  is_available: boolean;
  is_saleable: boolean;
  rating?: number;
  review_count?: number;
};

type Category = {
  id: string;
  title: string;
  products: Product[];
  brands: string[];
};

export default function Header() {
  const { getTotalItems, isLoaded } = useCart();
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [activeMobileCategory, setActiveMobileCategory] = useState<string>("");
  const [mobileHeaderHeight, setMobileHeaderHeight] = useState<number>(56);
  const mobileHeaderRef = useRef<HTMLDivElement | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<Product[]>([]);
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [hoveredCategory, setHoveredCategory] = useState<string | null>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearCloseTimer = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current as any);
      closeTimerRef.current = null;
    }
  };

  const startCloseTimer = () => {
    clearCloseTimer();
    closeTimerRef.current = setTimeout(() => {
      setHoveredCategory(null);
      closeTimerRef.current = null;
    }, 150);
  };

  const updateMobileHeaderHeight = () => {
    if (mobileHeaderRef.current) {
      setMobileHeaderHeight(mobileHeaderRef.current.offsetHeight);
    }
  };

  useEffect(() => {
    updateMobileHeaderHeight();
  }, [mobileSearchOpen]);

  useEffect(() => {
    updateMobileHeaderHeight();
    window.addEventListener("resize", updateMobileHeaderHeight);
    return () => window.removeEventListener("resize", updateMobileHeaderHeight);
  }, []);

  // Fetch products from your API
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        console.log("Fetching products from /api/products...");
        const response = await fetch('/api/products');
        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        console.log("Raw API response:", data);
        
        // Handle both array response and paginated response
        let productsArray = [];
        if (Array.isArray(data)) {
          productsArray = data;
          console.log("Response is an array with", productsArray.length, "products");
        } else if (data.products && Array.isArray(data.products)) {
          productsArray = data.products;
          console.log("Response has products array with", productsArray.length, "products");
        } else {
          console.error("Unexpected response format:", data);
          productsArray = [];
        }
        
        setProducts(productsArray);
        
        if (productsArray.length === 0) {
          console.warn("No products found in API response");
          setCategories([]);
          setLoading(false);
          return;
        }
        
        // Log the first product to see its structure
        console.log("First product structure:", productsArray[0]);
        console.log("First product category:", productsArray[0].category);
        console.log("First product category title:", productsArray[0].category?.title);
        
        // Dynamically extract unique categories from products
        const categoryMap = new Map<string, { products: Product[]; brands: Set<string> }>();

        const extractBrand = (product: Product) => {
          const brandAttribute = product.attribute_groups
            ?.flatMap((group) => group.attributes)
            .find((attr) => attr.title === "برند" || attr.title === "brand");

          if (brandAttribute?.value) {
            return brandAttribute.value.trim();
          }

          if (product.vendor?.title) {
            return product.vendor.title.trim();
          }

          return "";
        };

        productsArray.forEach((product: Product, index: number) => {
          let categoryTitle: string | null = null;

          if (product.category && typeof product.category !== "string" && product.category.title) {
            categoryTitle = product.category.title;
          } else if (product.category_list && product.category_list.length > 0) {
            categoryTitle = product.category_list[0]?.title || null;
          } else if (typeof product.category === "string") {
            categoryTitle = product.category;
          }

          if (categoryTitle) {
            if (!categoryMap.has(categoryTitle)) {
              categoryMap.set(categoryTitle, { products: [], brands: new Set() });
            }

            const entry = categoryMap.get(categoryTitle)!;
            entry.products.push(product);

            const brand = extractBrand(product);
            if (brand) {
              entry.brands.add(brand);
            }
          } else {
            console.warn(`Product ${product.id} "${product.title}" has no valid category`);
          }
        });

        const categoriesArray: Category[] = Array.from(categoryMap.entries()).map(([title, entry]) => ({
          id: title.replace(/\s/g, "_").toLowerCase(),
          title,
          products: entry.products,
          brands: Array.from(entry.brands).sort((a, b) => a.localeCompare(b, "fa")),
        }));

        setCategories(categoriesArray);
        console.log("Final categories array:", categoriesArray.map(c => ({ 
          title: c.title, 
          productCount: c.products.length,
          firstFewProducts: c.products.slice(0, 2).map(p => p.title)
        })));
        
        // Set first category as active for mobile
        if (categoriesArray.length > 0) {
          setActiveMobileCategory(categoriesArray[0].id);
        }
        
      } catch (error) {
        console.error("Error fetching products:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  // Search functionality
  useEffect(() => {
    if (searchQuery.trim()) {
      const results = products.filter(product =>
        product.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.description?.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setSearchResults(results.slice(0, 10));
      setShowSearchResults(true);
    } else {
      setSearchResults([]);
      setShowSearchResults(false);
    }
  }, [searchQuery, products]);

  const totalItems = isLoaded ? getTotalItems() : 0;

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  };

  const clearSearch = () => {
    setSearchQuery("");
    setShowSearchResults(false);
  };

  const getActiveCategory = () => {
    return categories.find(c => c.id === activeMobileCategory);
  };

  if (loading) {
    return (
      <header dir="rtl" className="relative w-full bg-white border-b border-gray-200">
        <div className="h-14 lg:hidden" />
        <div className="hidden lg:block">
          <div className="mx-auto w-[90%] max-w-[1600px] px-4 py-4">
            در حال بارگذاری...
          </div>
        </div>
      </header>
    );
  }

  return (
    <header dir="rtl" className="relative w-full bg-white border-b border-gray-200">
      {/* Mobile Top Bar */}
      <div ref={mobileHeaderRef} className="fixed inset-x-0 top-0 z-50 border-b border-gray-200 bg-white lg:hidden">
        <div className="mx-auto flex h-14 items-center justify-between px-4">
          <div className="flex items-center gap-3">
            <Link
              href="/cart"
              className="relative rounded-full border border-gray-200 bg-white p-2 text-gray-600 transition hover:bg-gray-50"
              aria-label="سبد خرید"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M6 6h15l-1.5 9h-12z" />
                <circle cx="9" cy="20" r="1" />
                <circle cx="19" cy="20" r="1" />
              </svg>
              {totalItems > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full min-w-[16px] h-4 flex items-center justify-center px-1">
                  {totalItems > 99 ? '99+' : totalItems}
                </span>
              )}
            </Link>
            <Link
              href="/login"
              className="rounded-full border border-gray-200 bg-white p-2 text-gray-600 transition hover:bg-gray-50"
              aria-label="حساب کاربری"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
            </Link>
          </div>

          <Link href="/" className="shrink-0">
            <Image
              src="/Images/IMG_20260530_110018_526.png"
              alt="لوگو"
              width={120}
              height={40}
              priority
              className="h-30 w-30"
            />
          </Link>

          <button
            type="button"
            onClick={() => setMobileSearchOpen((current) => !current)}
            className="rounded-full border border-gray-200 bg-white p-2 text-gray-600 transition hover:bg-gray-50"
            aria-label="جستجو"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="7" />
              <path d="M21 21l-4.3-4.3" />
            </svg>
          </button>
        </div>

        {mobileSearchOpen && (
          <div className="border-t border-gray-200 bg-slate-50 px-4 py-3">
            <div className="relative">
              <input
                type="text"
                placeholder="جستجو..."
                value={searchQuery}
                onChange={handleSearch}
                className="w-full rounded-full border border-gray-300 bg-white py-2 pr-12 pl-4 text-sm focus:border-cyan-600 focus:outline-none"
              />
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="absolute inset-y-0 right-4 my-auto h-5 w-5 text-gray-500"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="M21 21l-4.3-4.3" />
              </svg>
              {searchQuery && (
                <button
                  onClick={clearSearch}
                  className="absolute inset-y-0 left-4 my-auto text-gray-500 hover:text-gray-700"
                >
                  ✕
                </button>
              )}
            </div>
            {showSearchResults && searchResults.length > 0 && (
              <div className="absolute left-4 right-4 mt-2 bg-white rounded-lg shadow-lg border border-gray-200 z-50 max-h-96 overflow-y-auto">
                {searchResults.map((product) => (
                  <Link
                    key={product.id}
                    href={`/products/${product.id}`}
                    onClick={() => {
                      clearSearch();
                      setMobileSearchOpen(false);
                    }}
                    className="flex items-center gap-3 p-3 hover:bg-gray-50 border-b border-gray-100 last:border-0"
                  >
                    {product.photo?.xs && (
                      <img
                        src={product.photo.xs}
                        alt={product.title}
                        className="w-10 h-10 rounded object-cover"
                      />
                    )}
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">{product.title}</p>
                      <p className="text-xs text-gray-500">
                        {(product.primary_price * 10).toLocaleString()} ریال
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Spacer for fixed mobile top bar */}
      <div
        className="lg:hidden"
        style={{ height: `${mobileHeaderHeight}px` }}
      />

      {/* Desktop Header Content */}
      <div className="hidden lg:block">
        <div className="mx-auto w-[90%] max-w-[1600px] px-4">
          <div className="flex h-24 items-center justify-between">
            <div className="flex items-center gap-3">
              <Link href="/" className="shrink-0">
                <Image
                  src="/Images/IMG_20260530_110018_526.png"
                  alt="لوگو"
                  width={220}
                  height={50}
                  priority
                  className="h-auto w-40 md:w-20"
                />
              </Link>
              <Link
                href="/cart"
                className="relative rounded-full border border-gray-200 bg-white p-2 text-gray-600 transition hover:bg-gray-50"
                aria-label="سبد خرید"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M6 6h15l-1.5 9h-12z" />
                  <circle cx="9" cy="20" r="1" />
                  <circle cx="19" cy="20" r="1" />
                </svg>
                {totalItems > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full min-w-[16px] h-4 flex items-center justify-center px-1">
                    {totalItems > 99 ? '99+' : totalItems}
                  </span>
                )}
              </Link>
              <Link
                href="/login"
                className="rounded-full border border-gray-200 bg-white p-2 text-gray-600 transition hover:bg-gray-50"
                aria-label="حساب کاربری"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
              </Link>
            </div>

            <div className="w-full max-w-[33%] relative">
              <div className="relative">
                <input
                  type="text"
                  placeholder="جستجو..."
                  value={searchQuery}
                  onChange={handleSearch}
                  className="w-full rounded-md border border-gray-300 bg-gray-50 py-3 pr-12 pl-4 focus:border-cyan-600 focus:outline-none"
                />
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-500"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M21 21l-4.3-4.3" />
                  <circle cx="11" cy="11" r="7" />
                </svg>
                {searchQuery && (
                  <button
                    onClick={clearSearch}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                  >
                    ✕
                  </button>
                )}
              </div>
              {showSearchResults && searchResults.length > 0 && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-lg shadow-lg border border-gray-200 z-50 max-h-96 overflow-y-auto">
                  {searchResults.map((product) => (
                    <Link
                      key={product.id}
                      href={`/products/${product.id}`}
                      onClick={clearSearch}
                      className="flex items-center gap-3 p-3 hover:bg-gray-50 border-b border-gray-100 last:border-0"
                    >
                      {product.photo?.sm && (
                        <img
                          src={product.photo.sm}
                          alt={product.title}
                          className="w-12 h-12 rounded object-cover"
                        />
                      )}
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900">{product.title}</p>
                        <p className="text-xs text-gray-500">
                          {(product.primary_price * 10).toLocaleString()} ریال
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Desktop Navigation - UPDATED WITH HOME OPTION */}
        <nav className="border-t border-gray-100">
          <div className="mx-auto w-[90%] max-w-[1600px] px-4">
            <ul className="flex items-center justify-start gap-10 py-4">
              {/* HOME OPTION ADDED */}
              <li>
                <Link 
                  href="/" 
                  className="inline-flex items-center gap-2 font-medium text-gray-700 hover:text-cyan-700 transition-colors"
                >
                  <svg 
                    xmlns="http://www.w3.org/2000/svg" 
                    className="h-5 w-5" 
                    viewBox="0 0 24 24" 
                    fill="none" 
                    stroke="currentColor" 
                    strokeWidth="2"
                  >
                    <path d="M3 9.5 12 3l9 6.5v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z" />
                    <path d="M9 22V12h6v10" />
                  </svg>
                  خانه
                </Link>
              </li>

              {categories.length === 0 ? (
                <li className="text-gray-500">هیچ دسته‌بندی یافت نشد</li>
              ) : (
                categories.map((category) => (
                  <li 
                    key={category.id} 
                    className="relative"
                    onMouseEnter={() => {
                      clearCloseTimer();
                      setHoveredCategory(category.id);
                    }}
                    onMouseLeave={() => {
                      startCloseTimer();
                    }}
                  >
                    <Link
                      href={`/products?category=${encodeURIComponent(category.title)}`}
                      className="inline-flex items-center gap-2 font-medium text-gray-700 hover:text-cyan-700"
                    >
                      {category.title}
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-4 w-4"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                      </svg>
                    </Link>

                    {hoveredCategory === category.id && (
                      <div
                        className="absolute right-0 top-full z-50 mt-2 w-80 rounded-lg border border-gray-200 bg-white shadow-xl"
                        onMouseEnter={() => {
                          clearCloseTimer();
                          setHoveredCategory(category.id);
                        }}
                        onMouseLeave={() => {
                          startCloseTimer();
                        }}
                      >
                        <div className="py-2 max-h-96 overflow-y-auto">
                          <div className="px-4 py-2 border-b border-gray-100 bg-gray-50">
                            <h3 className="text-sm font-semibold text-gray-900">
                              برندهای {category.title}
                            </h3>
                            <p className="text-xs text-gray-500">
                              {category.brands.length} برند
                            </p>
                          </div>
                          {category.brands.length > 0 ? (
                            category.brands.map((brand) => (
                              <Link
                                key={brand}
                                href={`/products?category=${encodeURIComponent(category.title)}&brand=${encodeURIComponent(brand)}`}
                                className="block px-4 py-3 text-sm text-gray-700 hover:bg-cyan-50 hover:text-cyan-700 transition-colors border-b border-gray-50 last:border-0"
                                onClick={() => setHoveredCategory(null)}
                              >
                                <div className="font-medium">{brand}</div>
                              </Link>
                            ))
                          ) : (
                            <div className="px-4 py-3 text-sm text-gray-500">
                              برند معتبری برای این دسته‌بندی یافت نشد
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </li>
                ))
              )}

              <li>
                <Link href="/contact" className="font-medium text-gray-700 hover:text-cyan-700">
                  تماس با ما
                </Link>
              </li>
              <li>
                <Link href="/about" className="font-medium text-gray-700 hover:text-cyan-700">
                  درباره ما
                </Link>
              </li>
            </ul>
          </div>
        </nav>
      </div>

      {/* Mobile Drawer Overlay */}
      <div
        className={`fixed inset-0 z-40 bg-black/30 transition-opacity duration-200 lg:hidden ${mobileDrawerOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}`}
        onClick={() => setMobileDrawerOpen(false)}
      />

      {/* Mobile Categories Drawer */}
      <div
        className={`fixed inset-y-0 right-0 z-50 w-[85vw] max-w-xs transform overflow-y-auto border-l border-gray-200 bg-white p-4 shadow-2xl transition-transform duration-300 lg:hidden ${mobileDrawerOpen ? "translate-x-0" : "translate-x-full"}`}
      >
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">دسته‌بندی‌ها</h2>
            <p className="text-sm text-gray-500">برای یافتن محصول مورد نظر دسته‌بندی را انتخاب کنید</p>
          </div>
          <button
            type="button"
            onClick={() => setMobileDrawerOpen(false)}
            className="rounded-full border border-gray-200 p-2 text-gray-600 transition hover:bg-gray-50"
            aria-label="بستن"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Home option in mobile drawer */}
        <div className="mt-6 mb-4">
          <Link
            href="/"
            onClick={() => setMobileDrawerOpen(false)}
            className="flex items-center gap-3 w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-right text-sm font-medium text-gray-700 transition hover:border-cyan-600 hover:bg-cyan-50"
          >
            <svg 
              xmlns="http://www.w3.org/2000/svg" 
              className="h-5 w-5 text-cyan-600" 
              viewBox="0 0 24 24" 
              fill="none" 
              stroke="currentColor" 
              strokeWidth="2"
            >
              <path d="M3 9.5 12 3l9 6.5v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z" />
              <path d="M9 22V12h6v10" />
            </svg>
            خانه
          </Link>
        </div>

        <div className="mt-6 space-y-3">
          {categories.map((category) => (
            <button
              key={category.id}
              type="button"
              onClick={() => setActiveMobileCategory(category.id)}
              className={`w-full rounded-xl border px-4 py-3 text-right text-sm font-medium transition ${activeMobileCategory === category.id ? "border-cyan-600 bg-cyan-50 text-cyan-700" : "border-gray-200 bg-white text-gray-700 hover:border-cyan-600 hover:bg-cyan-50"}`}
            >
              {category.title}
            </button>
          ))}
        </div>

        <div className="mt-6 rounded-3xl border border-gray-200 bg-slate-50 p-4">
          <h3 className="text-sm font-semibold text-gray-900">
            برندهای {getActiveCategory()?.title || "این دسته"}
          </h3>
          <div className="mt-3 space-y-2">
            {getActiveCategory() && getActiveCategory()!.brands.length > 0 ? (
              getActiveCategory()!.brands.map((brand) => (
                <Link
                  key={brand}
                  href={`/products?category=${encodeURIComponent(getActiveCategory()!.title)}&brand=${encodeURIComponent(brand)}`}
                  onClick={() => setMobileDrawerOpen(false)}
                  className="block rounded-xl px-3 py-2 text-sm text-gray-700 transition hover:bg-white hover:text-cyan-700"
                >
                  <div className="font-medium">{brand}</div>
                </Link>
              ))
            ) : (
              <p className="text-sm text-gray-500">برندی برای این دسته‌بندی وجود ندارد</p>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="fixed inset-x-0 bottom-0 z-50 border-t border-gray-200 bg-white lg:hidden">
        <div className="mx-auto flex h-16 items-center justify-between px-4">
          <Link href="/" className="flex flex-1 flex-col items-center justify-center text-sm text-gray-700 transition hover:text-cyan-700">
            <svg xmlns="http://www.w3.org/2000/svg" className="mb-1 h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M3 9.5 12 3l9 6.5v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z" />
              <path d="M9 22V12h6v10" />
            </svg>
            خانه
          </Link>

          <button
            type="button"
            onClick={() => setMobileDrawerOpen(true)}
            className="flex flex-1 flex-col items-center justify-center text-sm text-gray-700 transition hover:text-cyan-700"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="mb-1 h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M4 6h16M4 12h16M4 18h16" />
            </svg>
            دسته‌ها
          </button>

          <Link href="/cart" className="relative flex flex-1 flex-col items-center justify-center text-sm text-gray-700 transition hover:text-cyan-700">
            <div className="relative">
              <svg xmlns="http://www.w3.org/2000/svg" className="mb-1 h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M6 6h15l-1.5 9h-12z" />
                <circle cx="9" cy="20" r="1" />
                <circle cx="19" cy="20" r="1" />
              </svg>
              {totalItems > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full min-w-[16px] h-4 flex items-center justify-center px-1">
                  {totalItems > 99 ? '99+' : totalItems}
                </span>
              )}
            </div>
            سبد خرید
          </Link>
        </div>
      </nav>

      {/* Spacer for fixed mobile bottom nav */}
      <div className="h-16 lg:hidden" />
    </header>
  );
}