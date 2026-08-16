import { Order, OrderItemSnapshot, OrderStatus, ShippingAddress, ShippingMethod } from "@/types/order";
import { generateId, readJsonFile, writeJsonFile } from "./jsonStore";

const ORDERS_FILE = "orders.json";

export async function getOrders(): Promise<Order[]> {
  return readJsonFile<Order[]>(ORDERS_FILE, []);
}

export async function getOrderById(id: number): Promise<Order | null> {
  const orders = await getOrders();
  return orders.find((o) => o.id === id) ?? null;
}

export interface CreateOrderData {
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
}

export async function createOrder(data: CreateOrderData): Promise<Order> {
  const orders = await getOrders();
  const now = new Date().toISOString();

  const order: Order = {
    id: generateId(orders),
    userId: data.userId,
    items: data.items,
    itemsTotalToman: data.itemsTotalToman,
    shippingMethod: data.shippingMethod,
    shippingCostToman: data.shippingCostToman,
    shippingAddress: data.shippingAddress,
    totalToman: data.totalToman,
    status: "PENDING",
    createdAt: now,
    updatedAt: now,
  };

  orders.push(order);
  await writeJsonFile(ORDERS_FILE, orders);
  return order;
}

export async function updateOrderStatus(
  id: number,
  status: OrderStatus
): Promise<Order | null> {
  const orders = await getOrders();
  const order = orders.find((o) => o.id === id);
  if (!order) {
    return null;
  }

  order.status = status;
  order.updatedAt = new Date().toISOString();
  await writeJsonFile(ORDERS_FILE, orders);
  return order;
}