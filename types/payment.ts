export type PaymentStatus = "PENDING" | "PAID" | "FAILED" | "CANCELED";

export interface Payment {
  id: number;
  orderId: number;
  userId: number;
  /** مبلغ به تومان (واحد ذخیره‌سازی قیمت‌ها در دیتابیس این پروژه) */
  amountToman: number;
  status: PaymentStatus;
  gateway: "zarinpal";
  authority: string | null;
  refId: string | null;
  createdAt: string;
  updatedAt: string;
}