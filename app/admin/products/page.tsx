'use client';

import { useState, useEffect, useRef } from 'react';
import {
  Plus,
  Trash2,
  Edit2,
  Eye,
  Loader2,
  X,
  AlertCircle,
  CheckCircle,
  Search,
  Package,
  Image as ImageIcon,
  ChevronLeft,
  ChevronRight,
  Save,
  Upload,
  FileImage
} from 'lucide-react';

interface ProductPhoto {
  id: number;
  original: string;
  xs: string;
  sm: string;
  md: string;
  lg: string;
}

interface Attribute {
  id: number;
  unit: string;
  type: { name: string; value: number; description: null };
  title: string;
  value: string;
  selected_values: null;
  required: boolean;
}

interface AttributeGroup {
  title: string;
  attributes: Attribute[];
}

interface Product {
  id: number;
  title: string;
  price: number;
  primary_price: number;
  inventory: number;
  description: string;
  photo: ProductPhoto;
  photos: ProductPhoto[];
  category: {
    id: number;
    title: string;
    parent: any;
  } | null;
  category_list: { id: number; title: string; slug: string }[];
  attribute_groups: AttributeGroup[];
  vendor: any;
  status: { name: string; value: number; description: null };
  created_at: string;
  updated_at: string;
  is_available: boolean;
  is_saleable: boolean;
  rating?: number;
  review_count?: number;
}

