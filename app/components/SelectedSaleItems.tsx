"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

// Updated Product type based on your new API structure
interface ProductItem {
  id: number;
  title: string;
  primary_price: number;
  price: number;
  inventory: number;
  description: string;
  photo: {
    id: number;
    original: string;
    xs: string;
    sm: string;
    md: string;
    lg: string;
  };
  photos: any[];
  status: { name: string; value: number };
  discount: any;
  is_available: boolean;
  is_saleable: boolean;
  rating: number;
  review_count: number;
  // Computed fields for display
  displayPrice: number;
  hasDiscount: boolean;
}

function formatPrice(value: number) {
  // Toman → Rial (ذخیره‌سازی به تومان، نمایش به ریال)
  return Math.round(value * 10).toLocaleString("fa-IR");
}

export default function SelectedSaleItems() {
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadProducts() {
      try {
        console.log("Fetching products for SelectedSaleItems...");
        const response = await fetch("/api/products");
        
        if (!response.ok) {
          throw new Error(`Failed to load products: ${response.status}`);
        }

        const data = await response.json();
        console.log("API Response:", data);
        
        // Handle both array response and paginated response
        let productsArray = [];
        if (Array.isArray(data)) {
          productsArray = data;
        } else if (data.products && Array.isArray(data.products)) {
          productsArray = data.products;
        } else {
          console.error("Unexpected API response format:", data);
          productsArray = [];
        }
        
        console.log(`Found ${productsArray.length} total products`);
        
        // Transform API products to display format
        const transformedProducts: ProductItem[] = productsArray.map((product: any) => {
          const hasDiscount = product.price < product.primary_price;
          const displayPrice = hasDiscount ? product.price : product.primary_price;
          
          return {
            id: product.id,
            title: product.title,
            primary_price: product.primary_price,
            price: product.price,
            inventory: product.inventory,
            description: product.description,
            photo: product.photo,
            photos: product.photos,
            status: product.status,
            discount: product.discount,
            is_available: product.is_available,
            is_saleable: product.is_saleable,
            rating: product.rating || 0,
            review_count: product.review_count || 0,
            displayPrice: displayPrice,
            hasDiscount: hasDiscount,
          };
        });
        
        // Sort by rating (highest first) and take top 10
        const topRatedProducts = transformedProducts
          .sort((a, b) => b.rating - a.rating)
          .slice(0, 10);
        
        console.log(`Displaying top ${topRatedProducts.length} rated products`);
        console.log("Top rated products:", topRatedProducts.map(p => ({ 
          id: p.id, 
          title: p.title, 
          rating: p.rating 
        })));
        
        setProducts(topRatedProducts);
      } catch (error) {
        console.error("SelectedSaleItems fetch error:", error);
      } finally {
        setLoading(false);
      }
    }

    loadProducts();
  }, []);

  if (loading) {
    return (
      <section dir="rtl" className="py-10">
        <div className="mx-auto w-[95%]">
          <div className="mb-10 flex items-center justify-between">
            <h2 className="text-3xl font-extrabold text-black md:text-5xl">
              محصولات با بالاترین امتیاز
            </h2>
          </div>
          <div className="flex gap-6 overflow-x-auto pb-4">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => (
              <div key={i} className="min-w-[220px] animate-pulse">
                <div className="h-[260px] w-full bg-gray-200 rounded-lg"></div>
                <div className="mt-5 h-6 bg-gray-200 rounded w-3/4 mx-auto"></div>
                <div className="mt-2 h-4 bg-gray-200 rounded w-1/2 mx-auto"></div>
                <div className="mt-8 h-8 bg-gray-200 rounded w-1/2 mx-auto"></div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (products.length === 0) {
    return (
      <section dir="rtl" className="py-10">
        <div className="mx-auto w-[95%]">
          <div className="mb-10 flex items-center justify-between">
            <h2 className="text-3xl font-extrabold text-black md:text-5xl">
              محصولات با بالاترین امتیاز
            </h2>
          </div>
          <div className="text-center py-10 text-gray-500">
            محصولی برای نمایش وجود ندارد
          </div>
        </div>
      </section>
    );
  }

  return (
    <section dir="rtl" className="py-10">
      <div className="mx-auto w-[95%]">
        {/* Title */}
        <div className="mb-10 flex items-center justify-between">
          <h2 className="text-3xl font-extrabold text-black md:text-5xl">
            محصولات با بالاترین امتیاز
          </h2>
          <Link 
            href="/products?sort=rating" 
            className="text-sm text-cyan-600 hover:text-cyan-700 font-medium"
          >
            مشاهده همه
          </Link>
        </div>

        {/* Products */}
        <div className="flex gap-6 overflow-x-auto pb-4 snap-x snap-mandatory">
          {products.map((product, index) => {
            // Get the best image available
            const imageSrc = product.photo?.md || product.photo?.lg || product.photo?.original || "/Images/product-1.jpg";
            
            // Calculate original price (primary_price is the original)
            const originalPrice = product.primary_price;
            
            // Current price (if there's a discount, use price, otherwise use primary_price)
            const currentPrice = product.displayPrice;
            
            // Check if there's an actual discount
            const hasRealDiscount = currentPrice < originalPrice;

            return (
              <Link
                href={`/products/${product.id}`}
                key={product.id}
                className="group min-w-[220px] snap-start"
              >
                <div className="flex flex-col items-center">
                  {/* Image with rank badge */}
                  <div className="relative h-[260px] w-full overflow-hidden bg-white rounded-lg">
                    {/* Rank Badge */}
                    <div className="absolute top-2 right-2 z-10 bg-gradient-to-r from-yellow-500 to-yellow-600 text-white text-sm font-bold px-3 py-1 rounded-full shadow-lg">
                      #{index + 1}
                    </div>
                    
                    <Image
                      src={imageSrc}
                      alt={product.title}
                      fill
                      className="object-contain transition-transform duration-300 group-hover:scale-105"
                      sizes="(max-width: 768px) 220px, 220px"
                      onError={(e) => {
                        console.error(`Failed to load image for product ${product.id}:`, imageSrc);
                        e.currentTarget.src = "/Images/product-1.jpg";
                      }}
                    />
                    
                    {/* Discount Badge */}
                    {hasRealDiscount && (
                      <div className="absolute top-2 left-2 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full">
                        {Math.round(((originalPrice - currentPrice) / originalPrice) * 100)}% تخفیف
                      </div>
                    )}
                    
                    {/* Availability Badge */}
                    {product.inventory <= 0 && (
                      <div className="absolute bottom-2 left-2 right-2 bg-gray-800 text-white text-xs font-bold px-2 py-1 rounded-full text-center">
                        ناموجود
                      </div>
                    )}
                  </div>

                  {/* Title */}
                  <h3 className="mt-5 line-clamp-2 text-center text-xl font-bold leading-9 text-[#2f2f2f] hover:text-cyan-700 transition-colors">
                    {product.title}
                  </h3>

                  {/* Rating */}
                  <div className="mt-2 flex items-center justify-center gap-2">
                    <div className="flex text-yellow-400">
                      {"★".repeat(Math.floor(product.rating))}
                      {"☆".repeat(5 - Math.floor(product.rating))}
                    </div>
                    <span className="text-sm font-semibold text-gray-700">
                      {product.rating.toFixed(1)}
                    </span>
                    <span className="text-xs text-gray-500">
                      ({product.review_count})
                    </span>
                  </div>

                  {/* Prices */}
                  <div className="mt-8 text-center">
                    {hasRealDiscount && (
                      <div className="text-[18px] text-[#0a8d97] line-through">
                        ریال {formatPrice(originalPrice)}
                      </div>
                    )}
                    
                    <div className={`text-[20px] font-extrabold ${hasRealDiscount ? 'text-[#c51b4f]' : 'text-[#2f2f2f]'}`}>
                      ریال {formatPrice(currentPrice)}
                    </div>
                    
                    {/* Show payment plan for expensive items (optional) */}
                    {currentPrice > 5000000 && (
                      <div className="text-xs text-gray-500 mt-1">
                        {Math.ceil((currentPrice * 10) / 12).toLocaleString("fa-IR")} ریال × ۱۲ قسط
                      </div>
                    )}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}