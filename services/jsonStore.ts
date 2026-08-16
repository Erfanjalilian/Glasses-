import fs from "fs/promises";
import path from "path";

const DATA_DIR = path.join(process.cwd(), "data");

/**
 * خواندن امن یک فایل JSON از پوشه data
 * اگر فایل وجود نداشته باشد مقدار پیش‌فرض برگردانده می‌شود.
 */
export async function readJsonFile<T>(
  filename: string,
  defaultValue: T
): Promise<T> {
  const filePath = path.join(DATA_DIR, filename);
  try {
    const raw = await fs.readFile(filePath, "utf-8");
    return JSON.parse(raw) as T;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return defaultValue;
    }
    throw error;
  }
}

/** نوشتن فایل JSON در پوشه data */
export async function writeJsonFile<T>(filename: string, data: T): Promise<void> {
  const filePath = path.join(DATA_DIR, filename);
  await fs.writeFile(filePath, JSON.stringify(data, null, 2), "utf-8");
}

/** تولید شناسه عددی جدید بر اساس بزرگ‌ترین id موجود */
export function generateId(records: { id: number }[]): number {
  if (records.length === 0) return 1;
  const maxId = Math.max(...records.map((r) => r.id));
  return maxId + 1;
}