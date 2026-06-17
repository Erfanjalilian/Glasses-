'use client';

import { useAuth } from '@/app/context/AuthContext';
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
  UserCheck,
  DollarSign
} from 'lucide-react';

export default function AdminDashboard() {
  const { user } = useAuth();

  const stats = [
    {
      label: 'تعداد محصولات',
      value: '۰',
      icon: Package,
      color: 'bg-blue-500',
      bgColor: 'bg-blue-50',
      textColor: 'text-blue-600',
    },
    {
      label: 'تعداد کاربران',
      value: '۰',
      icon: Users,
      color: 'bg-green-500',
      bgColor: 'bg-green-50',
      textColor: 'text-green-600',
    },
    {
      label: 'تعداد سفارشات',
      value: '۰',
      icon: ShoppingCart,
      color: 'bg-purple-500',
      bgColor: 'bg-purple-50',
      textColor: 'text-purple-600',
    },
    {
      label: 'فروش کل',
      value: '۰ تومان',
      icon: DollarSign,
      color: 'bg-yellow-500',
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
    {
      label: 'لوگو سایت',
      icon: Image,
      href: '/admin/logo',
      description: 'تغییر لوگو سایت',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">داشبورد مدیریت</h1>
          <p className="text-gray-500 mt-1">
            خوش آمدید {user?.firstName || user?.lastName 
              ? `${user?.firstName || ''} ${user?.lastName || ''}` 
              : 'مدیر عزیز'
            }
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-sm text-gray-500 bg-white px-4 py-2 rounded-lg border border-gray-200">
            <TrendingUp className="h-4 w-4 text-green-500" />
            <span>آخرین بروزرسانی: امروز</span>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => {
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
              <a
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
              </a>
            );
          })}
        </div>
      </div>

      {/* Recent Activity Placeholder */}
      <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          فعالیت‌های اخیر
        </h2>
        <div className="text-center py-12">
          <div className="text-gray-400 mb-2">
            <ShoppingBag className="h-12 w-12 mx-auto" />
          </div>
          <p className="text-gray-500">هیچ فعالیتی ثبت نشده است</p>
          <p className="text-sm text-gray-400">فعالیت‌های اخیر در اینجا نمایش داده می‌شوند</p>
        </div>
      </div>
    </div>
  );
}