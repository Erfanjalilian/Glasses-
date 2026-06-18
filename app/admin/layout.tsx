'use client';

import { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import {
  Menu,
  X,
  LayoutDashboard,
  Sliders,
  Info,
  Phone,
  Package,
  Users,
  ShoppingCart,
  Image,
  ChevronLeft,
  ChevronRight,
  Home,
  Shield,
  LogOut
} from 'lucide-react';

interface AdminLayoutProps {
  children: React.ReactNode;
}

export default function AdminLayout({ children }: AdminLayoutProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);

  // بررسی احراز هویت
  useEffect(() => {
    // اگر در صفحه لاگین هستیم، نیازی به بررسی نیست
    if (pathname === '/admin/login') {
      setIsAuthenticated(true);
      return;
    }

    // بررسی کوکی ادمین
    const checkAuth = () => {
      const cookies = document.cookie.split(';');
      const adminCookie = cookies.find(c => c.trim().startsWith('admin_token='));
      
      if (adminCookie) {
        const value = adminCookie.split('=')[1];
        if (value === 'authenticated') {
          setIsAuthenticated(true);
          return;
        }
      }
      
      // اگر کوکی نبود، localStorage رو چک کن (برای سازگاری)
      const token = localStorage.getItem('admin_token');
      if (token === 'authenticated') {
        // کوکی رو تنظیم کن
        document.cookie = 'admin_token=authenticated; path=/; max-age=86400; SameSite=Lax';
        setIsAuthenticated(true);
        return;
      }
      
      setIsAuthenticated(false);
      router.push('/admin/login');
    };

    checkAuth();
  }, [pathname, router]);

  // اگر در حال بررسی است، لودینگ نشان بده
  if (isAuthenticated === null) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 rtl">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-gray-600">در حال بررسی...</p>
        </div>
      </div>
    );
  }

  // اگر احراز هویت نشده و در صفحه لاگین نیست
  if (!isAuthenticated && pathname !== '/admin/login') {
    return null;
  }

  // اگر در صفحه لاگین هستیم، فقط محتوای لاگین نمایش داده شود
  if (pathname === '/admin/login') {
    return <>{children}</>;
  }

  // منوی ادمین
  const menuItems = [
    {
      label: 'داشبورد',
      icon: LayoutDashboard,
      href: '/admin',
      active: pathname === '/admin',
    },
    {
      label: 'مدیریت اسلایدر',
      icon: Sliders,
      href: '/admin/slider',
      active: pathname === '/admin/slider' || pathname.startsWith('/admin/slider/'),
    },
    {
      label: 'مدیریت درباره ما',
      icon: Info,
      href: '/admin/about',
      active: pathname === '/admin/about' || pathname.startsWith('/admin/about/'),
    },
    {
      label: 'مدیریت تماس با ما',
      icon: Phone,
      href: '/admin/contact',
      active: pathname === '/admin/contact' || pathname.startsWith('/admin/contact/'),
    },
    {
      label: 'مدیریت محصولات',
      icon: Package,
      href: '/admin/products',
      active: pathname === '/admin/products' || pathname.startsWith('/admin/products/'),
    },
    {
      label: 'مدیریت کاربران',
      icon: Users,
      href: '/admin/users',
      active: pathname === '/admin/users' || pathname.startsWith('/admin/users/'),
    },
    {
      label: 'مدیریت سفارشات',
      icon: ShoppingCart,
      href: '/admin/orders',
      active: pathname === '/admin/orders' || pathname.startsWith('/admin/orders/'),
    },
    {
      label: 'لوگو سایت',
      icon: Image,
      href: '/admin/logo',
      active: pathname === '/admin/logo' || pathname.startsWith('/admin/logo/'),
    },
  ];

  // خروج از پنل مدیریت
  const handleLogout = () => {
    // حذف کوکی
    document.cookie = 'admin_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
    // حذف localStorage
    localStorage.removeItem('admin_token');
    // هدایت به صفحه لاگین
    router.push('/admin/login');
  };

  return (
    <div className="min-h-screen bg-gray-50 rtl" dir="rtl">
      {/* Mobile Sidebar Overlay */}
      {mobileSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setMobileSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed right-0 top-0 z-50 h-full bg-white border-l border-gray-200 shadow-xl transition-all duration-300 ${
          sidebarOpen ? 'w-72' : 'w-20'
        } ${mobileSidebarOpen ? 'translate-x-0' : 'translate-x-full'} lg:translate-x-0`}
      >
        {/* Sidebar Header */}
        <div className="flex items-center justify-between h-16 px-4 border-b border-gray-200">
          {sidebarOpen && (
            <Link href="/admin" className="flex items-center gap-2">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <Shield className="h-5 w-5 text-white" />
              </div>
              <span className="text-lg font-bold text-gray-800">پنل مدیریت</span>
            </Link>
          )}
          <button
            onClick={() => {
              setSidebarOpen(!sidebarOpen);
              if (window.innerWidth < 1024) {
                setMobileSidebarOpen(false);
              }
            }}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors lg:block hidden"
          >
            {sidebarOpen ? (
              <ChevronRight className="h-5 w-5 text-gray-600" />
            ) : (
              <ChevronLeft className="h-5 w-5 text-gray-600" />
            )}
          </button>
          <button
            onClick={() => setMobileSidebarOpen(false)}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors lg:hidden"
          >
            <X className="h-6 w-6 text-gray-600" />
          </button>
        </div>

        {/* Sidebar Navigation */}
        <nav className="p-4 space-y-1 overflow-y-auto h-[calc(100vh-8rem)]">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileSidebarOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 group ${
                  item.active
                    ? 'bg-blue-50 text-blue-700 shadow-sm'
                    : 'text-gray-700 hover:bg-gray-50 hover:text-blue-600'
                } ${!sidebarOpen && 'justify-center'}`}
              >
                <Icon className={`h-5 w-5 flex-shrink-0 ${item.active ? 'text-blue-600' : 'text-gray-500 group-hover:text-blue-500'}`} />
                {sidebarOpen && (
                  <span className="text-sm font-medium whitespace-nowrap">
                    {item.label}
                  </span>
                )}
              </Link>
            );
          })}

          {/* Divider */}
          <div className="my-4 border-t border-gray-200"></div>

          {/* Logout Button */}
          <button
            onClick={handleLogout}
            className={`flex items-center gap-3 w-full px-4 py-3 rounded-lg text-red-600 hover:bg-red-50 transition-all duration-200 ${
              !sidebarOpen && 'justify-center'
            }`}
          >
            <LogOut className="h-5 w-5 flex-shrink-0" />
            {sidebarOpen && <span className="text-sm font-medium">خروج از مدیریت</span>}
          </button>

          {/* Return to Site */}
          <Link
            href="/"
            className={`flex items-center gap-3 px-4 py-3 rounded-lg text-gray-600 hover:bg-gray-50 transition-all duration-200 ${
              !sidebarOpen && 'justify-center'
            }`}
          >
            <Home className="h-5 w-5 flex-shrink-0" />
            {sidebarOpen && <span className="text-sm font-medium">بازگشت به سایت</span>}
          </Link>
        </nav>

        {/* Sidebar Footer */}
        {sidebarOpen && (
          <div className="absolute bottom-0 right-0 left-0 p-4 border-t border-gray-200 bg-white">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                <span className="text-white text-sm font-bold">AD</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-800 truncate">
                  مدیر سیستم
                </p>
                <p className="text-xs text-gray-500 truncate">
                  پنل مدیریت
                </p>
              </div>
            </div>
          </div>
        )}
      </aside>

      {/* Main Content */}
      <main
        className={`transition-all duration-300 ${
          sidebarOpen ? 'lg:mr-72' : 'lg:mr-20'
        }`}
      >
        {/* Mobile Header */}
        <header className="lg:hidden bg-white border-b border-gray-200 h-16 flex items-center justify-between px-4">
          <Link href="/admin" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <Shield className="h-5 w-5 text-white" />
            </div>
            <span className="text-lg font-bold text-gray-800">پنل مدیریت</span>
          </Link>
          <button
            onClick={() => setMobileSidebarOpen(true)}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <Menu className="h-6 w-6 text-gray-600" />
          </button>
        </header>

        {/* Page Content */}
        <div className="p-4 md:p-6">
          {children}
        </div>
      </main>
    </div>
  );
}