import fs from "fs/promises";
import path from "path";

export interface SliderItem {
  id: string;
  image: string;
  link: string;
}

const DATA_PATH = path.join(process.cwd(), "data", "slider.json");

export async function readSliderItems(): Promise<SliderItem[]> {
  try {
    const raw = await fs.readFile(DATA_PATH, "utf8");
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      throw new Error("Invalid slider file format");
    }
    return parsed;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      // فایل وجود ندارد، آرایه خالی برمی‌گردانیم
      await writeSliderItems([]);
      return [];
    }
    console.error('Error reading slider data:', error);
    return [];
  }
}

export async function writeSliderItems(items: SliderItem[]): Promise<void> {
  const payload = JSON.stringify(items, null, 2);
  await fs.writeFile(DATA_PATH, payload, "utf8");
}

export function generateSliderId(): string {
  // تولید ID با فرمت slide- شماره
  return `slide-${Date.now()}`;
}