import Link from "next/link";
import { CheckCircle2, Home, Package } from "lucide-react";
import { getCurrentUser } from "@/services/authService";
import { getOrderById } from "@/services/orderService";
import { getPaymentsByOrderId } from "@/services/paymentService";
import {
  getShippingTitle,
  COURIER_PHONE_FA,
} from "@/constants/shipping";

function formatPrice(value: number) {
  return value.toLocaleString("fa-IR");
}

export default async function PaymentSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ orderId?: string }>;
}) {
  const params = await searchParams;
  const orderId = params.orderId ? parseInt(params.orderId, 10) : null;

  const user = await getCurrentUser();
  let order = null;
  let refId: string | null = null;

  if (orderId) {
    const foundOrder = await getOrderById(orderId);
    if (foundOrder && user && foundOrder.userId === user.id) {
      order = foundOrder;
      const payments = await getPaymentsByOrderId(orderId);
      const paidPayment = payments.find((p) => p.status === "PAID");
      refId = paidPayment?.refId ?? null;
    }
  }

  return (
    <div dir="rtl" className="min-h-[70vh] bg-gray-50 flex items-center justify-center px-4 py-12">
      <div className="max-w-lg w-full bg-white rounded-2xl shadow-sm p-8 text-center">
        <div className="w-20 h-20 mx-auto mb-6 bg-green-100 rounded-full flex items-center justify-center">
          <CheckCircle2 className="w-12 h-12 text-green-600" />
        </div>

        <h1 className="text-2xl font-bold text-gray-900 mb-3">
          پرداخت با موفقیت انجام شد
        </h1>
        <p className="text-gray-500 mb-8">
          سفارش شما ثبت شد و در حال آماده‌سازی است.
        </p>

        {order ? (
          <div className="space-y-3 bg-gray-50 rounded-xl p-4 mb-8 text-right">
            <div className="flex justify-between items-center">
              <span className="text-gray-600 text-sm">شماره سفارش</span>
              <span className="font-bold text-gray-900">
                {formatPrice(order.id)}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600 text-sm">مبلغ پرداخت‌شده</span>
              <span className="font-bold text-gray-900">
                {formatPrice(order.totalToman * 10)} ریال
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600 text-sm">روش ارسال</span>
              <span className="font-bold text-gray-900">
                {getShippingTitle(order.shippingMethod)}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600 text-sm">هزینه ارسال</span>
              <span className="font-bold text-gray-900">
                {order.shippingMethod === "COURIER"
                  ? "پس‌کرایه"
                  : order.shippingCostToman > 0
                  ? `${formatPrice(order.shippingCostToman * 10)} ریال`
                  : "رایگان"}
              </span>
            </div>
            {refId && (
              <div className="flex justify-between items-center">
                <span className="text-gray-600 text-sm">کد پیگیری (Ref ID)</span>
                <span className="font-bold text-teal-600" dir="ltr">
                  {refId}
                </span>
              </div>
            )}
            {order.shippingMethod === "COURIER" && (
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-xs text-gray-700 leading-6">
                ارسال با پیک فقط برای <span className="font-semibold">تهران و شهر کرج</span> انجام
                می‌شود و هزینه آن <span className="font-semibold">پس‌کرایه</span> است (در زمان تحویل
                پرداخت می‌شود). برای هماهنگی با شماره{" "}
                <span className="font-bold text-teal-700" dir="ltr">
                  {COURIER_PHONE_FA}
                </span>{" "}
                تماس بگیرید.
              </div>
            )}
          </div>
        ) : (
          <p className="text-sm text-gray-400 mb-8">
            اطلاعاتی برای نمایش یافت نشد.
          </p>
        )}

        <div className="flex flex-col sm:flex-row gap-3">
          <Link
            href="/dashboard"
            className="flex-1 bg-teal-600 text-white py-3 rounded-xl font-medium hover:bg-teal-700 transition flex items-center justify-center gap-2"
          >
            <Package className="w-5 h-5" />
            پیگیری سفارش
          </Link>
          <Link
            href="/"
            className="flex-1 bg-gray-100 text-gray-800 py-3 rounded-xl font-medium hover:bg-gray-200 transition flex items-center justify-center gap-2"
          >
            <Home className="w-5 h-5" />
            بازگشت به فروشگاه
          </Link>
        </div>
      </div>
    </div>
  );
}