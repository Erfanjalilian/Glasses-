"use client";

import { useCart } from "@/app/context/CartContext";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/app/context/AuthContext";
import { FREE_SHIPPING_THRESHOLD_TOMAN } from "@/constants/shipping";

function formatPrice(value: number) {
  // Toman → Rial (ذخیره‌سازی به تومان، نمایش به ریال)
  return Math.round(value * 10).toLocaleString("fa-IR");
}

export default function CartPage() {
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const { items, removeFromCart, updateQuantity, clearCart, getTotalPrice, getTotalItems } = useCart();

  const handleQuantityChange = (productId: number, newQuantity: number) => {
    if (newQuantity < 1) {
      removeFromCart(productId);
    } else {
      updateQuantity(productId, newQuantity);
    }
  };

  const handleCheckout = () => {
    // کاربر باید وارد حساب خود شده باشد
    if (!isAuthenticated) {
      router.push("/login");
      return;
    }
    // انتقال به صفحه تکمیل اطلاعات ارسال
    router.push("/checkout");
  };

  if (items.length === 0) {
    return (
      <div dir="rtl" className="min-h-[70vh] bg-gray-50 flex items-center justify-center px-4">
        <div className="text-center">
          <div className="mb-6">
            <svg
              className="w-32 h-32 mx-auto text-gray-300"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-1.5 6M18 13l1.5 6M9 21h6M12 18v3"
              />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-gray-800 mb-3">
            سبد خرید خالی است
          </h1>
          <p className="text-gray-500 mb-6">
            محصولی به سبد خرید شما اضافه نشده است.
          </p>
          <Link
            href="/products"
            className="inline-flex items-center gap-2 bg-teal-600 text-white px-6 py-3 rounded-xl font-medium hover:bg-teal-700 transition"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
              />
            </svg>
            مشاهده محصولات
          </Link>
        </div>
      </div>
    );
  }

  const itemsTotal = getTotalPrice();

  return (
    <div dir="rtl" className="min-h-screen bg-gray-50 py-6 md:py-10">
      <div className="max-w-7xl mx-auto px-4">
        {/* Page Title */}
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-6">
          سبد خرید
          <span className="text-sm font-normal text-gray-500 mr-2">
            ({getTotalItems()} محصول)
          </span>
        </h1>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Cart Items */}
          <div className="flex-1 space-y-4">
            {items.map(({ product, quantity }) => (
              <div
                key={product.id}
                className="bg-white rounded-2xl shadow-sm p-4 md:p-6 transition hover:shadow-md"
              >
                <div className="flex flex-col sm:flex-row gap-4">
                  {/* Product Image */}
                  <Link href={`/products/${product.id}`} className="sm:w-32 md:w-40">
                    <div className="relative aspect-square bg-gray-100 rounded-xl overflow-hidden">
                      <Image
                        src={
                          product.photo?.md ||
                          product.photo?.original ||
                          "/Images/product-placeholder.jpg"
                        }
                        alt={product.title}
                        fill
                        className="object-cover"
                      />
                      {product.price < product.primary_price && (
                        <div className="absolute top-2 right-2 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full">
                          {Math.round(
                            ((product.primary_price - product.price) /
                              product.primary_price) *
                              100
                          )}
                          ٪
                        </div>
                      )}
                    </div>
                  </Link>
{/* Product Details */}
                  <div className="flex-1 space-y-3">
                    <div>
                      <Link href={`/products/${product.id}`}>
                        <h3 className="text-lg font-semibold text-gray-900 hover:text-teal-600 transition">
                          {product.title}
                        </h3>
                      </Link>
                      <p className="text-sm text-gray-500 mt-1">
                        {product.vendor?.title || ""}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-4">
                      {/* Price */}
                      <div>
                        {product.price < product.primary_price ? (
                          <div className="space-y-1">
                            <del className="text-sm text-gray-400">
                              {formatPrice(product.primary_price)} ریال
                            </del>
                            <p className="text-xl font-bold text-teal-600">
                              {formatPrice(product.price)} ریال
                            </p>
                          </div>
                        ) : (
                          <p className="text-xl font-bold text-gray-900">
                            {formatPrice(product.price)} ریال
                          </p>
                        )}
                      </div>

                      {/* Quantity Controls */}
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() =>
                            handleQuantityChange(product.id, quantity + 1)
                          }
                          className="w-9 h-9 flex items-center justify-center bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition font-bold text-lg"
                          aria-label="افزایش تعداد"
                        >
                          +
                        </button>
                        <span className="w-10 text-center font-semibold text-gray-900">
                          {quantity}
                        </span>
                        <button
                          onClick={() =>
                            handleQuantityChange(product.id, quantity - 1)
                          }
                          className="w-9 h-9 flex items-center justify-center bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition font-bold text-lg"
                          aria-label="کاهش تعداد"
                        >
                          −
                        </button>
                      </div>

                      {/* Line Total */}
                      <div className="text-left">
                        <p className="text-lg font-bold text-gray-900">
                          {formatPrice(product.price * quantity)} ریال
                        </p>
                      </div>

                      {/* Remove Button */}
                      <button
                        onClick={() => removeFromCart(product.id)}
                        className="text-red-500 hover:text-red-700 transition p-2"
                        aria-label="حذف از سبد خرید"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {/* Clear Cart Button */}
            <div className="flex justify-end">
              <button
                onClick={clearCart}
                className="text-red-500 hover:text-red-700 transition text-sm flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-red-50"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
                حذف همه محصولات
              </button>
            </div>
          </div>
{/* Order Summary */}
          <div className="lg:w-96">
            <div className="bg-white rounded-2xl shadow-sm p-6 lg:sticky lg:top-24 space-y-4">
              <h2 className="text-xl font-bold text-gray-900">خلاصه سفارش</h2>

              <div className="flex justify-between text-gray-600">
                <span>قیمت کالاها ({getTotalItems()} محصول):</span>
                <span>{formatPrice(itemsTotal)} ریال</span>
              </div>

              <div className="flex justify-between text-gray-600 text-sm border-t border-gray-100 pt-3">
                <span>هزینه ارسال:</span>
                <span className="text-teal-600">در مرحله بعد انتخاب می‌شود</span>
              </div>

              <p className="text-xs text-gray-500 leading-relaxed">
                اگر مجموع خرید شما بالای {formatPrice(FREE_SHIPPING_THRESHOLD_TOMAN)}{" "}
                ریال باشد، هزینه ارسال رایگان می‌شود (در مرحله بعد به‌صورت خودکار اعمال
                می‌شود).
              </p>

              <div className="flex justify-between pt-2 border-t border-gray-200">
                <span className="text-lg font-bold text-gray-900">مبلغ قابل پرداخت:</span>
                <span className="text-2xl font-bold text-teal-600">
                  {formatPrice(itemsTotal)} ریال
                </span>
              </div>

              <button
                onClick={handleCheckout}
                className="w-full flex items-center justify-center gap-2 bg-teal-600 text-white py-3 rounded-xl font-semibold hover:bg-teal-700 transition active:scale-95"
              >
                ادامه فرایند خرید
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5-5 5M6 12h12" />
                </svg>
              </button>

              <Link
                href="/products"
                className="w-full inline-block text-center text-teal-600 hover:text-teal-700 transition text-sm"
              >
                ← ادامه خرید محصولات دیگر
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}