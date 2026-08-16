export type OrderStatus = "PENDING" | "PAID" | "CANCELED" | "FAILED";

/** روش ارسال سفارش: تیپاکس، پست یا پیک (فقط تهران و کرج) */
export type ShippingMethod = "TIPAX" | "POST" | "COURIER";

/** اطلاعات گیرنده و نشانی ارسال سفارش */
export interface ShippingAddress {
  /** نام و نام خانوادگی گیرنده */
  recipientName: string;
  /** شماره تماس گیرنده */
  recipientPhone: string;
  /** آدرس دقیق گیرنده */
  address: string;
  /** کد پستی (اختیاری) */
  postalCode: string | null;
  /** ایمیل (اختیاری) */
  email: string | null;
}

export interface OrderItemSnapshot {
  productId: number;
  title: string;
  /** قیمت واحد به تومان (خوانده‌شده از Database در سمت سرور) */
  unitPriceToman: number;
  quantity: number;
}

export interface Order {
  id: number;
  userId: number;
  items: OrderItemSnapshot[];
  /** مبلغ کل اقلام سفارش (بدون هزینه ارسال) به تومان */
  itemsTotalToman: number;
  /** روش ارسال انتخاب‌شده */
  shippingMethod: ShippingMethod;
  /** هزینه ارسال به تومان */
  shippingCostToman: number;
  /** اطلاعات گیرنده و نشانی ارسال */
  shippingAddress: ShippingAddress;
  /** مبلغ کل سفارش (اقلام + هزینه ارسال) به تومان */
  totalToman: number;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
}