import type { ShippingMethod } from "@/types/order";

/** شماره تماس برای هماهنگی ارسال با پیک */
export const COURIER_PHONE = "09124714318";
/** شماره تماس پیک با ارقام فارسی برای نمایش */
export const COURIER_PHONE_FA = "۰۹۱۲۴۷۱۴۳۱۸";

/** خرید بالای این مبلغ (تومان) → هزینه ارسال رایگان */
export const FREE_SHIPPING_THRESHOLD_TOMAN = 2_000_000;

export interface ShippingOption {
  id: ShippingMethod;
  title: string;
  /** هزینه پایه ارسال به تومان (در صورت ارسال رایگان یا پس‌کرایه صفر می‌شود) */
  costToman: number;
  description: string;
  /** پس‌کرایه: هزینه در محل پرداخت می‌شود و به‌صورت آنلاین دریافت نمی‌شود */
  payOnDelivery?: boolean;
}

/**
 * گزینه‌های ارسال فروشگاه
 * - تیپاکس: ۱۵۰ تومان
 * - پست: ۱۲۰,۰۰۰ تومان
 * - پیک: پس‌کرایه — فقط برای تهران و کرج، برای هماهنگی با شماره تماس بگیرید
 *
 * هزینه ارسال برای خریدهای بالای ۲,۰۰۰,۰۰۰ تومان رایگان است.
 */
export const SHIPPING_METHODS: ShippingOption[] = [
  {
    id: "TIPAX",
    title: "ارسال با تیپاکس",
    costToman: 150,
    description: "ارسال با تیپاکس به سراسر کشور",
  },
  {
    id: "POST",
    title: "ارسال با پست",
    costToman: 120000,
    description: "ارسال با پست به سراسر کشور",
  },
  {
    id: "COURIER",
    title: "ارسال با پیک",
    costToman: 0,
    description: "فقط برای تهران و شهر کرج — هزینه پس‌کرایه است",
    payOnDelivery: true,
  },
];

export function getShippingCost(
  method: ShippingMethod,
  itemsTotalToman: number
): number {
  const option = SHIPPING_METHODS.find((m) => m.id === method);
  if (!option) {
    return 0;
  }
  // پیک پس‌کرایه است؛ هزینه به‌صورت آنلاین دریافت نمی‌شود
  if (option.payOnDelivery) {
    return 0;
  }
  // ارسال رایگان برای خریدهای بالای آستانه رایگان بودن
  if (itemsTotalToman > FREE_SHIPPING_THRESHOLD_TOMAN) {
    return 0;
  }
  return option.costToman;
}

export function getShippingTitle(method: ShippingMethod): string {
  return SHIPPING_METHODS.find((m) => m.id === method)?.title ?? method;
}