import { NextRequest, NextResponse } from 'next/server';
import { smsService } from '@/services/smsService';
import { otpService } from '@/services/otpService';
import { User } from '@/types/user';
import fs from 'fs/promises';
import path from 'path';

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

// Helper to write users
async function updateUsers(users: User[]): Promise<void> {
  await fs.writeFile(usersFilePath, JSON.stringify(users, null, 2), 'utf-8');
}

// Helper to generate ID
function generateId(users: User[]): number {
  if (users.length === 0) return 1;
  const maxId = Math.max(...users.map(u => u.id));
  return maxId + 1;
}

// POST: Request OTP
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { phone, action } = body;

    // Validate phone
    const phoneRegex = /^09[0-9]{9}$/;
    if (!phone || !phoneRegex.test(phone)) {
      return NextResponse.json({
        success: false,
        message: 'شماره تلفن نامعتبر است'
      }, { status: 400 });
    }

    // Check if user exists
    const users = await getUsers();
    const existingUser = users.find(u => u.phone === phone);

    // If action is 'resend', check if OTP exists
    if (action === 'resend') {
      const remainingTime = otpService.getRemainingTime(phone);
      if (remainingTime > 0) {
        return NextResponse.json({
          success: false,
          message: `لطفاً ${remainingTime} ثانیه صبر کنید`,
          remainingTime
        }, { status: 429 });
      }
    }

    // Create OTP
    const { code, expiresAt } = otpService.createOtp(phone);

    // Send OTP via SMS
    const smsResult = await smsService.sendOtp(phone, code);

    if (!smsResult.success) {
      // Remove OTP if SMS failed
      otpService.verifyOtp(phone, '000000'); // Clean up
      return NextResponse.json({
        success: false,
        message: smsResult.message || 'خطا در ارسال کد تایید'
      }, { status: 500 });
    }

    // If user doesn't exist, create a new user
    let user = existingUser;
    if (!user) {
      const newUser: User = {
        id: generateId(users),
        phone,
        firstName: '',
        lastName: '',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      users.push(newUser);
      await updateUsers(users);
      user = newUser;
    }

    // Return success with remaining time
    return NextResponse.json({
      success: true,
      message: 'کد تایید با موفقیت ارسال شد',
      data: {
        phone,
        expiresAt,
        remainingTime: 120,
        isNewUser: !existingUser
      }
    }, { status: 200 });

  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json({
      success: false,
      message: 'خطا در ارسال کد تایید'
    }, { status: 500 });
  }
}