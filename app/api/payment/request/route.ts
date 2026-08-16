import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/services/authService";
import { getOrderById, createOrder } from "@/services/orderService";
import {
  createPayment,
  getPaymentsByOrderId,
  setPaymentAuthority,
  updatePaymentStatus,
} from "@/services/paymentService";
import { readProducts } from "@/app/api/products/products-data";
import { getShippingCost } from "@/constants/shipping";
import type { ShippingMethod } from "@/types/order";
import {
  buildStartPayUrl,
  extractZarinpalError,
  getCallbackUrl,
  requestPayment,
  tomanToRial,
  ZARINPAL_CODE_SUCCESS,
} from "@/services/zarinpal";

export const dynamic = "force-dynamic";

function parsePositiveId(value: unknown): number | null {
  if (typeof value === "number" && Number.isInteger(value) && value > 0) {
    return value;
  }
  if (typeof value === "string" && /^\d+$/.test(value)) {
    return parseInt(value, 10);
  }
  return null;
}

/** اعتبارسنجی روش ارسال ارسالی از سمت کلاینت */
function parseShippingMethod(value: unknown): ShippingMethod | null {
  if (typeof value !== "string") {
    return null;
  }
  const valid: ShippingMethod[] = ["TIPAX", "POST", "COURIER"];
  return (valid as string[]).includes(value) ? (value as ShippingMethod) : null;
}

interface ParsedShippingAddress {
  recipientName: string;
  recipientPhone: string;
  address: string;
  postalCode: string | null;
  email: string | null;
}

function parseOptionalString(value: unknown): string | null {
  if (typeof value !== "string") {
    return null;
  }
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

/** اعتبارسنجی اطلاعات گیرنده و آدرس ارسال (کد پستی و ایمیل اختیاری هستند) */
function parseShippingAddress(
  value: unknown
):
  | { ok: true; data: ParsedShippingAddress }
  | { ok: false; message: string } {
  if (!value || typeof value !== "object") {
    return { ok: false, message: "اطلاعات گیرنده و آدرس ارسال را وارد کنید" };
  }
  const raw = value as Record<string, unknown>;

  const recipientName = parseOptionalString(raw.recipientName);
  if (!recipientName) {
    return { ok: false, message: "نام و نام خانوادگی گیرنده را وارد کنید" };
  }

  const recipientPhone = parseOptionalString(raw.recipientPhone);
  if (!recipientPhone) {
    return { ok: false, message: "شماره تماس گیرنده را وارد کنید" };
  }
  if (!/^09\d{9}$/.test(recipientPhone)) {
    return {
      ok: false,
      message: "شماره تماس گیرنده معتبر نیست (مثال: 09123456789)",
    };
  }

  const address = parseOptionalString(raw.address);
  if (!address) {
    return { ok: false, message: "آدرس دقیق گیرنده را وارد کنید" };
  }

  const postalCode = parseOptionalString(raw.postalCode);
  const email = parseOptionalString(raw.email);
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, message: "ایمیل واردشده معتبر نیست" };
  }

  return {
    ok: true,
    data: { recipientName, recipientPhone, address, postalCode, email },
  };
}

interface CartLineInput {
  productId: number;
  quantity: number;
}

/**
 * POST /api/payment/request
 *
 * Body:
 *  - { "orderId": number }                    → تلاش مجدد برای پرداخت یک سفارش موجود
 *  - { "cart": [{ productId, quantity }] }    → ساخت سفارش از سبد خرید و شروع پرداخت
 *
 * مبلغ هرگز از کلاینت پذیرفته نمی‌شود و همیشه از Database خوانده می‌شود.
 */
