'use client';

import { useState, useEffect } from 'react';
import { Phone, Smartphone, MapPin, Loader2 } from 'lucide-react';

// Define the contact data type
interface ContactData {
  mobilePhone: string;
  landlinePhone: string;
  officeAddress: string;
}

// API response type
interface ApiResponse {
  success: boolean;
  data?: ContactData;
  message?: string;
}

export default function ContactPage() {
  const [contactData, setContactData] = useState<ContactData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch contact data on component mount
  useEffect(() => {
    fetchContactData();
  }, []);

  const fetchContactData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch('/api/contact');
      const result: ApiResponse = await response.json();
      
      if (result.success && result.data) {
        setContactData(result.data);
      } else {
        setError('خطا در دریافت اطلاعات تماس');
      }
    } catch (error) {
      setError('خطا در ارتباط با سرور');
      console.error('Error fetching contact data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 rtl">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-12 w-12 animate-spin text-blue-600" />
          <p className="text-gray-600 text-lg">در حال بارگذاری اطلاعات تماس...</p>
        </div>
      </div>
    );
  }

  if (error || !contactData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 rtl">
        <div className="text-center p-8 bg-white rounded-lg shadow-md max-w-md">
          <div className="text-red-500 text-6xl mb-4">⚠️</div>
          <h2 className="text-xl font-bold text-gray-800 mb-2">خطا در بارگذاری</h2>
          <p className="text-gray-600">{error || 'اطلاعات تماس در دسترس نیست'}</p>
          <button 
            onClick={fetchContactData}
            className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            تلاش مجدد
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12 px-4 sm:px-6 lg:px-8 rtl">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            تماس با ما
          </h1>
          <p className="text-lg text-gray-600">
            ما همواره آماده پاسخگویی به سوالات و نظرات شما هستیم
          </p>
          <div className="w-24 h-1 bg-blue-600 mx-auto mt-4 rounded-full"></div>
        </div>

        {/* Contact Information Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Mobile Phone Card */}
          <div className="bg-white rounded-xl shadow-lg p-6 transition-transform hover:scale-105 hover:shadow-xl">
            <div className="flex flex-col items-center text-center">
              <div className="bg-blue-100 p-4 rounded-full mb-4">
                <Smartphone className="h-8 w-8 text-blue-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">
                تلفن همراه
              </h3>
              <p className="text-gray-600 text-lg font-medium">
                {contactData.mobilePhone}
              </p>
              <span className="text-sm text-gray-500 mt-2">
                پاسخگویی در ساعات اداری
              </span>
            </div>
          </div>

          {/* Landline Phone Card */}
          <div className="bg-white rounded-xl shadow-lg p-6 transition-transform hover:scale-105 hover:shadow-xl">
            <div className="flex flex-col items-center text-center">
              <div className="bg-green-100 p-4 rounded-full mb-4">
                <Phone className="h-8 w-8 text-green-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">
                تلفن ثابت
              </h3>
              <p className="text-gray-600 text-lg font-medium">
                {contactData.landlinePhone}
              </p>
              <span className="text-sm text-gray-500 mt-2">
                پاسخگویی از شنبه تا پنجشنبه
              </span>
            </div>
          </div>

          {/* Office Address Card */}
          <div className="bg-white rounded-xl shadow-lg p-6 transition-transform hover:scale-105 hover:shadow-xl md:col-span-1">
            <div className="flex flex-col items-center text-center">
              <div className="bg-purple-100 p-4 rounded-full mb-4">
                <MapPin className="h-8 w-8 text-purple-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">
                آدرس دفتر
              </h3>
              <p className="text-gray-600 text-base leading-relaxed">
                {contactData.officeAddress}
              </p>
              <span className="text-sm text-gray-500 mt-2">
                همه روزه به جز ایام تعطیل
              </span>
            </div>
          </div>
        </div>

        {/* Additional Info Section */}
        <div className="mt-12 bg-white rounded-xl shadow-lg p-8">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">
              ساعات کاری
            </h2>
            <div className="space-y-2 text-gray-600">
              <p>شنبه تا چهارشنبه: ۹:۰۰ تا ۱۸:۰۰</p>
              <p>پنجشنبه: ۹:۰۰ تا ۱۴:۰۰</p>
              <p>جمعه: تعطیل</p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-8 text-center text-gray-500 text-sm">
          <p>برای ارتباط سریع‌تر با ما، از طریق شماره‌های تماس فوق اقدام فرمایید</p>
        </div>
      </div>
    </div>
  );
}