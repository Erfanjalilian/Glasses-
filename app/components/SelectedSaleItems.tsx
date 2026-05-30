"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

interface ProductItem {
  id: string;
  title: string;
  imageUrl?: string;
  image?: string;
  price: number;
  finalPrice: number;
  discountedPrice?: number;
  oldPrice?: number;
  isFeatured?: boolean;
}

function formatPrice(value: number) {
  return value.toLocaleString("fa-IR");
}

export default function SelectedSaleItems() {
  const [products, setProducts] = useState<ProductItem[]>([]);

  useEffect(() => {
    async function loadProducts() {
      try {
        const response = await fetch("/api/products");
        if (!response.ok) {
          throw new Error("Failed to load products");
        }

        const data = (await response.json()) as ProductItem[];
        const featured = data
          .filter((product) => product.isFeatured ?? false)
          .slice(0, 6);

        setProducts(featured.length ? featured : data.slice(0, 6));
      } catch (error) {
        console.error("SelectedSaleItems fetch error:", error);
      }
    }

    loadProducts();
  }, []);

  return (
    <section
      dir="rtl"
      className="py-10"
    >
      <div className="mx-auto w-[95%]">

        {/* Title */}
        <div className="mb-10 flex items-center justify-between">
          <h2 className="text-3xl font-extrabold text-black md:text-5xl">
            حراجی‌های منتخب
          </h2>
        </div>

        {/* Products */}
        <div className="flex gap-6 overflow-x-auto pb-4 snap-x snap-mandatory">
          {products.map((product) => {
            const imageSrc = product.imageUrl || product.image || "/Images/product-1.jpg";
            const oldPrice = product.oldPrice ?? product.price;
            const price = product.finalPrice ?? product.price;

            return (
              <Link
                href={`/products/${product.id}`}
                key={product.id}
                className="group min-w-[220px] snap-start"
              >
                <div className="flex flex-col items-center">

                  {/* Image */}
                  <div className="relative h-[260px] w-full overflow-hidden bg-white">
                    <Image
                      src={imageSrc}
                      alt={product.title}
                      fill
                      className="object-contain transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>

                  {/* Title */}
                  <h3 className="mt-5 line-clamp-2 text-center text-xl font-bold leading-9 text-[#2f2f2f]">
                    {product.title}
                  </h3>

                  {/* Prices */}
                  <div className="mt-8 text-center">
                    <div className="text-[18px] text-[#0a8d97] line-through">
                      تومان {formatPrice(oldPrice)}
                    </div>

                    <div className="text-[20px] font-extrabold text-[#c51b4f]">
                      تومان {formatPrice(price)}
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Dots */}
      
      </div>
    </section>
  );
}

