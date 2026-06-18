import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const token = request.cookies.get('auth_token');
  const adminToken = request.cookies.get('admin_token');

  // محافظت از صفحات ادمین
  if (path.startsWith('/admin')) {
    // اگر در صفحه لاگین ادمین هستیم، اجازه دسترسی بده
    if (path === '/admin/login') {
      return NextResponse.next();
    }
    
    // اگر توکن ادمین وجود نداشت یا معتبر نبود
    if (!adminToken || adminToken.value !== 'authenticated') {
      return NextResponse.redirect(new URL('/admin/login', request.url));
    }
  }

  // لاگین کاربران عادی
  const isLoginPage = path === '/login';
  const isDashboardPage = path === '/dashboard';

  if (isLoginPage && token) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  if (isDashboardPage && !token) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*', '/dashboard', '/login'],
};