export default function ProductManagementPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalProducts, setTotalProducts] = useState(0);
  const itemsPerPage = 20;

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Form data
  const [formData, setFormData] = useState({
    title: '',
    price: 0,
    primary_price: 0,
    inventory: 0,
    description: '',
    image: '',
    category: '',
    brand: '',
    is_available: true,
    is_saleable: true
  });

  // Fetch products
  useEffect(() => {
    fetchProducts();
  }, [currentPage]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/products?page=${currentPage}&limit=${itemsPerPage}`);
      const result = await response.json();
      
      if (result.products && Array.isArray(result.products)) {
        setProducts(result.products);
        setTotalPages(result.totalPages || 1);
        setTotalProducts(result.total || 0);
      } else if (Array.isArray(result)) {
        setProducts(result);
        setTotalPages(1);
        setTotalProducts(result.length);
      } else {
        setProducts([]);
      }
    } catch (error) {
      console.error('Error fetching products:', error);
      setMessage({ type: 'error', text: 'خطا در دریافت محصولات' });
    } finally {
      setLoading(false);
    }
  };

  // Search products
  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      fetchProducts();
      return;
    }

    try {
      setLoading(true);
      const response = await fetch(`/api/products?search=${encodeURIComponent(searchQuery)}`);
      const result = await response.json();
      
      if (result.products && Array.isArray(result.products)) {
        setProducts(result.products);
      } else if (Array.isArray(result)) {
        setProducts(result);
      } else {
        setProducts([]);
      }
    } catch (error) {
      console.error('Error searching products:', error);
      setMessage({ type: 'error', text: 'خطا در جستجوی محصولات' });
    } finally {
      setLoading(false);
    }
  };

  // Open modal for create/edit
  const openModal = (product?: Product) => {
    if (product) {
      setEditingProduct(product);
      // Extract brand from attributes
      const brandAttr = product.attribute_groups
        ?.flatMap(group => group.attributes)
        .find(attr => attr.title === 'برند' || attr.title === 'brand');
      
      setFormData({
        title: product.title || '',
        price: product.price || 0,
        primary_price: product.primary_price || product.price || 0,
        inventory: product.inventory || 0,
        description: product.description || '',
        image: product.photo?.md || product.photo?.sm || product.photo?.original || '',
        category: product.category?.title || '',
        brand: brandAttr?.value || '',
        is_available: product.is_available !== undefined ? product.is_available : true,
        is_saleable: product.is_saleable !== undefined ? product.is_saleable : true
      });
    } else {
      setEditingProduct(null);
      setFormData({
        title: '',
        price: 0,
        primary_price: 0,
        inventory: 0,
        description: '',
        image: '',
        category: '',
        brand: '',
        is_available: true,
        is_saleable: true
      });
    }
    setIsModalOpen(true);
    setMessage(null);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingProduct(null);
    setFormData({
      title: '',
      price: 0,
      primary_price: 0,
      inventory: 0,
      description: '',
      image: '',
      category: '',
      brand: '',
      is_available: true,
      is_saleable: true
    });
    setUploadProgress(0);
  };

  // Handle form input changes
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    
    if (type === 'checkbox') {
      setFormData(prev => ({ ...prev, [name]: checked }));
    } else if (type === 'number') {
      setFormData(prev => ({ ...prev, [name]: parseFloat(value) || 0 }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  // Handle file upload
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/jpg'];
    if (!validTypes.includes(file.type)) {
      setMessage({ type: 'error', text: 'فرمت فایل پشتیبانی نمی‌شود. فقط تصاویر مجاز هستند.' });
      return;
    }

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
        setFormData(prev => ({ ...prev, image: result.data.url }));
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
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  // Submit form
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate
    if (!formData.title.trim()) {
      setMessage({ type: 'error', text: 'لطفاً عنوان محصول را وارد کنید' });
      return;
    }

    if (!formData.image.trim()) {
      setMessage({ type: 'error', text: 'لطفاً تصویر محصول را وارد کنید یا آپلود کنید' });
      return;
    }

    if (formData.price <= 0) {
      setMessage({ type: 'error', text: 'لطفاً قیمت معتبر وارد کنید' });
      return;
    }

    setSubmitLoading(true);
    setMessage(null);

    try {
      // Prepare product data
      const productData = {
        title: formData.title,
        price: formData.price,
        primary_price: formData.primary_price || formData.price,
        inventory: formData.inventory,
        description: formData.description,
        imageUrl: formData.image,
        category: formData.category ? { id: 1, title: formData.category, parent: null } : null,
        attribute_groups: formData.brand ? [
          {
            title: 'ویژگی‌ها',
            attributes: [
              {
                id: 1,
                unit: '',
                type: { name: 'متن', value: 1, description: null },
                title: 'برند',
                value: formData.brand,
                selected_values: null,
                required: true
              }
            ]
          }
        ] : [],
        is_available: formData.is_available,
        is_saleable: formData.is_saleable
      };

      let url = '/api/products';
      let method = 'POST';
      
      if (editingProduct) {
        url = `/api/products/${editingProduct.id}`;
        method = 'PUT';
      }
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(productData),
      });

      const result = await response.json();

      if (response.ok) {
        setMessage({ 
          type: 'success', 
          text: editingProduct ? 'محصول با موفقیت ویرایش شد' : 'محصول با موفقیت ایجاد شد' 
        });
        fetchProducts();
        setTimeout(closeModal, 1500);
      } else {
        setMessage({ 
          type: 'error', 
          text: result.error || result.message || 'خطا در ذخیره محصول' 
        });
      }
    } catch (error) {
      console.error('Error saving product:', error);
      setMessage({ type: 'error', text: 'خطا در ارتباط با سرور' });
    } finally {
      setSubmitLoading(false);
    }
  };

  // Delete product
  const handleDelete = async (id: number) => {
    setDeleteConfirm(id);
  };

  const confirmDelete = async () => {
    if (!deleteConfirm) return;

    try {
      const response = await fetch(`/api/products/${deleteConfirm}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setMessage({ type: 'success', text: 'محصول با موفقیت حذف شد' });
        fetchProducts();
      } else {
        const result = await response.json();
        setMessage({ type: 'error', text: result.error || 'خطا در حذف محصول' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'خطا در ارتباط با سرور' });
    } finally {
      setDeleteConfirm(null);
    }
  };

  // Format price (Toman → Rial for display)
  const formatPrice = (price: number) => {
    return Math.round(price * 10).toLocaleString('fa-IR') + ' ریال';
  };

  // Format date
  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('fa-IR');
  };

  // Get brand from attributes
  const getBrand = (product: Product) => {
    const brandAttr = product.attribute_groups
      ?.flatMap(group => group.attributes)
      .find(attr => attr.title === 'برند' || attr.title === 'brand');
    return brandAttr?.value || '';
  };

  // Get image
  const getImage = (product: Product) => {
    return product.photo?.md || 
           product.photo?.sm || 
           product.photo?.original || 
           '/Images/product-placeholder.jpg';
  };

  if (loading && products.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-12 w-12 animate-spin text-blue-600" />
          <p className="text-gray-600">در حال بارگذاری محصولات...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">مدیریت محصولات</h1>
          <p className="text-gray-500 mt-1">
            {totalProducts > 0 ? `تعداد کل محصولات: ${totalProducts}` : 'هیچ محصولی یافت نشد'}
          </p>
        </div>
        <button
          onClick={() => openModal()}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="h-5 w-5" />
          افزودن محصول جدید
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
            <h3 className="text-lg font-bold text-gray-900 mb-2">حذف محصول</h3>
            <p className="text-gray-600 mb-6">
              آیا از حذف این محصول مطمئن هستید؟ این عمل قابل بازگشت نیست.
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

      {/* Search */}
      <div className="flex gap-3">
        <div className="flex-1 relative">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            placeholder="جستجوی محصولات..."
            className="w-full px-4 py-2 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <Search className="absolute right-3 top-2.5 h-5 w-5 text-gray-400" />
        </div>
        <button
          onClick={handleSearch}
          className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
        >
          جستجو
        </button>
        <button
          onClick={() => {
            setSearchQuery('');
            fetchProducts();
          }}
          className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
        >
          پاک کردن
        </button>
      </div>

      {/* Products Grid */}
      {products.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm p-12 text-center border border-gray-100">
          <Package className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">هیچ محصولی وجود ندارد</h3>
          <p className="text-gray-500 mb-4">برای شروع، اولین محصول خود را اضافه کنید</p>
          <button
            onClick={() => openModal()}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors inline-flex items-center gap-2"
          >
            <Plus className="h-5 w-5" />
            افزودن محصول جدید
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4">
            {products.map((product) => (
              <div
                key={product.id}
                className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 hover:shadow-md transition-all"
              >
                <div className="flex flex-col sm:flex-row gap-4">
                  {/* Image */}
                  <div className="sm:w-24 h-24 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                    <img
                      src={getImage(product)}
                      alt={product.title}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = '/Images/product-placeholder.jpg';
                      }}
                    />
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                      <div>
                        <h3 className="font-semibold text-gray-900 truncate">
                          {product.title}
                        </h3>
                        <div className="flex flex-wrap items-center gap-3 mt-1 text-sm text-gray-500">
                          <span>شناسه: {product.id}</span>
                          <span>•</span>
                          <span>دسته: {product.category?.title || 'بدون دسته'}</span>
                          {getBrand(product) && (
                            <>
                              <span>•</span>
                              <span>برند: {getBrand(product)}</span>
                            </>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <span className={`px-2 py-1 rounded-full text-xs ${
                          product.is_available && product.is_saleable
                            ? 'bg-green-100 text-green-700'
                            : 'bg-red-100 text-red-700'
                        }`}>
                          {product.is_available && product.is_saleable ? 'موجود' : 'ناموجود'}
                        </span>
                        {product.rating && product.rating > 0 && (
                          <span className="text-sm text-yellow-600">
                            ⭐ {product.rating.toFixed(1)}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-4 mt-2">
                      <div>
                        <span className="text-sm text-gray-500">قیمت: </span>
                        <span className="font-medium text-gray-900">
                          {formatPrice(product.primary_price || product.price)}
                        </span>
                        {product.price < product.primary_price && (
                          <span className="text-sm text-red-500 line-through mr-2">
                            {formatPrice(product.price)}
                          </span>
                        )}
                      </div>
                      <div>
                        <span className="text-sm text-gray-500">موجودی: </span>
                        <span className="font-medium text-gray-900">
                          {product.inventory}
                        </span>
                      </div>
                      <div className="text-sm text-gray-400">
                        {formatDate(product.created_at)}
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex sm:flex-col items-center gap-2 flex-shrink-0">
                    <button
                      onClick={() => openModal(product)}
                      className="p-2 text-gray-500 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                      title="ویرایش"
                    >
                      <Edit2 className="h-5 w-5" />
                    </button>
                    <a
                      href={`/products/${product.id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      title="مشاهده در سایت"
                    >
                      <Eye className="h-5 w-5" />
                    </a>
                    <button
                      onClick={() => handleDelete(product.id)}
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

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-6">
              <button
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <span className="px-4 py-2 text-sm text-gray-700">
                صفحه {currentPage} از {totalPages}
              </span>
              <button
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          )}
        </>
      )}

      {/* Create/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 p-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-900">
                {editingProduct ? 'ویرایش محصول' : 'افزودن محصول جدید'}
              </h2>
              <button
                onClick={closeModal}
                className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="h-6 w-6 text-gray-500" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {/* Title */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  عنوان محصول <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  placeholder="عنوان محصول را وارد کنید"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              {/* Image */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  تصویر محصول <span className="text-red-500">*</span>
                </label>
                <div className="mb-3">
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileUpload}
                    accept="image/*"
                    className="hidden"
                    id="product-file-upload"
                  />
                  <label
                    htmlFor="product-file-upload"
                    className="inline-flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors cursor-pointer"
                  >
                    <Upload className="h-5 w-5" />
                    آپلود تصویر
                  </label>
                  <span className="mr-3 text-sm text-gray-500">
                    یا آدرس تصویر را وارد کنید
                  </span>
                </div>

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

                <input
                  type="text"
                  name="image"
                  value={formData.image}
                  onChange={handleInputChange}
                  placeholder="/Products/your-image.jpg"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  dir="ltr"
                />
                {formData.image && (
                  <div className="mt-2 w-full h-32 rounded-lg overflow-hidden bg-gray-100 border border-gray-200">
                    <img
                      src={formData.image}
                      alt="پیش‌نمایش"
                      className="w-full h-full object-contain"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = 'https://via.placeholder.com/300x300/cccccc/ffffff?text=Invalid+URL';
                      }}
                    />
                  </div>
                )}
              </div>

              {/* Price & Inventory */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    قیمت <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    name="price"
                    value={formData.price}
                    onChange={handleInputChange}
                    placeholder="۰"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    dir="ltr"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    قیمت اصلی
                  </label>
                  <input
                    type="number"
                    name="primary_price"
                    value={formData.primary_price}
                    onChange={handleInputChange}
                    placeholder="۰"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    dir="ltr"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    موجودی <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    name="inventory"
                    value={formData.inventory}
                    onChange={handleInputChange}
                    placeholder="۰"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    dir="ltr"
                  />
                </div>
              </div>

              {/* Category & Brand */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    دسته‌بندی
                  </label>
                  <input
                    type="text"
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                    placeholder="دسته‌بندی محصول"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    برند
                  </label>
                  <input
                    type="text"
                    name="brand"
                    value={formData.brand}
                    onChange={handleInputChange}
                    placeholder="برند محصول"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  توضیحات
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  rows={3}
                  placeholder="توضیحات کامل محصول"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                />
              </div>

              {/* Status */}
              <div className="flex flex-wrap items-center gap-6">
                <label className="flex items-center gap-2 text-sm text-gray-700">
                  <input
                    type="checkbox"
                    name="is_available"
                    checked={formData.is_available}
                    onChange={handleInputChange}
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  موجود در انبار
                </label>
                <label className="flex items-center gap-2 text-sm text-gray-700">
                  <input
                    type="checkbox"
                    name="is_saleable"
                    checked={formData.is_saleable}
                    onChange={handleInputChange}
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  قابل فروش
                </label>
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
                      {editingProduct ? 'ذخیره تغییرات' : 'ایجاد محصول'}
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