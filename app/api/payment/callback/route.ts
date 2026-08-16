import { NextRequest, NextResponse } from "next/server";
import { getOrderById, updateOrderStatus } from "@/services/orderService";
import {
  getPaymentByAuthority,
  markPaymentPaid,
  updatePaymentStatus,
} from "@/services/paymentService";
import {
  extractZarinpalError,
  tomanToRial,
  verifyPayment,
  ZARINPAL_CODE_ALREADY_VERIFIED,
  ZARINPAL_CODE_SUCCESS,
} from "@/services/zarinpal";

export const dynamic = "force-dynamic";

function redirectTo(
  request: NextRequest,
  path: string
): NextResponse {
  const { origin } = new URL(request.url);
  return NextResponse.redirect(`${origin}${path}`);
}

/**
 * GET /api/payment/callback
 *
 * زرین‌پال کاربر را با پارامترهای Authority و Status به این آدرس برمی‌گرداند.
 * این Route همیشه در سمت سرور Verify را انجام می‌دهد.
 */
export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const authority = searchParams.get("Authority");
  const status = searchParams.get("Status");

  const failedUrl = (reason: string) =>
    `/payment/failed${reason ? `?reason=${encodeURIComponent(reason)}` : ""}`;

  try {
    if (!authority) {
      return redirectTo(request, "/payment/failed?reason=no_authority");
    }

    const payment = await getPaymentByAuthority(authority);
    if (!payment) {
      console.error("Callback for unknown authority:", authority);
      return redirectTo(request, "/payment/failed?reason=not_found");
    }

    const order = await getOrderById(payment.orderId);

    // ۱) Idempotency: اگر قبلاً پرداخت موفق تأیید شده، نتیجه قبلی را برگردان
    if (payment.status === "PAID") {
      return redirectTo(
        request,
        order ? `/payment/success?orderId=${order.id}` : "/payment"
      );
    }

    // ۲) اگر وضعیت از سمت زرین‌پال OK نیست یعنی لغو شده یا ناموفق بوده
    if (status !== "OK") {
      await updatePaymentStatus(payment.id, "CANCELED");
      return redirectTo(
        request,
        `${failedUrl("canceled")}${order ? `&orderId=${order.id}` : ""}`
      );
    }

    if (!order) {
      await updatePaymentStatus(payment.id, "FAILED");
      return redirectTo(request, "/payment/failed?reason=order_missing");
    }

    // اگر سفارش قبلاً PAID شده باشد (نتیجه قبلی Verify) — فقط همین وضعیت را تأیید کن
    if (order.status === "PAID") {
      if (!payment.refId) {
        await markPaymentPaid(
          payment.id,
          "already_verified"
        );
      } else {
        await updatePaymentStatus(payment.id, "PAID");
      }
      return redirectTo(request, `/payment/success?orderId=${order.id}`);
    }

    // ۳) اعتبارسنجی تراکنش در سمت سرور (مبلغ از Database)
    let response;
    try {
      response = await verifyPayment({
        amountRial: tomanToRial(payment.amountToman),
        authority,
      });
    } catch (error) {
      // خطای شبکه / Timeout — وضعیتی ذخیره می‌شود که Retry ممکن باشد
      // و سفارش به اشتباه Paid نمی‌شود.
      console.error("Zarinpal verify network error:", error);
      await updatePaymentStatus(payment.id, "FAILED");
      return redirectTo(
        request,
        `${failedUrl("verify_error")}&orderId=${order.id}`
      );
    }

    const code = response?.data?.code;

    if (
      code === ZARINPAL_CODE_SUCCESS ||
      code === ZARINPAL_CODE_ALREADY_VERIFIED
    ) {
      const refId =
        typeof response?.data?.ref_id === "number"
          ? String(response.data.ref_id)
          : "unknown";

      await markPaymentPaid(payment.id, refId);
      await updateOrderStatus(order.id, "PAID");

      return redirectTo(request, `/payment/success?orderId=${order.id}`);
    }

    // Verify ناموفق
    await updatePaymentStatus(payment.id, "FAILED");
    console.error("Zarinpal verify rejected:", extractZarinpalError(response));
    return redirectTo(
      request,
      `${failedUrl("verify_rejected")}&orderId=${order.id}`
    );
  } catch (error) {
    console.error("Payment callback error:", error);
    return redirectTo(request, "/payment/failed?reason=server_error");
  }
}