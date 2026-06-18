'use client';

import { useState, useEffect } from 'react';
import {
  Save,
  Loader2,
  X,
  AlertCircle,
  CheckCircle,
  Phone,
  Smartphone,
  MapPin,
  Edit2
} from 'lucide-react';

interface ContactData {
  mobilePhone: string;
  landlinePhone: string;
  officeAddress: string;
}

export default function ContactManagementPage() {
  const [contactData, setContactData] = useState<ContactData>({
    mobilePhone: '',
    landlinePhone: '',
    officeAddress: ''
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Fetch contact data
  useEffect(() => {
    fetchContactData();
  }, []);

  const fetchContactData = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/contact');
      const result = await response.json();
      
      if (result.success && result.data) {
        setContactData(result.data);
      } else {
        setMessage({ type: 'error', text: 'خطا در دریافت اطلاعات تماس' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'خطا در ارتباط با سرور' });
    } finally {
      setLoading(false);
    }
  };

  // Handle input changes
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setContactData(prev => ({ ...prev, [name]: value }));
  };

  // Format phone number for display
  const formatPhoneNumber = (value: string) => {
    // Remove all non-digit characters
    const digits = value.replace(/[^0-9]/g, '');
    if (digits.length === 0) return value;
    
    // Format based on length
    if (digits.length <= 2) return `0${digits}`;
    if (digits.length <= 5) return `0${digits.slice(0, 2)} ${digits.slice(2)}`;
    if (digits.length <= 8) return `0${digits.slice(0, 2)} ${digits.slice(2, 5)} ${digits.slice(5)}`;
    return `0${digits.slice(0, 2)} ${digits.slice(2, 5)} ${digits.slice(5, 8)} ${digits.slice(8, 11)}`;
  };

  // Handle phone input with formatting
  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    // Allow only Persian and English digits, spaces, and dashes
    const cleaned = value.replace(/[^۰-۹0-9\-\(\)\s]/g, '');
    setContactData(prev => ({ ...prev, [name]: cleaned }));
  };

  // Submit form
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate
    if (!contactData.mobilePhone.trim()) {
      setMessage({ type: 'error', text: 'لطفاً شماره همراه را وارد کنید' });
      return;
    }

    if (!contactData.landlinePhone.trim()) {
      setMessage({ type: 'error', text: 'لطفاً شماره ثابت را وارد کنید' });
      return;
    }

    if (!contactData.officeAddress.trim()) {
      setMessage({ type: 'error', text: 'لطفاً آدرس دفتر را وارد کنید' });
      return;
    }

    setSaving(true);
    setMessage(null);

    try {
      const response = await fetch('/api/contact', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(contactData),
      });

      const result = await response.json();

      if (result.success) {
        setMessage({ type: 'success', text: 'اطلاعات تماس با موفقیت به‌روزرسانی شد' });
      } else {
        setMessage({ type: 'error', text: result.message || 'خطا در به‌روزرسانی اطلاعات' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'خطا در ارتباط با سرور' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-12 w-12 animate-spin text-blue-600" />
          <p className="text-gray-600">در حال بارگذاری اطلاعات...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">مدیریت تماس با ما</h1>
          <p className="text-gray-500 mt-1">ویرایش اطلاعات تماس فروشگاه</p>
        </div>
      </div>

      {/* Message */}
      {message && (
        <div className={`p-4 rounded-lg flex items-start gap-3 ${
          message.type === 'success' ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'
        }`}>
          {message.type === 'success' ? (
            <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
          )}
          <span className={message.type === 'success' ? 'text-green-700' : 'text-red-700'}>
            {message.text}
          </span>
          <button
            onClick={() => setMessage(null)}
            className="mr-auto text-gray-400 hover:text-gray-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Contact Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Mobile Phone */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Smartphone className="h-6 w-6 text-blue-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900">شماره همراه</h3>
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-2">
                شماره تلفن همراه <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="mobilePhone"
                value={contactData.mobilePhone}
                onChange={handlePhoneChange}
                placeholder="۰۹۱۲۳۴۵۶۷۸۹"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg font-medium"
                dir="ltr"
              />
              <p className="mt-2 text-xs text-gray-500">
                شماره را با اعداد فارسی یا انگلیسی وارد کنید
              </p>
            </div>
          </div>

          {/* Landline Phone */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-green-100 rounded-lg">
                <Phone className="h-6 w-6 text-green-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900">شماره ثابت</h3>
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-2">
                شماره تلفن ثابت <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="landlinePhone"
                value={contactData.landlinePhone}
                onChange={handlePhoneChange}
                placeholder="۰۲۱-۸۸۷۶۵۴۳۲"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg font-medium"
                dir="ltr"
              />
              <p className="mt-2 text-xs text-gray-500">
                شماره را با اعداد فارسی یا انگلیسی وارد کنید
              </p>
            </div>
          </div>

          {/* Office Address */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-purple-100 rounded-lg">
                <MapPin className="h-6 w-6 text-purple-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900">آدرس دفتر</h3>
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-2">
                آدرس دفتر <span className="text-red-500">*</span>
              </label>
              <textarea
                name="officeAddress"
                value={contactData.officeAddress}
                onChange={handleInputChange}
                rows={3}
                placeholder="آدرس کامل دفتر را وارد کنید"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              />
              <p className="mt-2 text-xs text-gray-500">
                آدرس کامل شامل شهر، خیابان، پلاک و طبقه
              </p>
            </div>
          </div>
        </div>

        {/* Preview Section */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-md font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Edit2 className="h-5 w-5 text-blue-600" />
            پیش‌نمایش اطلاعات تماس
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-gray-50 rounded-lg">
            <div>
              <p className="text-sm text-gray-500">شماره همراه</p>
              <p className="text-lg font-medium text-gray-900">
                {contactData.mobilePhone || '—'}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500">شماره ثابت</p>
              <p className="text-lg font-medium text-gray-900">
                {contactData.landlinePhone || '—'}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500">آدرس دفتر</p>
              <p className="text-lg font-medium text-gray-900">
                {contactData.officeAddress || '—'}
              </p>
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {saving ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                در حال ذخیره...
              </>
            ) : (
              <>
                <Save className="h-5 w-5" />
                ذخیره تغییرات
              </>
            )}
          </button>
        </div>
      </form>

      {/* Quick Tips */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
        <h4 className="text-sm font-semibold text-blue-800 mb-2">💡 نکات:</h4>
        <ul className="text-sm text-blue-700 space-y-1">
          <li>• شماره همراه و ثابت را با اعداد فارسی یا انگلیسی وارد کنید</li>
          <li>• آدرس باید کامل و دقیق باشد تا مشتریان بتوانند به راحتی پیدا کنند</li>
          <li>• تغییرات شما بلافاصله در صفحه تماس با ما نمایش داده می‌شود</li>
        </ul>
      </div>
    </div>
  );
}