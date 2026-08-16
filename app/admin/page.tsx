'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Sliders,
  Info,
  Phone,
  Package,
  Users,
  ShoppingCart,
  Image,
  TrendingUp,
  ShoppingBag,
  DollarSign,
  Loader2,
  AlertCircle
} from 'lucide-react';

interface DashboardStats {
  products: number;
  users: number;
  orders: number;
  totalSales: number;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    products: 0,
    users: 0,
    orders: 0,
    totalSales: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch stats on mount
  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch products count
      const productsRes = await fetch('/api/products?limit=1');
      const productsData = await productsRes.json();
      const productsCount = productsData.total || 0;

      // Fetch users count
      const usersRes = await fetch('/api/users');
      const usersData = await usersRes.json();
      const usersCount = usersData.success ? usersData.count || 0 : 0;

      // For orders - you can add this when you have orders API
      // For now, we'll use placeholder values
      const ordersCount = 0;
      const totalSales = 0;

      setStats({
        products: productsCount,
        users: usersCount,
        orders: ordersCount,
        totalSales: totalSales
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
      setError('خطا در دریافت آمار');
    } finally {
      setLoading(false);
    }
  };

  const statsData = [
    {
      label: 'تعداد محصولات',
      value: stats.products.toLocaleString('fa-IR'),
      icon: Package,
      bgColor: 'bg-blue-50',
      textColor: 'text-blue-600',
    },
    {
      label: 'تعداد کاربران',
      value: stats.users.toLocaleString('fa-IR'),
      icon: Users,
      bgColor: 'bg-green-50',
      textColor: 'text-green-600',
    },
    {
      label: 'تعداد سفارشات',
      value: stats.orders.toLocaleString('fa-IR'),
      icon: ShoppingCart,
      bgColor: 'bg-purple-50',
      textColor: 'text-purple-600',
    },
    {
      label: 'فروش کل',
      value: stats.totalSales > 0 ? `${(stats.totalSales * 10).toLocaleString('fa-IR')} ریال` : '۰ ریال',
      icon: DollarSign,
      bgColor: 'bg-yellow-50',
      textColor: 'text-yellow-600',
    },
  ];

  const quickActions = [
    {
      label: 'مدیریت اسلایدر',
      icon: Sliders,
      href: '/admin/slider',
      description: 'افزودن و ویرایش اسلایدرها',
    },
    {
      label: 'مدیریت درباره ما',
      icon: Info,
      href: '/admin/about',
      description: 'ویرایش اطلاعات درباره ما',
    },
    {
      label: 'مدیریت تماس با ما',
      icon: Phone,
      href: '/admin/contact',
      description: 'ویرایش اطلاعات تماس',
    },
    {
      label: 'مدیریت محصولات',
      icon: Package,
      href: '/admin/products',
      description: 'افزودن و ویرایش محصولات',
    },
    {
      label: 'مدیریت کاربران',
      icon: Users,
      href: '/admin/users',
      description: 'مدیریت کاربران سایت',
    },
    {
      label: 'مدیریت سفارشات',
      icon: ShoppingCart,
      href: '/admin/orders',
      description: 'مشاهده و مدیریت سفارشات',
    },
   
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-12 w-12 animate-spin text-blue-600" />
          <p className="text-gray-600">در حال بارگذاری آمار...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-xl shadow-sm p-8 border border-red-200">
        <div className="flex items-center gap-3 text-red-600">
          <AlertCircle className="h-6 w-6" />
          <p>{error}</p>
        </div>
        <button
          onClick={fetchStats}
          className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          تلاش مجدد
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">داشبورد مدیریت</h1>
          <p className="text-gray-500 mt-1">
            به پنل مدیریت خوش آمدید
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-sm text-gray-500 bg-white px-4 py-2 rounded-lg border border-gray-200">
            <TrendingUp className="h-4 w-4 text-green-500" />
            <span>آخرین بروزرسانی: {new Date().toLocaleDateString('fa-IR')}</span>
          </div>
          <button
            onClick={fetchStats}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
          >
            بروزرسانی
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {statsData.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div
              key={index}
              className="bg-white rounded-xl shadow-sm p-6 border border-gray-100 hover:shadow-md transition-shadow"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">{stat.label}</p>
                  <p className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</p>
                </div>
                <div className={`p-3 rounded-full ${stat.bgColor}`}>
                  <Icon className={`h-6 w-6 ${stat.textColor}`} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          دسترسی سریع
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {quickActions.map((action, index) => {
            const Icon = action.icon;
            return (
              <Link
                key={index}
                href={action.href}
                className="group p-4 border border-gray-200 rounded-lg hover:border-blue-300 hover:shadow-md transition-all duration-200"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-50 rounded-lg group-hover:bg-blue-100 transition-colors">
                    <Icon className="h-5 w-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 group-hover:text-blue-600 transition-colors">
                      {action.label}
                    </p>
                    <p className="text-xs text-gray-500">{action.description}</p>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Recent Activity - Now with real data */}
      <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          خلاصه وضعیت
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-4 bg-gray-50 rounded-lg">
            <h3 className="text-sm font-medium text-gray-700 mb-2">وضعیت محصولات</h3>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-500">تعداد کل محصولات</span>
                <span className="font-medium">{stats.products.toLocaleString('fa-IR')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">وضعیت</span>
                <span className="text-green-600">● فعال</span>
              </div>
            </div>
          </div>
          <div className="p-4 bg-gray-50 rounded-lg">
            <h3 className="text-sm font-medium text-gray-700 mb-2">وضعیت کاربران</h3>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-500">تعداد کل کاربران</span>
                <span className="font-medium">{stats.users.toLocaleString('fa-IR')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">وضعیت</span>
                <span className="text-green-600">● فعال</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}