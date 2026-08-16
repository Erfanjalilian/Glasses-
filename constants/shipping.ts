import type { ShippingMethod } from "@/types/order";

/** شماره تماس برای هماهنگی ارسال با پیک */
export const COURIER_PHONE = "09124714318";
/** شماره تماس پیک با ارقام فارسی برای نمایش */
export const COURIER_PHONE_FA = "۰۹۱۲۴۷۱۴۳۱۸";

export interface ShippingOption {
  id: ShippingMethod;
  title: string;
  /** هزینه ارسال به تومان (برای پیک به‌صورت تلفنی هماهنگ می‌شود) */
  costToman: number;
  description: string;
}

/**
 * گزینه‌های ارسال فروشگاه
 * - تیپاکس: ۱۲۰,۰۰۰ تومان
 * - پست: ۱۵۰ تومان
 * - پیک: فقط برای تهران و کرج — برای هماهنگی با شماره تماس بگیرید
 */
export const SHIPPING_METHODS: ShippingOption[] = [
  {
    id: "TIPAX",
    title: "ارسال با تیپاکس",
    costToman: 120000,
    description: "ارسال با تیپاکس به سراسر کشور",
  },
  {
    id: "POST",
    title: "ارسال با پست",
    costToman: 150,
    description: "ارسال با پست به سراسر کشور",
  },
  {
    id: "COURIER",
    title: "ارسال با پیک",
    costToman: 0,
    description: "فقط برای تهران و شهر کرج",
  },
];

export function getShippingCost(method: ShippingMethod): number {
  return SHIPPING_METHODS.find((m) => m.id === method)?.costToman ?? 0;
}

export function getShippingTitle(method: ShippingMethod): string {
  return SHIPPING_METHODS.find((m) => m.id === method)?.title ?? method;
}