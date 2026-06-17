import { NextRequest, NextResponse } from 'next/server';
import { otpService } from '@/services/otpService';
import { User } from '@/types/user';
import fs from 'fs/promises';
import path from 'path';
import { cookies } from 'next/headers';

const usersFilePath = path.join(process.cwd(), 'data', 'users.json');

// Helper to read users
async function getUsers(): Promise<User[]> {
  try {
    const fileContents = await fs.readFile(usersFilePath, 'utf-8');
    return JSON.parse(fileContents);
  } catch (error) {
    return [];
  }
}

// Helper to generate session token
function generateSessionToken(userId: number): string {
  // Create a simple session token (in production, use JWT or secure random)
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 15);
  return `${userId}-${timestamp}-${random}`;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { phone, code } = body;

    // Validate phone
    const phoneRegex = /^09[0-9]{9}$/;
    if (!phone || !phoneRegex.test(phone)) {
      return NextResponse.json({
        success: false,
        message: 'شماره تلفن نامعتبر است'
      }, { status: 400 });
    }

    // Validate code
    if (!code || code.length !== 6 || !/^[0-9]{6}$/.test(code)) {
      return NextResponse.json({
        success: false,
        message: 'کد تایید باید ۶ رقم باشد'
      }, { status: 400 });
    }

    // Verify OTP
    const verification = otpService.verifyOtp(phone, code);

    if (!verification.valid) {
      return NextResponse.json({
        success: false,
        message: verification.message
      }, { status: 400 });
    }

    // Get user
    const users = await getUsers();
    const user = users.find(u => u.phone === phone);

    if (!user) {
      return NextResponse.json({
        success: false,
        message: 'کاربر یافت نشد'
      }, { status: 404 });
    }

    // Generate session token
    const sessionToken = generateSessionToken(user.id);

    // Set cookie
    const cookieStore = cookies();
    (await cookieStore).set('auth_token', sessionToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 30, // 30 days
      path: '/',
    });

    // Store session in memory (in production, use Redis or database)
    // For now, we'll just store in a global Map
    if (!global._sessions) {
      global._sessions = new Map();
    }
    global._sessions.set(sessionToken, {
      userId: user.id,
      phone: user.phone,
      createdAt: new Date().toISOString()
    });

    return NextResponse.json({
      success: true,
      message: 'ورود با موفقیت انجام شد',
      data: {
        user: {
          id: user.id,
          phone: user.phone,
          firstName: user.firstName,
          lastName: user.lastName
        }
      }
    }, { status: 200 });

  } catch (error) {
    console.error('Verification error:', error);
    return NextResponse.json({
      success: false,
      message: 'خطا در تایید کد'
    }, { status: 500 });
  }
}