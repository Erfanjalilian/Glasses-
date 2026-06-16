'use client';

import { useState, useEffect } from 'react';
import { 
  Target, 
  Eye, 
  History, 
  Award, 
  Users, 
  Mail, 
  Calendar, 
  TrendingUp,
  UserCheck,
  ShoppingBag,
  Package,
  Smile,
  Loader2 
} from 'lucide-react';

// Define the team member type
interface TeamMember {
  name: string;
  role: string;
  bio: string;
}

// Define the stats type
interface Stats {
  customers: string;
  products: string;
  orders: string;
  satisfaction: string;
}

// Define the about data type
interface AboutData {
  title: string;
  description: string;
  mission: string;
  vision: string;
  history: string;
  values: string[];
  teamMembers: TeamMember[];
  contactEmail: string;
  foundedYear: string;
  stats: Stats;
}

// API response type
interface ApiResponse {
  success: boolean;
  data?: AboutData;
  message?: string;
}

export default function AboutPage() {
  const [aboutData, setAboutData] = useState<AboutData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch about data on component mount
  useEffect(() => {
    fetchAboutData();
  }, []);

  const fetchAboutData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch('/api/about');
      const result: ApiResponse = await response.json();
      
      if (result.success && result.data) {
        setAboutData(result.data);
      } else {
        setError('خطا در دریافت اطلاعات درباره ما');
      }
    } catch (error) {
      setError('خطا در ارتباط با سرور');
      console.error('Error fetching about data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Get icon for values
  const getValueIcon = (value: string) => {
    const icons: { [key: string]: any } = {
      'کیفیت بالا': Award,
      'رضایت مشتری': Smile,
      'ارزش‌های اخلاقی': UserCheck,
      'نوآوری': TrendingUp,
      'خدمات پس از فروش': Package
    };
    return icons[value] || Award;
  };

  // Get icon for stats
  const getStatIcon = (key: string) => {
    const icons: { [key: string]: any } = {
      customers: Users,
      products: ShoppingBag,
      orders: Package,
      satisfaction: TrendingUp
    };
    return icons[key] || TrendingUp;
  };

  // Get stat label in Persian
  const getStatLabel = (key: string) => {
    const labels: { [key: string]: string } = {
      customers: 'مشتریان',
      products: 'محصولات',
      orders: 'سفارشات',
      satisfaction: 'رضایت مشتریان'
    };
    return labels[key] || key;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 rtl">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-12 w-12 animate-spin text-blue-600" />
          <p className="text-gray-600 text-lg">در حال بارگذاری اطلاعات...</p>
        </div>
      </div>
    );
  }

  if (error || !aboutData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 rtl">
        <div className="text-center p-8 bg-white rounded-lg shadow-md max-w-md">
          <div className="text-red-500 text-6xl mb-4">⚠️</div>
          <h2 className="text-xl font-bold text-gray-800 mb-2">خطا در بارگذاری</h2>
          <p className="text-gray-600">{error || 'اطلاعات در دسترس نیست'}</p>
          <button 
            onClick={fetchAboutData}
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
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            {aboutData.title}
          </h1>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto">
            {aboutData.description}
          </p>
          <div className="w-24 h-1 bg-blue-600 mx-auto mt-4 rounded-full"></div>
        </div>

        {/* Stats Section */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-12">
          {Object.entries(aboutData.stats).map(([key, value]) => {
            const Icon = getStatIcon(key);
            return (
              <div key={key} className="bg-white rounded-xl shadow-lg p-6 text-center transition-transform hover:scale-105">
                <div className="inline-flex items-center justify-center w-12 h-12 bg-blue-100 rounded-full mb-3">
                  <Icon className="h-6 w-6 text-blue-600" />
                </div>
                <div className="text-2xl font-bold text-gray-900">{value}</div>
                <div className="text-sm text-gray-500">{getStatLabel(key)}</div>
              </div>
            );
          })}
        </div>

        {/* Mission, Vision, History */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="bg-white rounded-xl shadow-lg p-6 transition-transform hover:scale-105">
            <div className="flex items-center gap-3 mb-4">
              <div className="bg-blue-100 p-3 rounded-full">
                <Target className="h-6 w-6 text-blue-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-800">رسالت</h3>
            </div>
            <p className="text-gray-600 leading-relaxed">{aboutData.mission}</p>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 transition-transform hover:scale-105">
            <div className="flex items-center gap-3 mb-4">
              <div className="bg-green-100 p-3 rounded-full">
                <Eye className="h-6 w-6 text-green-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-800">چشم‌انداز</h3>
            </div>
            <p className="text-gray-600 leading-relaxed">{aboutData.vision}</p>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 transition-transform hover:scale-105">
            <div className="flex items-center gap-3 mb-4">
              <div className="bg-purple-100 p-3 rounded-full">
                <History className="h-6 w-6 text-purple-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-800">تاریخچه</h3>
            </div>
            <p className="text-gray-600 leading-relaxed">{aboutData.history}</p>
          </div>
        </div>

        {/* Values Section */}
        <div className="bg-white rounded-xl shadow-lg p-8 mb-12">
          <h2 className="text-2xl font-bold text-gray-800 text-center mb-6">
            ارزش‌های ما
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {aboutData.values.map((value, index) => {
              const Icon = getValueIcon(value);
              return (
                <div key={index} className="flex flex-col items-center text-center p-4 rounded-lg bg-gray-50 hover:bg-blue-50 transition-colors">
                  <Icon className="h-8 w-8 text-blue-600 mb-2" />
                  <span className="text-sm font-medium text-gray-700">{value}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Team Section */}
        <div className="bg-white rounded-xl shadow-lg p-8 mb-12">
          <h2 className="text-2xl font-bold text-gray-800 text-center mb-6">
            تیم ما
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {aboutData.teamMembers.map((member, index) => (
              <div key={index} className="text-center p-6 rounded-lg bg-gray-50 hover:bg-blue-50 transition-colors">
                <div className="w-20 h-20 bg-blue-200 rounded-full mx-auto mb-4 flex items-center justify-center">
                  <Users className="h-10 w-10 text-blue-600" />
                </div>
                <h4 className="text-lg font-bold text-gray-800">{member.name}</h4>
                <p className="text-sm text-blue-600 font-medium mb-2">{member.role}</p>
                <p className="text-sm text-gray-600">{member.bio}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Footer Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center gap-3">
              <div className="bg-blue-100 p-3 rounded-full">
                <Mail className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">ایمیل</p>
                <p className="text-gray-800 font-medium">{aboutData.contactEmail}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center gap-3">
              <div className="bg-purple-100 p-3 rounded-full">
                <Calendar className="h-6 w-6 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">سال تاسیس</p>
                <p className="text-gray-800 font-medium">{aboutData.foundedYear}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}