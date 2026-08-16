"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Loader2, ArrowRight } from "lucide-react";
import { useCart } from "@/app/context/CartContext";
import { useAuth } from "@/app/context/AuthContext";
import {
  SHIPPING_METHODS,
  getShippingCost,
  COURIER_PHONE,
  COURIER_PHONE_FA,
  FREE_SHIPPING_THRESHOLD_TOMAN,
} from "@/constants/shipping";
import type { ShippingMethod } from "@/types/order";

function formatPrice(value: number) {
  // Toman → Rial (ذخیره‌سازی به تومان، نمایش به ریال)
  return Math.round(value * 10).toLocaleString("fa-IR");
}

export default function CheckoutPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuth();
  const { items, getTotalPrice, getTotalItems } = useCart();

  // اطلاعات گیرنده و آدرس
  const [recipientName, setRecipientName] = useState("");
  const [recipientPhone, setRecipientPhone] = useState("");
  const [address, setAddress] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [email, setEmail] = useState("");

  const [shippingMethod, setShippingMethod] = useState<ShippingMethod>("TIPAX");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // کاربر باید وارد حساب خود شده باشد
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push("/login");
    }
  }, [isLoading, isAuthenticated, router]);

  const itemsTotal = getTotalPrice();
  const isFreeShipping = itemsTotal > FREE_SHIPPING_THRESHOLD_TOMAN;
  const shippingCost = getShippingCost(shippingMethod, itemsTotal);
  const totalAmount = itemsTotal + shippingCost;

  if (isLoading) {
    return (
      <div dir="rtl" className="min-h-[70vh] bg-gray-50 flex items-center justify-center">
        <div className="flex items-center gap-3 text-gray-500">
          <Loader2 className="w-6 h-6 animate-spin" />
          در حال بارگذاری...
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  if (items.length === 0) {
    return (
      <div dir="rtl" className="min-h-[70vh] bg-gray-50 flex items-center justify-center px-4">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-800 mb-3">سبد خرید شما خالی است</h1>
          <p className="text-gray-500 mb-6">
            برای ادامه فرآیند خرید ابتدا محصولی به سبد خرید اضافه کنید.
          </p>
          <Link
            href="/products"
            className="inline-flex items-center gap-2 bg-teal-600 text-white px-6 py-3 rounded-xl font-medium hover:bg-teal-700 transition"
          >
            مشاهده محصولات
          </Link>
        </div>
      </div>
    );
  }

  const validateForm = (): string | null => {
    if (!recipientName.trim()) {
      return "نام و نام خانوادگی گیرنده را وارد کنید";
    }
    if (!recipientPhone.trim()) {
      return "شماره تماس گیرنده را وارد کنید";
    }
    if (!/^09\d{9}$/.test(recipientPhone.trim())) {
      return "شماره تماس گیرنده معتبر نیست (مثال: 09123456789)";
    }
    if (!address.trim()) {
      return "آدرس دقیق را وارد کنید";
    }
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return "ایمیل واردشده معتبر نیست";
    }
    return null;
  };

  const handlePay = async () => {
    if (isSubmitting) return;

    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setError(null);
    setIsSubmitting(true);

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
          shippingAddress: {
            recipientName: recipientName.trim(),
            recipientPhone: recipientPhone.trim(),
            address: address.trim(),
            postalCode: postalCode.trim() || null,
            email: email.trim() || null,
          },
        }),
      });

      const data = await response.json();

      if (response.ok && data.success && data.data?.paymentUrl) {
        // انتقال به درگاه پرداخت
        window.location.href = data.data.paymentUrl;
        return;
      }

      const message = data.message || "خطا در ایجاد سفارش";
      if (response.status === 401) {
        router.push("/login");
        return;
      }
      setError(message);
    } catch {
      setError("خطا در اتصال به سرور، لطفاً دوباره تلاش کنید");
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass =
    "w-full mt-1 px-4 py-2.5 bg-white border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition";
  const labelClass = "block text-sm font-medium text-gray-700";

  return (
    <div dir="rtl" className="min-h-screen bg-gray-50 py-6 md:py-10">
      <div className="max-w-7xl mx-auto px-4">
        {/* Page Title */}
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-6">
          تکمیل اطلاعات ارسال
          <span className="text-sm font-normal text-gray-500 mr-2">
            ({getTotalItems()} محصول)
          </span>
        </h1>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Right: Shipping info form */}
          <div className="flex-1 space-y-6">
            {/* Recipient form */}
            <div className="bg-white rounded-2xl shadow-sm p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">اطلاعات گیرنده</h2>

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className={labelClass}>
                    نام و نام خانوادگی گیرنده <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={recipientName}
                    onChange={(e) => setRecipientName(e.target.value)}
                    placeholder="مثال: علی محمدی"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>
                    شماره تماس گیرنده <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="tel"
                    dir="ltr"
                    value={recipientPhone}
                    onChange={(e) => setRecipientPhone(e.target.value)}
                    placeholder="09123456789"
                    className={`${inputClass} text-right`}
                  />
                </div>
                <div>
                  <label className={labelClass}>
                    کد پستی <span className="text-gray-400">(اختیاری)</span>
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    placeholder="کد پستی ۱۰ رقمی"
                    className={`${inputClass} text-right`}
                  />
                </div>
              </div>

              <div className="mt-4">
                <label className={labelClass}>
                  آدرس دقیق <span className="text-red-500">*</span>
                </label>
                <textarea
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  rows={3}
                  placeholder="استان، شهر، خیابان، کوچه، پلاک، واحد"
                  className={`${inputClass} resize-none`}
                />
              </div>

              <div className="mt-4">
                <label className={labelClass}>
                  ایمیل <span className="text-gray-400">(اختیاری)</span>
                </label>
                <input
                  type="email"
                  dir="ltr"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="example@email.com"
                  className={`${inputClass} text-right`}
                />
              </div>
            </div>

            {/* Shipping method */}
            <div className="bg-white rounded-2xl shadow-sm p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">روش ارسال</h2>
              <div className="space-y-3">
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
                              ? "پس‌کرایه"
                              : `${formatPrice(method.costToman)} ریال`}
                          </span>
                        </div>
                        <p className="text-xs text-gray-500 mt-1">
                          {method.description}
                        </p>
                        {method.id === "COURIER" && (
                          <p className="text-xs text-gray-600 mt-2 bg-amber-50 border border-amber-200 rounded-lg p-2">
                            فقط برای <span className="font-semibold">تهران و شهر کرج</span> — هزینه
                            ارسال <span className="font-semibold">پس‌کرایه</span> است و در زمان تحویل
                            پرداخت می‌شود. برای هماهنگی با شماره{" "}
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

              {/* Free shipping checkbox (auto-managed by the site) */}
              <div className="mt-4 bg-gray-50 rounded-xl p-4">
                <label className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={isFreeShipping}
                    disabled
                    className="w-5 h-5 accent-teal-600 disabled:opacity-70"
                  />
                  <span className="text-sm font-semibold text-gray-800">
                    هزینه ارسال رایگان
                  </span>
                </label>
                {isFreeShipping ? (
                  <p className="text-xs text-green-600 font-semibold mt-2">
                    🎉 مبلغ خرید شما بالای {formatPrice(FREE_SHIPPING_THRESHOLD_TOMAN)} ریال است؛
                    هزینه ارسال رایگان شد!
                  </p>
                ) : (
                  <p className="text-xs text-gray-500 mt-2">
                    اگر مجموع خرید شما بالای {formatPrice(FREE_SHIPPING_THRESHOLD_TOMAN)} ریال
                    باشد، هزینه ارسال شما رایگان می‌شود. (این گزینه به‌صورت خودکار فعال می‌شود)
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Left: order summary */}
          <div className="lg:w-96">
            <div className="bg-white rounded-2xl shadow-sm p-6 lg:sticky lg:top-24">
              <h2 className="text-xl font-bold text-gray-900 mb-4">خلاصه سفارش</h2>

              {/* Items */}
              <div className="space-y-3 mb-4 max-h-60 overflow-y-auto">
                {items.map(({ product, quantity }) => (
                  <div key={product.id} className="flex items-center gap-3">
                    <div className="relative w-14 h-14 bg-gray-100 rounded-lg overflow-hidden shrink-0">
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
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-800 truncate">
                        {product.title}
                      </p>
                      <p className="text-xs text-gray-500">
                        {quantity} عدد × {formatPrice(product.price)} ریال
                      </p>
                    </div>
                    <div className="text-sm font-bold text-gray-900">
                      {formatPrice(product.price * quantity)} ریال
                    </div>
                  </div>
                ))}
              </div>

              {/* Totals */}
              <div className="space-y-3 border-t border-gray-200 pt-4">
                <div className="flex justify-between text-gray-600">
                  <span>قیمت کل ({getTotalItems()} محصول):</span>
                  <span>{formatPrice(itemsTotal)} ریال</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>هزینه ارسال:</span>
                  {shippingMethod === "COURIER" ? (
                    <span className="text-gray-600">پس‌کرایه</span>
                  ) : (
                    <span className={isFreeShipping ? "text-green-600" : "text-teal-600"}>
                      {isFreeShipping ? "رایگان" : `${formatPrice(shippingCost)} ریال`}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex justify-between mt-4 pt-2 border-t border-gray-200">
                <span className="text-lg font-bold text-gray-900">مبلغ قابل پرداخت:</span>
                <span className="text-2xl font-bold text-teal-600">
                  {formatPrice(totalAmount)} ریال
                </span>
              </div>

              {error && (
                <p className="mt-4 text-sm text-red-600 bg-red-50 rounded-lg p-3">{error}</p>
              )}

              <button
                onClick={handlePay}
                disabled={isSubmitting}
                className="w-full mt-6 bg-teal-600 text-white py-3 rounded-xl font-semibold hover:bg-teal-700 transition active:scale-95 disabled:opacity-60 disabled:active:scale-100 flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    در حال اتصال به درگاه پرداخت...
                  </>
                ) : (
                  <>
                    پرداخت
                    <ArrowRight className="w-5 h-5" />
                  </>
                )}
              </button>

              <Link
                href="/cart"
                className="w-full mt-3 inline-block text-center text-teal-600 hover:text-teal-700 transition text-sm"
              >
                ← بازگشت به سبد خرید
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}