import { cookies } from "next/headers";
import fs from "fs/promises";
import path from "path";
import { User } from "@/types/user";

const usersFilePath = path.join(process.cwd(), "data", "users.json");

async function getUsers(): Promise<User[]> {
  try {
    const raw = await fs.readFile(usersFilePath, "utf-8");
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

/**
 * کاربر احراز هویت‌شده‌ی جاری را بر اساس کوکی auth_token برمی‌گرداند.
 * این سرویس از همان مکانیزم Session موجود در پروژه (global._sessions) استفاده می‌کند.
 */
export async function getCurrentUser(): Promise<User | null> {
  const cookieStore = cookies();
  const token = (await cookieStore).get("auth_token");

  if (!token) {
    return null;
  }

  if (!global._sessions) {
    global._sessions = new Map();
  }

  const session = global._sessions.get(token.value);
  if (!session) {
    return null;
  }

  const users = await getUsers();
  const user = users.find((u) => u.id === session.userId);
  return user ?? null;
}