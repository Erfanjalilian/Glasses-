import { Payment, PaymentStatus } from "@/types/payment";
import { generateId, readJsonFile, writeJsonFile } from "./jsonStore";

const PAYMENTS_FILE = "payments.json";

export async function getPayments(): Promise<Payment[]> {
  return readJsonFile<Payment[]>(PAYMENTS_FILE, []);
}

export async function getPaymentById(id: number): Promise<Payment | null> {
  const payments = await getPayments();
  return payments.find((p) => p.id === id) ?? null;
}

export async function getPaymentByAuthority(
  authority: string
): Promise<Payment | null> {
  const payments = await getPayments();
  return payments.find((p) => p.authority === authority) ?? null;
}

export async function getPaymentsByOrderId(orderId: number): Promise<Payment[]> {
  const payments = await getPayments();
  return payments.filter((p) => p.orderId === orderId);
}

export interface CreatePaymentData {
  orderId: number;
  userId: number;
  amountToman: number;
}

export async function createPayment(data: CreatePaymentData): Promise<Payment> {
  const payments = await getPayments();
  const now = new Date().toISOString();

  const payment: Payment = {
    id: generateId(payments),
    orderId: data.orderId,
    userId: data.userId,
    amountToman: data.amountToman,
    status: "PENDING",
    gateway: "zarinpal",
    authority: null,
    refId: null,
    createdAt: now,
    updatedAt: now,
  };

  payments.push(payment);
  await writeJsonFile(PAYMENTS_FILE, payments);
  return payment;
}

export async function updatePaymentStatus(
  id: number,
  status: PaymentStatus
): Promise<Payment | null> {
  const payments = await getPayments();
  const payment = payments.find((p) => p.id === id);
  if (!payment) {
    return null;
  }

  payment.status = status;
  payment.updatedAt = new Date().toISOString();
  await writeJsonFile(PAYMENTS_FILE, payments);
  return payment;
}

export async function setPaymentAuthority(
  id: number,
  authority: string
): Promise<Payment | null> {
  const payments = await getPayments();
  const payment = payments.find((p) => p.id === id);
  if (!payment) {
    return null;
  }

  payment.authority = authority;
  payment.updatedAt = new Date().toISOString();
  await writeJsonFile(PAYMENTS_FILE, payments);
  return payment;
}

export async function markPaymentPaid(
  id: number,
  refId: string
): Promise<Payment | null> {
  const payments = await getPayments();
  const payment = payments.find((p) => p.id === id);
  if (!payment) {
    return null;
  }

  payment.status = "PAID";
  payment.refId = refId;
  payment.updatedAt = new Date().toISOString();
  await writeJsonFile(PAYMENTS_FILE, payments);
  return payment;
}