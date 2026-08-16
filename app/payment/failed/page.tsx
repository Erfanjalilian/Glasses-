import Link from "next/link";
import { XCircle, ShoppingBag } from "lucide-react";
import RetryPaymentButton from "./RetryPaymentButton";
import { getCurrentUser } from "@/services/authService";
import { getOrderById } from "@/services/orderService";

function getReasonText(reason: string | undefined): string {
  switch (reason) {
    case "canceled":
      return "پرداخت توسط شما لغو شد.";
    case "verify_rejected":
    case "verify_error":
    case "verify_timeout":
      return "خطایی در تأیید پرداخت رخ داد؛ اگر مبلغ کسر شده، به‌زودی به حساب شما بازگردانده می‌شود. می‌توانید دوباره تلاش کنید.";
    case "not_found":
      return "اطلاعات پرداخت یافت نشد.";
    default:
      return "پرداخت ناموفق بود.";
  }
}

function formatPrice(value: number) {
  return value.toLocaleString("fa-IR");
}

export default async function PaymentFailedPage({
  searchParams,
}: {
  searchParams: Promise<{ orderId?: string; reason?: string }>;
}) {
  const params = await searchParams;
  const orderId = params.orderId ? parseInt(params.orderId, 10) : null;

  const user = await getCurrentUser();
  let order = null;
  if (orderId && user) {
    const foundOrder = await getOrderById(orderId);
    if (foundOrder && foundOrder.userId === user.id) {
      order = foundOrder;
    }
  }

  const reasonText = getReasonText(params.reason);

  return (
    <div dir="rtl" className="min-h-[70vh] bg-gray-50 flex items-center justify-center px-4 py-12">
      <div className="max-w-lg w-full bg-white rounded-2xl shadow-sm p-8 text-center">
        <div className="w-20 h-20 mx-auto mb-6 bg-red-100 rounded-full flex items-center justify-center">
          <XCircle className="w-12 h-12 text-red-500" />
        </div>

        <h1 className="text-2xl font-bold text-gray-900 mb-3">
          پرداخت ناموفق بود
        </h1>
        <p className="text-gray-500 mb-6">{reasonText}</p>

        {order && (
          <div className="bg-gray-50 rounded-xl p-4 mb-6 text-center">
            <span className="text-gray-600 text-sm ml-2">شماره سفارش:</span>
            <span className="font-bold text-gray-900">{formatPrice(order.id)}</span>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-3">
          {order && (
            <RetryPaymentButton
              orderId={order.id}
              className="flex-1"
            />
          )}
          <Link
            href="/products"
            className="flex-1 bg-gray-100 text-gray-800 py-3 rounded-xl font-medium hover:bg-gray-200 transition flex items-center justify-center gap-2"
          >
            <ShoppingBag className="w-5 h-5" />
            ادامه خرید
          </Link>
        </div>
      </div>
    </div>
  );
}