"use client";

import { useState } from "react";
import { useCart } from "@/app/context/CartContext";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/app/context/AuthContext";
import {
  SHIPPING_METHODS,
  getShippingCost,
  COURIER_PHONE,
  COURIER_PHONE_FA,
} from "@/constants/shipping";
import type { ShippingMethod } from "@/types/order";

function formatPrice(value: number) {
  return value.toLocaleString("fa-IR");
}

export default function CartPage() {
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [shippingMethod, setShippingMethod] = useState<ShippingMethod>("TIPAX");
  const { items, removeFromCart, updateQuantity, clearCart, getTotalPrice, getTotalItems } = useCart();

  const itemsTotal = getTotalPrice();
  const shippingCost = getShippingCost(shippingMethod);
  const totalAmount = itemsTotal + shippingCost;

  const handleQuantityChange = (productId: number, newQuantity: number) => {
    if (newQuantity < 1) {
      removeFromCart(productId);
    } else {
      updateQuantity(productId, newQuantity);
    }
  };

  const handleCheckout = async () => {
    if (isProcessing) return;

    // کاربر باید وارد حساب خود شده باشد
    if (!isAuthenticated) {
      router.push("/login");
      return;
    }

    setPaymentError(null);
    setIsProcessing(true);

    try {
      const response = await fetch("/api/payment/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cart: items.map(({ product, quantity }) => ({
            productId: product.id,
            quantity,
          })),
          shippingMethod,
        }),
      });

      const data = await response.json();

      if (response.ok && data.success && data.data?.paymentUrl) {
        // سفارش در سرور ثبت شد؛ سبد خرید را پاک می‌کنیم
        clearCart();
        // انتقال به درگاه پرداخت زرین‌پال
        window.location.href = data.data.paymentUrl;
        return;
      }

      const message = data.message || "خطا در ایجاد سفارش";
      if (response.status === 401) {
        router.push("/login");
        return;
      }
      setPaymentError(message);
    } catch {
      setPaymentError("خطا در اتصال به سرور، لطفاً دوباره تلاش کنید");
    } finally {
      setIsProcessing(false);
    }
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
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            مشاهده محصولات
          </Link>
        </div>
      </div>
    );
  }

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
                        src={product.photo?.md || product.photo?.original || "/Images/product-placeholder.jpg"}
                        alt={product.title}
                        fill
                        className="object-cover"
                      />
                      {product.price < product.primary_price && (
                        <div className="absolute top-2 right-2 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full">
                          {Math.round(((product.primary_price - product.price) / product.primary_price) * 100)}٪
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
                      <p className="text-sm text-gray-500 mt-1">{product.vendor?.title || ""}</p>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-4">
                      {/* Price */}
                      <div>
                        {product.price < product.primary_price ? (
                          <div className="space-y-1">
                            <span className="text-xl font-bold text-teal-600">
                              {formatPrice(product.price)} تومان
                            </span>
                            <span className="text-sm text-gray-400 line-through mr-2">
                              {formatPrice(product.primary_price)} تومان
                            </span>
                          </div>
                        ) : (
                          <span className="text-xl font-bold text-teal-600">
                            {formatPrice(product.price)} تومان
                          </span>
                        )}
                      </div>

                      {/* Quantity Selector */}
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => handleQuantityChange(product.id, quantity - 1)}
                          className="w-8 h-8 rounded-full border border-gray-300 text-gray-600 hover:bg-gray-50 flex items-center justify-center transition"
                          aria-label="کاهش تعداد"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
                          </svg>
                        </button>
                        
                        <span className="w-10 text-center font-semibold text-gray-800">
                          {quantity}
                        </span>
                        
                        <button
                          onClick={() => handleQuantityChange(product.id, quantity + 1)}
                          className="w-8 h-8 rounded-full border border-gray-300 text-gray-600 hover:bg-gray-50 flex items-center justify-center transition"
                          aria-label="افزایش تعداد"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                          </svg>
                        </button>
                      </div>

                      {/* Subtotal & Remove */}
                      <div className="text-right sm:text-left">
                        <p className="text-sm text-gray-500">قیمت کل:</p>
                        <p className="text-lg font-bold text-gray-900">
                          {formatPrice(product.price * quantity)} تومان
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
            <div className="bg-white rounded-2xl shadow-sm p-6 sticky top-24">
              <h2 className="text-xl font-bold text-gray-900 mb-4">
                روش ارسال
              </h2>

              {/* Shipping Method Selector */}
              <div className="space-y-3 mb-6">
                {SHIPPING_METHODS.map((method) => {
                  const selected = shippingMethod === method.id;
                  return (
                    <label
                      key={method.id}
                      className={`flex items-start gap-3 border-2 rounded-xl p-3 cursor-pointer transition ${
                        selected
                          ? "border-teal-600 bg-teal-50"
                          : "border-gray-200 hover:border-gray-300"
                      }`}
                    >
                      <input
                        type="radio"
                        name="shippingMethod"
                        value={method.id}
                        checked={selected}
                        onChange={() => setShippingMethod(method.id)}
                        className="mt-1 accent-teal-600"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-gray-900 text-sm">
                            {method.title}
                          </span>
                          <span className="text-sm font-bold text-teal-600 whitespace-nowrap">
                            {method.id === "COURIER"
                              ? "تماس بگیرید"
                              : `${formatPrice(method.costToman)} تومان`}
                          </span>
                        </div>
                        <p className="text-xs text-gray-500 mt-1">
                          {method.description}
                        </p>
                        {method.id === "COURIER" && (
                          <p className="text-xs text-gray-600 mt-2 bg-amber-50 border border-amber-200 rounded-lg p-2">
                            فقط برای <span className="font-semibold">تهران و شهر کرج</span> — برای
                            هماهنگی با شماره{" "}
                            <a
                              href={`tel:${COURIER_PHONE}`}
                              dir="ltr"
                              className="font-bold text-teal-700 hover:underline"
                            >
                              {COURIER_PHONE_FA}
                            </a>{" "}
                            تماس بگیرید
                          </p>
                        )}
                      </div>
                    </label>
                  );
                })}
              </div>

              <h2 className="text-xl font-bold text-gray-900 mb-4">
                خلاصه سفارش
              </h2>

              <div className="space-y-3 border-b border-gray-200 pb-4">
                <div className="flex justify-between text-gray-600">
                  <span>قیمت کل ({getTotalItems()} محصول):</span>
                  <span>{formatPrice(itemsTotal)} تومان</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>هزینه ارسال:</span>
                  <span className={shippingMethod === "COURIER" ? "text-gray-600" : "text-teal-600"}>
                    {shippingMethod === "COURIER"
                      ? "پس از هماهنگی تلفنی"
                      : `${formatPrice(shippingCost)} تومان`}
                  </span>
                </div>
              </div>

              <div className="flex justify-between mt-4 pt-2">
                <span className="text-lg font-bold text-gray-900">مبلغ قابل پرداخت:</span>
                <span className="text-2xl font-bold text-teal-600">
                  {formatPrice(totalAmount)} تومان
                </span>
              </div>
              
              {paymentError && (
                <p className="mt-4 text-sm text-red-500 bg-red-50 rounded-lg p-3">
                  {paymentError}
                </p>
              )}

              <button
                onClick={handleCheckout}
                disabled={isProcessing}
                className="w-full mt-6 bg-teal-600 text-white py-3 rounded-xl font-semibold hover:bg-teal-700 transition active:scale-95 disabled:opacity-60 disabled:active:scale-100 flex items-center justify-center gap-2"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    در حال اتصال به درگاه پرداخت...
                  </>
                ) : (
                  "ادامه فرآیند خرید"
                )}
              </button>
              
              <Link
                href="/products"
                className="w-full mt-3 inline-block text-center text-teal-600 hover:text-teal-700 transition text-sm"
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