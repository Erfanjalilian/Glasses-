import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export async function POST(request: NextRequest) {
  try {
    const cookieStore = cookies();
    const token = (await cookieStore).get('auth_token');

    if (token) {
      // Remove session
      if (global._sessions) {
        global._sessions.delete(token.value);
      }
      // Clear cookie
      (await
        // Clear cookie
        cookieStore).delete('auth_token');
    }

    return NextResponse.json({
      success: true,
      message: 'خروج با موفقیت انجام شد'
    }, { status: 200 });

  } catch (error) {
    console.error('Logout error:', error);
    return NextResponse.json({
      success: false,
      message: 'خطا در خروج از حساب کاربری'
    }, { status: 500 });
  }
}