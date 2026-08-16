"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/app/context/CartContext";
import type { Product } from "@/app/api/products/products-data";

type Props = {
  product: Product;
};

function formatPrice(value: number) {
  // Toman → Rial (ذخیره‌سازی به تومان، نمایش به ریال)
  return Math.round(value * 10).toLocaleString("fa-IR");
}

export default function ProductActions({ product }: Props) {
  const router = useRouter();
  const { addToCart, isInCart } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [isAdding, setIsAdding] = useState(false);

  const decreaseQuantity = () => {
    if (quantity > 1) {
      setQuantity(quantity - 1);
    }
  };

  const increaseQuantity = () => {
    setQuantity(quantity + 1);
  };

  const handleAddToCart = () => {
    setIsAdding(true);
    
    // Add to cart context
    addToCart(product, quantity);
    
    // Simulate API call for feedback
    setTimeout(() => {
      setIsAdding(false);
      alert(`${product.title} به سبد خرید اضافه شد!`);
    }, 500);
  };

  const handleBuyNow = () => {
    addToCart(product, quantity);
    router.push("/cart");
  };

  const totalPrice = product.price * quantity;
  const alreadyInCart = isInCart(product.id);

  return (
    <div className="space-y-4">
      {/* Quantity Selector */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          تعداد:
        </label>
        <div className="flex items-center gap-3">
          <button
            onClick={decreaseQuantity}
            disabled={quantity <= 1}
            className={`w-10 h-10 rounded-full border flex items-center justify-center transition ${
              quantity <= 1
                ? "border-gray-200 text-gray-300 cursor-not-allowed"
                : "border-gray-300 text-gray-600 hover:bg-gray-50 hover:border-teal-500"
            }`}
            aria-label="کاهش تعداد"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
            </svg>
          </button>
          
          <span className="w-12 text-center text-lg font-semibold text-gray-800">
            {quantity}
          </span>
          
          <button
            onClick={increaseQuantity}
            className="w-10 h-10 rounded-full border border-gray-300 text-gray-600 hover:bg-gray-50 hover:border-teal-500 flex items-center justify-center transition"
            aria-label="افزایش تعداد"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
          </button>
        </div>
      </div>

      {/* Total Price */}
      {quantity > 1 && (
        <div className="text-sm text-gray-500">
          جمع: <span className="font-bold text-teal-600">{formatPrice(totalPrice)}</span> ریال
        </div>
      )}

      {/* Add to Cart Button */}
      <button
        onClick={handleAddToCart}
        disabled={isAdding}
        className={`w-full py-3 rounded-xl font-semibold transition-all duration-200 ${
          isAdding
            ? "bg-gray-400 cursor-not-allowed"
            : "bg-teal-600 hover:bg-teal-700 active:scale-95"
        } text-white`}
      >
        {isAdding ? (
          <div className="flex items-center justify-center gap-2">
            <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            افزودن به سبد خرید...
          </div>
        ) : (
          `${alreadyInCart ? "افزودن مجدد به " : "افزودن به "}سبد خرید ${quantity > 1 ? `(${quantity} عدد)` : ""}`
        )}
      </button>

      {/* Buy Now Button */}
      <button
        onClick={handleBuyNow}
        className="w-full py-3 rounded-xl font-semibold border-2 border-teal-600 text-teal-600 hover:bg-teal-50 transition"
      >
        خرید سریع
      </button>
    </div>
  );
}