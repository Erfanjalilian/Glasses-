export type OrderStatus = "PENDING" | "PAID" | "CANCELED" | "FAILED";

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
  /** مبلغ کل سفارش به تومان */
  totalToman: number;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
}