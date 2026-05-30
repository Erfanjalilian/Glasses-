"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/app/context/CartContext";

import products from "@/data/products.json";

type Product = {
  id: string;
  title: string;
  category: string;
  brand: string;
  price: number;
  discountPercent: number;
  finalPrice: number;
  imageUrl: string;
};

type MobileCategory = "men" | "women" | "kids";

const categoryLabels: Record<MobileCategory, string> = {
  men: "عینک مردانه",
  women: "عینک زنانه",
  kids: "عینک کودک",
};

export default function Header() {
  const { getTotalItems, isLoaded } = useCart();
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [activeMobileCategory, setActiveMobileCategory] = useState<MobileCategory>("men");

  const brands = useMemo(() => {
    const getBrands = (category: string) =>
      [
        ...new Set(
          (products as Product[])
            .filter((item) => item.category === category)
            .map((item) => item.brand)
        ),
      ];

    return {
      men: getBrands("men"),
      women: getBrands("women"),
      kids: getBrands("kids"),
    };
  }, []);

  const totalItems = isLoaded ? getTotalItems() : 0;

  return (
    <header dir="rtl" className="relative w-full bg-white border-b border-gray-200">
      {/* Mobile Top Bar */}
      <div className="fixed inset-x-0 top-0 z-50 border-b border-gray-200 bg-white lg:hidden">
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
            <button
              type="button"
              className="rounded-full border border-gray-200 bg-white p-2 text-gray-600 transition hover:bg-gray-50"
              aria-label="حساب کاربری"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
            </button>
          </div>

          <Link href="/" className="shrink-0">
            <Image
              src="/Images/IMG_20260530_110018_526.png.jpg"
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
            </div>
          </div>
        )}
      </div>

      {/* Spacer for fixed mobile top bar */}
      <div className="h-14 lg:hidden" />

      {/* Desktop Header Content */}
      <div className="hidden lg:block">
        <div className="mx-auto w-[90%] max-w-[1600px] px-4">
          <div className="flex h-24 items-center justify-between">
            <div className="flex items-center gap-3">
              <Link href="/" className="shrink-0">
                <Image
                  src="/Images/IMG_20260530_110018_526.png.jpg"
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
              <button
                type="button"
                className="rounded-full border border-gray-200 bg-white p-2 text-gray-600 transition hover:bg-gray-50"
                aria-label="حساب کاربری"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
              </button>
            </div>

            <div className="w-full max-w-[33%]">
              <div className="relative">
                <input
                  type="text"
                  placeholder="جستجو..."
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
              </div>
            </div>
          </div>
        </div>

        <nav className="border-t border-gray-100">
          <div className="mx-auto w-[90%] max-w-[1600px] px-4">
            <ul className="flex items-center justify-start gap-10 py-4">
              {(["men", "women", "kids"] as MobileCategory[]).map((category) => (
                <li key={category} className="group relative">
                  <Link
                    href={`/products?category=${category}`}
                    className="inline-flex items-center gap-2 font-medium text-gray-700 hover:text-cyan-700"
                  >
                    {categoryLabels[category]}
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

                  {brands[category].length > 0 && (
                    <div className="invisible absolute right-0 top-full z-50 mt-3 w-64 rounded-lg border border-gray-100 bg-white opacity-0 shadow-xl transition-all duration-200 group-hover:visible group-hover:opacity-100">
                      <div className="p-3">
                        {brands[category].map((brand) => (
                          <Link
                            key={brand}
                            href={`/products?category=${category}&brand=${encodeURIComponent(brand)}`}
                            className="block rounded-md px-3 py-2 text-sm text-gray-700 hover:bg-cyan-50 hover:text-cyan-700"
                          >
                            {brand}
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </li>
              ))}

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

        <div className="mt-6 space-y-3">
          {(["men", "women", "kids"] as MobileCategory[]).map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => setActiveMobileCategory(category)}
              className={`w-full rounded-xl border px-4 py-3 text-right text-sm font-medium transition ${activeMobileCategory === category ? "border-cyan-600 bg-cyan-50 text-cyan-700" : "border-gray-200 bg-white text-gray-700 hover:border-cyan-600 hover:bg-cyan-50"}`}
            >
              {categoryLabels[category]}
            </button>
          ))}
        </div>

        <div className="mt-6 rounded-3xl border border-gray-200 bg-slate-50 p-4">
          <h3 className="text-sm font-semibold text-gray-900">برندهای {categoryLabels[activeMobileCategory]}</h3>
          <div className="mt-3 space-y-2">
            {brands[activeMobileCategory].length > 0 ? (
              brands[activeMobileCategory].map((brand) => (
                <Link
                  key={brand}
                  href={`/products?category=${activeMobileCategory}&brand=${encodeURIComponent(brand)}`}
                  onClick={() => setMobileDrawerOpen(false)}
                  className="block rounded-xl px-3 py-2 text-sm text-gray-700 transition hover:bg-white hover:text-cyan-700"
                >
                  {brand}
                </Link>
              ))
            ) : (
              <p className="text-sm text-gray-500">برای این دسته‌بندی برند معتبری موجود نیست.</p>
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