export async function POST(request: NextRequest) {
  try {
    // ۱) احراز هویت
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { success: false, message: "برای پرداخت ابتدا وارد حساب خود شوید" },
        { status: 401 }
      );
    }

    // ۲) پارس بدنه
    let body: Record<string, unknown>;
    try {
      body = (await request.json()) as Record<string, unknown>;
    } catch {
      return NextResponse.json(
        { success: false, message: "بدنه درخواست نامعتبر است" },
        { status: 400 }
      );
    }

    // ۳) پیدا کردن / ساخت سفارش برای کاربر جاری
    const orderId = parsePositiveId(body.orderId);
    const cartInput = Array.isArray(body.cart)
      ? (body.cart as unknown[])
      : null;

    if (orderId === null && !cartInput) {
      return NextResponse.json(
        { success: false, message: "شناسه سفارش یا سبد خرید ارسال نشده است" },
        { status: 400 }
      );
    }

    let order;
    if (orderId !== null) {
      order = await getOrderById(orderId);
      if (!order) {
        return NextResponse.json(
          { success: false, message: "سفارش یافت نشد" },
          { status: 404 }
        );
      }
      if (order.userId !== user.id) {
        return NextResponse.json(
          { success: false, message: "دسترسی به این سفارش ندارید" },
          { status: 403 }
        );
      }
      if (order.status === "PAID") {
        return NextResponse.json(
          { success: false, message: "این سفارش قبلاً پرداخت شده است" },
          { status: 400 }
        );
      }
    } else {
      // ساخت سفارش جدید از سبد خرید — قیمت از Database خوانده می‌شود
      const cart = cartInput as unknown[];
      if (!cart || cart.length === 0) {
        return NextResponse.json(
          { success: false, message: "سبد خرید خالی است" },
          { status: 400 }
        );
      }

      const products = await readProducts();

      // اعتبارسنجی روش ارسال — هزینه ارسال هرگز از کلاینت پذیرفته نمی‌شود
      const shippingMethod = parseShippingMethod(body.shippingMethod);
      if (shippingMethod === null) {
        return NextResponse.json(
          { success: false, message: "روش ارسال نامعتبر است" },
          { status: 400 }
        );
      }

      // اعتبارسنجی اطلاعات گیرنده و آدرس ارسال
      const shippingAddress = parseShippingAddress(body.shippingAddress);
      if (!shippingAddress.ok) {
        return NextResponse.json(
          { success: false, message: shippingAddress.message },
          { status: 400 }
        );
      }

      const lines: CartLineInput[] = [];
      for (const item of cart) {
        const candidate = item as { productId?: unknown; quantity?: unknown };
        const productId = parsePositiveId(candidate?.productId);
        const quantity = parsePositiveId(candidate?.quantity);
        if (productId === null || quantity === null) {
          return NextResponse.json(
            { success: false, message: "اطلاعات سبد خرید نامعتبر است" },
            { status: 400 }
          );
        }
        lines.push({ productId, quantity });
      }

      const orderedItems = [];
      let itemsTotalToman = 0;

      for (const line of lines) {
        const product =
          products.find((p) => p.id === line.productId) ?? null;
        if (!product || product.is_available === false) {
          return NextResponse.json(
            { success: false, message: "یکی از محصولات سبد خرید موجود نیست" },
            { status: 400 }
          );
        }

        const unitPriceToman = product.price;
        itemsTotalToman += unitPriceToman * line.quantity;

        orderedItems.push({
          productId: product.id,
          title: product.title,
          unitPriceToman,
          quantity: line.quantity,
        });
      }

      const shippingCostToman = getShippingCost(shippingMethod, itemsTotalToman);
      const totalToman = itemsTotalToman + shippingCostToman;

      order = await createOrder({
        userId: user.id,
        items: orderedItems,
        itemsTotalToman,
        shippingMethod,
        shippingCostToman,
        shippingAddress: shippingAddress.data,
        totalToman,
      });
    }

    // ۴) جلوگیری از پرداخت تکراری برای یک سفارش
    const payments = await getPaymentsByOrderId(order.id);
    const paidPayment = payments.find((p) => p.status === "PAID");
    if (paidPayment) {
      return NextResponse.json(
        { success: false, message: "این سفارش قبلاً پرداخت شده است" },
        { status: 400 }
      );
    }

    // اگر یک پرداخت PENDING معتبر (با authority) وجود دارد، دوباره استفاده کن
    const pendingPayment = payments.find(
      (p) => p.status === "PENDING" && p.authority !== null
    );
    if (pendingPayment) {
      return NextResponse.json({
        success: true,
        data: {
          paymentUrl: buildStartPayUrl(pendingPayment.authority as string),
          orderId: order.id,
          paymentId: pendingPayment.id,
        },
      });
    }

    // پرداخت‌های PENDING قدیمی بدون authority را ببند تا هرگز گیر نیفتند
    for (const stale of payments) {
      if (stale.status === "PENDING" && stale.authority === null) {
        await updatePaymentStatus(stale.id, "FAILED");
      }
    }

    // ۵) ثبت Payment جدید (وضعیت PENDING)
    const payment = await createPayment({
      orderId: order.id,
      userId: user.id,
      amountToman: order.totalToman,
    });
// ۶) درخواست به زرین‌پال (مبلغ به ریال)
    let response: Awaited<ReturnType<typeof requestPayment>>;
    try {
      response = await requestPayment({
        amountRial: tomanToRial(order.totalToman),
        description: `پرداخت سفارش شماره ${order.id}`,
        callbackUrl: getCallbackUrl(),
        mobile: user.phone,
        orderId: order.id,
      });
    } catch (error) {
      // خطا در ارتباط با زرین‌پال — پرداخت FAILED؛ سفارش Paid نمی‌شود
      console.error("Zarinpal request network error:", error);
      await updatePaymentStatus(payment.id, "FAILED");
      return NextResponse.json(
        {
          success: false,
          message:
            "خطا در اتصال به درگاه پرداخت، لطفاً دوباره تلاش کنید",
        },
        { status: 502 }
      );
    }

    if (
      response?.data?.code === ZARINPAL_CODE_SUCCESS &&
      typeof response.data.authority === "string" &&
      response.data.authority.length > 0
    ) {
      const authority = response.data.authority;
      await setPaymentAuthority(payment.id, authority);

      return NextResponse.json({
        success: true,
        data: {
          paymentUrl: buildStartPayUrl(authority),
          orderId: order.id,
          paymentId: payment.id,
        },
      });
    }

    // درخواست رد شد از سمت زرین‌پال
    await updatePaymentStatus(payment.id, "FAILED");
    console.error("Zarinpal request rejected:", extractZarinpalError(response));

    return NextResponse.json(
      {
        success: false,
        message:
          "درگاه پرداخت درخواست را رد کرد، لطفاً دوباره تلاش کنید",
      },
      { status: 502 }
    );
  } catch (error) {
    console.error("Payment request error:", error);
    return NextResponse.json(
      {
        success: false,
        message: "خطا در پردازش پرداخت، لطفاً دوباره تلاش کنید",
      },
      { status: 500 }
    );
  }
}