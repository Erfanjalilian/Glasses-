import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import fs from 'fs/promises';
import path from 'path';
import { User } from '@/types/user';

const usersFilePath = path.join(process.cwd(), 'data', 'users.json');

async function getUsers(): Promise<User[]> {
  try {
    const fileContents = await fs.readFile(usersFilePath, 'utf-8');
    return JSON.parse(fileContents);
  } catch (error) {
    return [];
  }
}

export async function GET(request: NextRequest) {
  try {
    const cookieStore = cookies();
    const token = (await cookieStore).get('auth_token');

    if (!token) {
      return NextResponse.json({
        success: false,
        message: 'احراز هویت نشده'
      }, { status: 401 });
    }

    // Check session
    if (!global._sessions) {
      global._sessions = new Map();
    }
    const session = global._sessions.get(token.value);

    if (!session) {
      return NextResponse.json({
        success: false,
        message: 'جلسه نامعتبر است'
      }, { status: 401 });
    }

    // Get user
    const users = await getUsers();
    const user = users.find(u => u.id === session.userId);

    if (!user) {
      return NextResponse.json({
        success: false,
        message: 'کاربر یافت نشد'
      }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      data: {
        id: user.id,
        phone: user.phone,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role || 'user'
      }
    }, { status: 200 });

  } catch (error) {
    console.error('Get user error:', error);
    return NextResponse.json({
      success: false,
      message: 'خطا در دریافت اطلاعات کاربر'
    }, { status: 500 });
  }
}