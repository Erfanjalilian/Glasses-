'use client';

import { useState, useEffect } from 'react';
import {
  Save,
  Loader2,
  X,
  AlertCircle,
  CheckCircle,
  Plus,
  Trash2,
  Users,
  Target,
  Eye,
  History,
  Award,
  Mail,
  Calendar,
  TrendingUp,
  UserPlus,
  Edit2,
  Info
} from 'lucide-react';

interface TeamMember {
  name: string;
  role: string;
  bio: string;
}

interface Stats {
  customers: string;
  products: string;
  orders: string;
  satisfaction: string;
}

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

export default function AboutManagementPage() {
  const [aboutData, setAboutData] = useState<AboutData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  
  // State for editing
  const [formData, setFormData] = useState<AboutData>({
    title: '',
    description: '',
    mission: '',
    vision: '',
    history: '',
    values: [''],
    teamMembers: [{ name: '', role: '', bio: '' }],
    contactEmail: '',
    foundedYear: '',
    stats: {
      customers: '',
      products: '',
      orders: '',
      satisfaction: ''
    }
  });

  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editingValueIndex, setEditingValueIndex] = useState<number | null>(null);

  // Fetch about data
  useEffect(() => {
    fetchAboutData();
  }, []);

  const fetchAboutData = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/about');
      const result = await response.json();
      
      if (result.success && result.data) {
        setAboutData(result.data);
        setFormData(result.data);
      } else {
        setMessage({ type: 'error', text: 'خطا در دریافت اطلاعات درباره ما' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'خطا در ارتباط با سرور' });
    } finally {
      setLoading(false);
    }
  };

  // Handle form input changes
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // Handle stats changes
  const handleStatChange = (key: keyof Stats, value: string) => {
    setFormData(prev => ({
      ...prev,
      stats: { ...prev.stats, [key]: value }
    }));
  };

  // Handle values
  const handleValueChange = (index: number, value: string) => {
    const newValues = [...formData.values];
    newValues[index] = value;
    setFormData(prev => ({ ...prev, values: newValues }));
  };

  const addValue = () => {
    setFormData(prev => ({ ...prev, values: [...prev.values, ''] }));
  };

  const removeValue = (index: number) => {
    if (formData.values.length <= 1) return;
    setFormData(prev => ({
      ...prev,
      values: prev.values.filter((_, i) => i !== index)
    }));
  };

  // Handle team members
  const handleTeamMemberChange = (index: number, field: keyof TeamMember, value: string) => {
    const newMembers = [...formData.teamMembers];
    newMembers[index] = { ...newMembers[index], [field]: value };
    setFormData(prev => ({ ...prev, teamMembers: newMembers }));
  };

  const addTeamMember = () => {
    setFormData(prev => ({
      ...prev,
      teamMembers: [...prev.teamMembers, { name: '', role: '', bio: '' }]
    }));
  };

  const removeTeamMember = (index: number) => {
    if (formData.teamMembers.length <= 1) return;
    setFormData(prev => ({
      ...prev,
      teamMembers: prev.teamMembers.filter((_, i) => i !== index)
    }));
  };

  // Submit form
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate
    if (!formData.title.trim()) {
      setMessage({ type: 'error', text: 'لطفاً عنوان را وارد کنید' });
      return;
    }
    
    if (!formData.description.trim()) {
      setMessage({ type: 'error', text: 'لطفاً توضیحات را وارد کنید' });
      return;
    }

    // Validate team members
    for (const member of formData.teamMembers) {
      if (!member.name.trim() || !member.role.trim()) {
        setMessage({ type: 'error', text: 'لطفاً نام و نقش همه اعضای تیم را کامل کنید' });
        return;
      }
    }

    // Validate stats
    const statKeys = ['customers', 'products', 'orders', 'satisfaction'] as const;
    for (const key of statKeys) {
      if (!formData.stats[key].trim()) {
        setMessage({ type: 'error', text: `لطفاً آمار ${key} را وارد کنید` });
        return;
      }
    }

    setSaving(true);
    setMessage(null);

    try {
      const response = await fetch('/api/about', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const result = await response.json();

      if (result.success) {
        setMessage({ type: 'success', text: 'اطلاعات درباره ما با موفقیت به‌روزرسانی شد' });
        setAboutData(formData);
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
          <h1 className="text-2xl font-bold text-gray-900">مدیریت درباره ما</h1>
          <p className="text-gray-500 mt-1">ویرایش اطلاعات صفحه درباره ما</p>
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
        {/* Basic Info */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Info className="h-5 w-5 text-blue-600" />
            اطلاعات اصلی
          </h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                عنوان <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="عنوان صفحه درباره ما"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                توضیحات <span className="text-red-500">*</span>
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                rows={4}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                placeholder="توضیحات درباره فروشگاه"
              />
            </div>
          </div>
        </div>

        {/* Mission, Vision, History */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-md font-semibold text-gray-900 mb-3 flex items-center gap-2">
              <Target className="h-5 w-5 text-blue-600" />
              رسالت
            </h3>
            <textarea
              name="mission"
              value={formData.mission}
              onChange={handleInputChange}
              rows={4}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              placeholder="رسالت فروشگاه"
            />
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-md font-semibold text-gray-900 mb-3 flex items-center gap-2">
              <Eye className="h-5 w-5 text-green-600" />
              چشم‌انداز
            </h3>
            <textarea
              name="vision"
              value={formData.vision}
              onChange={handleInputChange}
              rows={4}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              placeholder="چشم‌انداز فروشگاه"
            />
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-md font-semibold text-gray-900 mb-3 flex items-center gap-2">
              <History className="h-5 w-5 text-purple-600" />
              تاریخچه
            </h3>
            <textarea
              name="history"
              value={formData.history}
              onChange={handleInputChange}
              rows={4}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              placeholder="تاریخچه فروشگاه"
            />
          </div>
        </div>

        {/* Values */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-md font-semibold text-gray-900 mb-3 flex items-center gap-2">
            <Award className="h-5 w-5 text-yellow-600" />
            ارزش‌ها
          </h3>
          <div className="space-y-2">
            {formData.values.map((value, index) => (
              <div key={index} className="flex gap-2">
                <input
                  type="text"
                  value={value}
                  onChange={(e) => handleValueChange(index, e.target.value)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder={`ارزش ${index + 1}`}
                />
                <button
                  type="button"
                  onClick={() => removeValue(index)}
                  className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
                  disabled={formData.values.length <= 1}
                >
                  <Trash2 className="h-5 w-5" />
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={addValue}
              className="mt-2 px-4 py-2 border border-dashed border-gray-300 rounded-lg hover:border-blue-400 hover:bg-blue-50 transition-colors text-sm text-gray-600 flex items-center gap-2"
            >
              <Plus className="h-4 w-4" />
              افزودن ارزش جدید
            </button>
          </div>
        </div>

        {/* Team Members */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-md font-semibold text-gray-900 mb-3 flex items-center gap-2">
            <Users className="h-5 w-5 text-indigo-600" />
            اعضای تیم
          </h3>
          <div className="space-y-4">
            {formData.teamMembers.map((member, index) => (
              <div key={index} className="border border-gray-200 rounded-lg p-4">
                <div className="flex justify-between items-start mb-3">
                  <h4 className="font-medium text-gray-700">عضو {index + 1}</h4>
                  <button
                    type="button"
                    onClick={() => removeTeamMember(index)}
                    className="p-1 text-red-500 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
                    disabled={formData.teamMembers.length <= 1}
                  >
                    <Trash2 className="h-5 w-5" />
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={member.name}
                    onChange={(e) => handleTeamMemberChange(index, 'name', e.target.value)}
                    placeholder="نام"
                    className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <input
                    type="text"
                    value={member.role}
                    onChange={(e) => handleTeamMemberChange(index, 'role', e.target.value)}
                    placeholder="نقش"
                    className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div className="mt-3">
                  <textarea
                    value={member.bio}
                    onChange={(e) => handleTeamMemberChange(index, 'bio', e.target.value)}
                    rows={2}
                    placeholder="توضیحات"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                  />
                </div>
              </div>
            ))}
            <button
              type="button"
              onClick={addTeamMember}
              className="mt-2 px-4 py-2 border border-dashed border-gray-300 rounded-lg hover:border-blue-400 hover:bg-blue-50 transition-colors text-sm text-gray-600 flex items-center gap-2"
            >
              <UserPlus className="h-4 w-4" />
              افزودن عضو جدید
            </button>
          </div>
        </div>

        {/* Contact & Founded */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-md font-semibold text-gray-900 mb-3 flex items-center gap-2">
              <Mail className="h-5 w-5 text-blue-600" />
              ایمیل تماس
            </h3>
            <input
              type="email"
              name="contactEmail"
              value={formData.contactEmail}
              onChange={handleInputChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="info@example.com"
            />
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-md font-semibold text-gray-900 mb-3 flex items-center gap-2">
              <Calendar className="h-5 w-5 text-purple-600" />
              سال تاسیس
            </h3>
            <input
              type="text"
              name="foundedYear"
              value={formData.foundedYear}
              onChange={handleInputChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="۱۴۰۰"
            />
          </div>
        </div>

        {/* Stats */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-md font-semibold text-gray-900 mb-3 flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-green-600" />
            آمار
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm text-gray-600 mb-1">مشتریان</label>
              <input
                type="text"
                value={formData.stats.customers}
                onChange={(e) => handleStatChange('customers', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="۱۰,۰۰۰+"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1">محصولات</label>
              <input
                type="text"
                value={formData.stats.products}
                onChange={(e) => handleStatChange('products', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="۵,۰۰۰+"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1">سفارشات</label>
              <input
                type="text"
                value={formData.stats.orders}
                onChange={(e) => handleStatChange('orders', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="۲۵,۰۰۰+"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1">رضایت مشتریان</label>
              <input
                type="text"
                value={formData.stats.satisfaction}
                onChange={(e) => handleStatChange('satisfaction', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="۹۸%"
              />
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
    </div>
  );
}