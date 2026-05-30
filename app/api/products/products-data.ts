import fs from "fs/promises";
import path from "path";

export type Category = "men" | "women" | "kids";

export interface Product {
  id: string;
  title: string;
  category: Category;
  brand: string;
  price: number;
  discountPercent: number;
  finalPrice: number;
  imageUrl: string;
}

const DATA_PATH = path.join(process.cwd(), "data", "products.json");
const VALID_CATEGORIES = ["men", "women", "kids"] as const;

export async function readProducts(): Promise<Product[]> {
  try {
    const raw = await fs.readFile(DATA_PATH, "utf8");
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      throw new Error("Invalid products file format");
    }
    return parsed;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      await writeProducts([]);
      return [];
    }
    throw error;
  }
}

export async function writeProducts(products: Product[]): Promise<void> {
  const payload = JSON.stringify(products, null, 2);
  await fs.writeFile(DATA_PATH, payload, "utf8");
}

export function computeFinalPrice(price: number, discountPercent: number): number {
  const discounted = price * (100 - discountPercent) / 100;
  return Math.round(discounted);
}

export interface ProductPayload {
  title?: unknown;
  category?: unknown;
  brand?: unknown;
  price?: unknown;
  discountPercent?: unknown;
  imageUrl?: unknown;
}

export function validateProductPayload(
  payload: ProductPayload,
  allowPartial = false
): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  const isString = (value: unknown): value is string => typeof value === "string" && value.trim().length > 0;
  const isNumber = (value: unknown): value is number => typeof value === "number" && Number.isFinite(value);

  if (!allowPartial || payload.title !== undefined) {
    if (!isString(payload.title)) {
      errors.push("title is required and must be a non-empty string");
    }
  }

  if (!allowPartial || payload.category !== undefined) {
    if (!isString(payload.category) || !VALID_CATEGORIES.includes(payload.category as Category)) {
      errors.push("category is required and must be one of: men, women, kids");
    }
  }

  if (!allowPartial || payload.brand !== undefined) {
    if (!isString(payload.brand)) {
      errors.push("brand is required and must be a non-empty string");
    }
  }

  if (!allowPartial || payload.price !== undefined) {
    if (!isNumber(payload.price) || payload.price < 0) {
      errors.push("price is required and must be a non-negative number");
    }
  }

  if (!allowPartial || payload.discountPercent !== undefined) {
    if (
      !isNumber(payload.discountPercent) ||
      payload.discountPercent < 0 ||
      payload.discountPercent > 100
    ) {
      errors.push("discountPercent is required and must be a number between 0 and 100");
    }
  }

  if (!allowPartial || payload.imageUrl !== undefined) {
    if (!isString(payload.imageUrl) || !payload.imageUrl.startsWith("/Images/")) {
      errors.push("imageUrl is required and must start with /Images/");
    }
  }

  return { valid: errors.length === 0, errors };
}

export function generateProductId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.floor(Math.random() * 100000)}`;
}
