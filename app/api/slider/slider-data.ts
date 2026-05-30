import fs from "fs/promises";
import path from "path";

export interface SliderItem {
  id: string;
  image: string;
  link: string;
}

export interface SliderPayload {
  image?: unknown;
  link?: unknown;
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
      await writeSliderItems([]);
      return [];
    }
    throw error;
  }
}

export async function writeSliderItems(items: SliderItem[]): Promise<void> {
  const payload = JSON.stringify(items, null, 2);
  await fs.writeFile(DATA_PATH, payload, "utf8");
}

const isNonEmptyString = (value: unknown): value is string => typeof value === "string" && value.trim().length > 0;

function isValidUrl(value: string): boolean {
  try {
    new URL(value, "http://example.com");
    return true;
  } catch {
    return false;
  }
}

export function validateSliderPayload(
  payload: SliderPayload,
  allowPartial = false
): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!allowPartial || payload.link !== undefined) {
    if (!isNonEmptyString(payload.link) || !isValidUrl(payload.link as string)) {
      errors.push("link is required and must be a valid URL or relative path");
    }
  }

  if (payload.image !== undefined) {
    if (typeof payload.image !== "string") {
      errors.push("image must be a string");
    } else if (payload.image.trim().length > 0 && !isValidUrl(payload.image.trim())) {
      errors.push("image must be an empty string or a valid URL");
    }
  }

  if (allowPartial && payload.link === undefined && payload.image === undefined) {
    errors.push("At least one of image or link must be provided for update");
  }

  return { valid: errors.length === 0, errors };
}

export function generateSliderId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.floor(Math.random() * 100000)}`;
}
