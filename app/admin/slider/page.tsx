'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import {
  Plus,
  Trash2,
  Edit2,
  ArrowUp,
  ArrowDown,
  Loader2,
  X,
  Save,
  Image as ImageIcon,
  Link as LinkIcon,
  AlertCircle,
  CheckCircle,
  Upload,
  FileImage
} from 'lucide-react';

interface SliderItem {
  id: string;
  image: string;
  link: string;
}

export default function SliderManagementPage() {
  const [sliders, setSliders] = useState<SliderItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<SliderItem | null>(null);
  const [formData, setFormData] = useState({
    image: '',
    link: '/'
  });
  const [submitLoading, setSubmitLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [imagePreview, setImagePreview] = useState<string>('');
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Fetch sliders
  useEffect(() => {
    fetchSliders();
  }, []);

  const fetchSliders = async () => {
    try {
      setLoading(true);
      setMessage(null);
      
      const response = await fetch('/api/slider');
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const result = await response.json();
      console.log('API Response:', result);
      
      let sliderData = [];
      if (Array.isArray(result)) {
        sliderData = result;
      } else if (result.success && Array.isArray(result.data)) {
        sliderData = result.data;
      } else {
        console.error('Unexpected response format:', result);
        setMessage({ type: 'error', text: 'فرمت پاسخ API نامعتبر است' });
        setSliders([]);
        return;
      }
      
      setSliders(sliderData);
    } catch (error) {
      console.error('Error fetching sliders:', error);
      setMessage({ type: 'error', text: 'خطا در دریافت اطلاعات اسلایدر' });
      setSliders([]);
    } finally {
      setLoading(false);
    }
  };

  // Open modal for create/edit
  const openModal = (item?: SliderItem) => {
    if (item) {
      setEditingItem(item);
      setFormData({
        image: item.image,
        link: item.link
      });
      setImagePreview(item.image);
    } else {
      setEditingItem(null);
      setFormData({
        image: '',
        link: '/'
      });
      setImagePreview('');
    }
    setIsModalOpen(true);
    setMessage(null);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingItem(null);
    setFormData({
      image: '',
      link: '/'
    });
    setImagePreview('');
    setUploadProgress(0);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (name === 'image') {
      setImagePreview(value);
    }
  };

  // Handle file upload
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/jpg'];
    if (!validTypes.includes(file.type)) {
      setMessage({ type: 'error', text: 'فرمت فایل پشتیبانی نمی‌شود. فقط تصاویر مجاز هستند.' });
      return;
    }

    // Validate file size (max 5MB)
    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      setMessage({ type: 'error', text: 'حجم فایل نباید بیشتر از ۵ مگابایت باشد' });
      return;
    }

    setUploading(true);
    setUploadProgress(0);
    setMessage(null);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      const result = await response.json();

      if (response.ok && result.success) {
        // Update image field with uploaded URL
        setFormData(prev => ({ ...prev, image: result.data.url }));
        setImagePreview(result.data.url);
        setMessage({ type: 'success', text: 'تصویر با موفقیت آپلود شد' });
        setUploadProgress(100);
      } else {
        setMessage({ type: 'error', text: result.error || 'خطا در آپلود تصویر' });
      }
    } catch (error) {
      console.error('Upload error:', error);
      setMessage({ type: 'error', text: 'خطا در آپلود تصویر' });
    } finally {
      setUploading(false);
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  // Simulate upload progress
  const simulateProgress = () => {
    let progress = 0;
    const interval = setInterval(() => {
      progress += Math.random() * 15;
      if (progress >= 90) {
        clearInterval(interval);
        setUploadProgress(90);
      } else {
        setUploadProgress(Math.floor(progress));
      }
    }, 200);
    return interval;
  };

  // Submit form
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.image.trim()) {
      setMessage({ type: 'error', text: 'لطفاً آدرس تصویر را وارد کنید یا یک تصویر آپلود کنید' });
      return;
    }

    if (!formData.link.trim()) {
      setMessage({ type: 'error', text: 'لطفاً لینک را وارد کنید' });
      return;
    }

    setSubmitLoading(true);
    setMessage(null);

    try {
      let url = '/api/slider';
      let method = 'POST';
      
      if (editingItem) {
        url = `/api/slider/${editingItem.id}`;
        method = 'PUT';
      }
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          image: formData.image.trim(),
          link: formData.link.trim()
        }),
      });

      const result = await response.json();

      if (response.ok) {
        setMessage({ 
          type: 'success', 
          text: editingItem ? 'اسلایدر با موفقیت ویرایش شد' : 'اسلایدر با موفقیت ایجاد شد' 
        });
        fetchSliders();
        setTimeout(closeModal, 1500);
      } else {
        setMessage({ 
          type: 'error', 
          text: result.error || result.message || 'خطا در ذخیره اسلایدر' 
        });
      }
    } catch (error) {
      console.error('Error saving slider:', error);
      setMessage({ type: 'error', text: 'خطا در ارتباط با سرور' });
    } finally {
      setSubmitLoading(false);
    }
  };

  // Delete slider
  const handleDelete = async (id: string) => {
    setDeleteConfirm(id);
  };

  const confirmDelete = async () => {
    if (!deleteConfirm) return;

    try {
      const response = await fetch(`/api/slider/${deleteConfirm}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setMessage({ type: 'success', text: 'اسلایدر با موفقیت حذف شد' });
        fetchSliders();
      } else {
        const result = await response.json();
        setMessage({ type: 'error', text: result.error || 'خطا در حذف اسلایدر' });
      }
    } catch (error) {
      console.error('Error deleting slider:', error);
      setMessage({ type: 'error', text: 'خطا در ارتباط با سرور' });
    } finally {
      setDeleteConfirm(null);
    }
  };

  // Move slider
  const moveSlider = (id: string, direction: 'up' | 'down') => {
    const currentIndex = sliders.findIndex(s => s.id === id);
    if (
      (direction === 'up' && currentIndex === 0) ||
      (direction === 'down' && currentIndex === sliders.length - 1)
    ) {
      return;
    }

    const newIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
    const newSliders = [...sliders];
    const temp = newSliders[currentIndex];
    newSliders[currentIndex] = newSliders[newIndex];
    newSliders[newIndex] = temp;

    setSliders(newSliders);
    setMessage({ type: 'success', text: 'ترتیب اسلایدرها تغییر کرد' });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-12 w-12 animate-spin text-blue-600" />
          <p className="text-gray-600">در حال بارگذاری اسلایدرها...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">مدیریت اسلایدر</h1>
          <p className="text-gray-500 mt-1">مدیریت تصاویر اسلایدر اصلی سایت</p>
        </div>
        <button
          onClick={() => openModal()}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="h-5 w-5" />
          افزودن اسلایدر جدید
        </button>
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

      {/* Delete Confirmation */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-2">حذف اسلایدر</h3>
            <p className="text-gray-600 mb-6">
              آیا از حذف این اسلایدر مطمئن هستید؟ این عمل قابل بازگشت نیست.
            </p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                انصراف
              </button>
              <button
                onClick={confirmDelete}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                حذف
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Sliders Grid */}
      {sliders.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm p-12 text-center border border-gray-100">
          <ImageIcon className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">هیچ اسلایدری وجود ندارد</h3>
          <p className="text-gray-500 mb-4">برای شروع، اولین اسلایدر خود را اضافه کنید</p>
          <button
            onClick={() => openModal()}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors inline-flex items-center gap-2"
          >
            <Plus className="h-5 w-5" />
            افزودن اسلایدر جدید
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6">
          {sliders.map((item, index) => (
            <div
              key={item.id}
              className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 hover:shadow-md transition-all"
            >
              <div className="flex flex-col md:flex-row gap-4">
                {/* Image */}
                <div className="md:w-48 h-32 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0 relative">
                  <img
                    src={item.image}
                    alt={`اسلایدر ${index + 1}`}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = 'https://via.placeholder.com/1200x400/cccccc/ffffff?text=No+Image';
                    }}
                  />
                  <div className="absolute top-2 left-2 bg-black/60 text-white text-xs px-2 py-1 rounded">
                    #{index + 1}
                  </div>
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-gray-500">شناسه:</span>
                        <code className="text-xs bg-gray-100 px-2 py-1 rounded text-gray-600">
                          {item.id}
                        </code>
                      </div>
                      <div className="flex items-center gap-2">
                        <LinkIcon className="h-4 w-4 text-gray-400" />
                        <a 
                          href={item.link} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-sm text-blue-600 hover:underline"
                        >
                          {item.link}
                        </a>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-500">
                        <ImageIcon className="h-4 w-4" />
                        <span className="truncate max-w-[200px]">{item.image}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex md:flex-col items-center gap-2 md:justify-center flex-shrink-0">
                  <button
                    onClick={() => moveSlider(item.id, 'up')}
                    className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors disabled:opacity-50"
                    disabled={index === 0}
                    title="انتقال به بالا"
                  >
                    <ArrowUp className="h-5 w-5" />
                  </button>
                  <button
                    onClick={() => moveSlider(item.id, 'down')}
                    className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors disabled:opacity-50"
                    disabled={index === sliders.length - 1}
                    title="انتقال به پایین"
                  >
                    <ArrowDown className="h-5 w-5" />
                  </button>
                  <button
                    onClick={() => openModal(item)}
                    className="p-2 text-gray-500 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                    title="ویرایش"
                  >
                    <Edit2 className="h-5 w-5" />
                  </button>
                  <button
                    onClick={() => handleDelete(item.id)}
                    className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    title="حذف"
                  >
                    <Trash2 className="h-5 w-5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create/Edit Modal with File Upload */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 p-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-900">
                {editingItem ? 'ویرایش اسلایدر' : 'افزودن اسلایدر جدید'}
              </h2>
              <button
                onClick={closeModal}
                className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="h-6 w-6 text-gray-500" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {/* Image Upload Area */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  تصویر اسلایدر <span className="text-red-500">*</span>
                </label>
                
                {/* Upload Button */}
                <div className="mb-3">
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileUpload}
                    accept="image/*"
                    className="hidden"
                    id="file-upload"
                  />
                  <label
                    htmlFor="file-upload"
                    className="inline-flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors cursor-pointer"
                  >
                    <Upload className="h-5 w-5" />
                    آپلود تصویر
                  </label>
                  <span className="mr-3 text-sm text-gray-500">
                    یا آدرس تصویر را وارد کنید
                  </span>
                </div>

                {/* Upload Progress */}
                {uploading && (
                  <div className="mb-3">
                    <div className="flex items-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
                      <span className="text-sm text-gray-600">در حال آپلود...</span>
                      <span className="text-sm text-gray-500">{uploadProgress}%</span>
                    </div>
                    <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden mt-1">
                      <div 
                        className="h-full bg-blue-600 transition-all duration-300"
                        style={{ width: `${uploadProgress}%` }}
                      />
                    </div>
                  </div>
                )}

                {/* Image URL Input */}
                <div className="relative">
                  <input
                    type="text"
                    name="image"
                    value={formData.image}
                    onChange={handleInputChange}
                    placeholder="/Sliders/your-image.jpg"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    dir="ltr"
                  />
                  <FileImage className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
                </div>
                <p className="mt-1 text-xs text-gray-500">
                  می‌توانید با کلیک روی دکمه آپلود، تصویر را از کامپیوتر خود انتخاب کنید یا آدرس آن را به صورت دستی وارد کنید
                </p>

                {/* Image Preview */}
                {imagePreview && (
                  <div className="mt-3 w-full h-48 rounded-lg overflow-hidden bg-gray-100 border border-gray-200 relative">
                    <img
                      src={imagePreview}
                      alt="پیش‌نمایش"
                      className="w-full h-full object-contain"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = 'https://via.placeholder.com/1200x400/cccccc/ffffff?text=Invalid+URL';
                      }}
                    />
                    <div className="absolute bottom-2 right-2 bg-black/60 text-white text-xs px-2 py-1 rounded">
                      پیش‌نمایش
                    </div>
                  </div>
                )}
              </div>

              {/* Link */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  لینک <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="link"
                  value={formData.link}
                  onChange={handleInputChange}
                  placeholder="/products"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  dir="ltr"
                />
                <p className="mt-1 text-xs text-gray-500">
                  لینکی که کاربر با کلیک روی اسلایدر به آن هدایت می‌شود
                </p>
              </div>

              {/* Form Message */}
              {message && (
                <div className={`p-3 rounded-lg text-sm ${
                  message.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
                }`}>
                  {message.text}
                </div>
              )}

              {/* Buttons */}
              <div className="flex gap-3 pt-4 border-t border-gray-200">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  disabled={submitLoading || uploading}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {submitLoading ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" />
                      در حال ذخیره...
                    </>
                  ) : (
                    <>
                      <Save className="h-5 w-5" />
                      {editingItem ? 'ذخیره تغییرات' : 'ایجاد اسلایدر'}
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}