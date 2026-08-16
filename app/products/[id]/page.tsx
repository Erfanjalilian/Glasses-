import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import ProductActions from "./ProductActions";
import {
  readProducts,
  type Product,
  getProductBrand,
  getProductCategoryTitle,
  getProductImage,
  hasDiscount,
} from "@/app/api/products/products-data";

type Props = {
  params: Promise<{ id: string }>;
};

// Toman → Rial formatter (ذخیره‌سازی به تومان، نمایش به ریال)
function formatPrice(value: number) {
  return Math.round(value * 10).toLocaleString("fa-IR");
}

export default async function ProductDetailPage({ params }: Props) {
  const { id } = await params;
  
  const allProducts = await readProducts();
  const product = allProducts.find((p) => String(p.id) === id);

  if (!product) {
    notFound();
  }

  const productBrand = getProductBrand(product);
  const relatedProducts = allProducts
    .filter(
      (p) =>
        getProductCategoryTitle(p) === getProductCategoryTitle(product) &&
        p.id !== product.id
    )
    .slice(0, 4);

  const savings = hasDiscount(product)
    ? product.primary_price - product.price
    : 0;

  return (
    <div dir="rtl" className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-6 md:py-10">
        
        {/* Breadcrumb */}
        <nav className="mb-6 text-sm">
          <ol className="flex items-center gap-2 text-gray-500 flex-wrap">
            <li>
              <Link href="/" className="hover:text-teal-600 transition">خانه</Link>
            </li>
            <li>
              <span className="mx-1">/</span>
            </li>
            <li>
              <Link href="/products" className="hover:text-teal-600 transition">محصولات</Link>
            </li>
            <li>
              <span className="mx-1">/</span>
            </li>
            <li className="text-gray-800 font-medium line-clamp-1">
              {product.title}
            </li>
          </ol>
        </nav>

        {/* Product Main Section */}
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 p-4 md:p-8">
            
            {/* Product Images Section */}
            <div className="space-y-4">
              <div className="relative aspect-square bg-gray-100 rounded-2xl overflow-hidden">
                <Image
                  src={getProductImage(product)}
                  alt={product.title}
                  fill
                  className="object-cover"
                  priority
                  sizes="(max-width: 768px) 100vw, 50vw"
                />
                {hasDiscount(product) && (
                  <div className="absolute top-4 right-4 bg-red-500 text-white text-sm font-bold px-3 py-1.5 rounded-full">
                    {Math.round(
                      ((product.primary_price - product.price) / product.primary_price) * 100
                    )}
                    ٪ تخفیف
                  </div>
                )}
              </div>
            </div>

            {/* Product Info Section */}
            <div className="space-y-6">
              {/* Brand */}
              {productBrand ? (
                <div>
                  <Link
                    href={`/products?brand=${encodeURIComponent(productBrand)}`}
                    className="inline-block text-teal-600 hover:text-teal-700 font-medium text-sm bg-teal-50 px-3 py-1 rounded-full"
                  >
                    {productBrand}
                  </Link>
                </div>
              ) : null}

              {/* Title */}
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
                {product.title}
              </h1>

              {/* Price Section */}
              <div className="border-t border-b border-gray-100 py-4">
                {hasDiscount(product) ? (
                  <div className="space-y-2">
                    <div className="flex items-center gap-3 flex-wrap">
                      <span className="text-3xl font-bold text-teal-600">
                        {formatPrice(product.price)} ریال
                      </span>
                      <span className="text-lg text-gray-400 line-through">
                        {formatPrice(product.primary_price)} ریال
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-green-600 bg-green-50 text-sm px-2 py-1 rounded-full">
                        صرفه‌جویی {formatPrice(savings)} ریال
                      </span>
                    </div>
                  </div>
                ) : (
                  <span className="text-3xl font-bold text-teal-600">
                    {formatPrice(product.price)} ریال
                  </span>
                )}
              </div>

              {/* Product Actions */}
              <ProductActions product={product} />

              {/* Key Features */}
              <div className="space-y-3 bg-gray-50 p-4 rounded-xl">
                <h3 className="font-semibold text-gray-900">ویژگی‌های محصول:</h3>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li className="flex items-center gap-2">
                    <svg className="w-5 h-5 text-teal-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    <span>فریم با کیفیت و مقاوم</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <svg className="w-5 h-5 text-teal-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    <span>عدسی‌های ضد خش و UV</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <svg className="w-5 h-5 text-teal-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    <span>گارانتی اصالت کالا</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <svg className="w-5 h-5 text-teal-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    <span>ارسال رایگان برای سفارشات بالای ۵ میلیون ریال</span>
                  </li>
                </ul>
              </div>

              {/* Stock Status */}
              <div className="flex items-center gap-2 text-sm">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-green-700">موجود در انبار</span>
              </div>
            </div>
          </div>
        </div>

        {/* Product Description Section */}
        <div className="mt-8 bg-white rounded-2xl shadow-sm p-6 md:p-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4">توضیحات محصول</h2>
          <div className="prose prose-sm max-w-none text-gray-600 space-y-3">
            <p>
              {product.title} با طراحی مدرن و شیک، انتخابی عالی برای افرادی است که به دنبال استایل و کیفیت هستند.
              این محصول با دقت بالا و استفاده از بهترین مواد اولیه ساخته شده است.
            </p>
            <p>
              فریم این عینک از جنس {productBrand || "این برند"} با کیفیت بالا ساخته شده که هم سبک است و هم مقاوم.
              عدسی‌های آن نیز دارای پوشش ضد خش و محافظت در برابر اشعه‌های مضر UV می‌باشند.
            </p>
            <p>
              این محصول مناسب استفاده روزمره، مهمانی‌ها و محیط‌های کاری می‌باشد و به راحتی با انواع استایل‌ها هماهنگ می‌شود.
            </p>
          </div>
        </div>

        {/* Related Products Section */}
        {relatedProducts.length > 0 && (
          <div className="mt-8">
            <h2 className="text-xl font-bold text-gray-900 mb-4">محصولات مشابه</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-6">
              {relatedProducts.map((relatedProduct) => (
                <Link href={`/products/${relatedProduct.id}`} key={relatedProduct.id}>
                  <article className="bg-white rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 group">
                    <div className="relative aspect-square bg-gray-100">
                      <Image
                        src={getProductImage(relatedProduct)}
                        alt={relatedProduct.title}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      {hasDiscount(relatedProduct) && (
                        <div className="absolute top-2 right-2 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full">
                          {Math.round(
                            ((relatedProduct.primary_price - relatedProduct.price) / relatedProduct.primary_price) * 100
                          )}%
                        </div>
                      )}
                    </div>
                    <div className="p-3">
                      <h3 className="text-sm font-semibold text-gray-800 line-clamp-2">
                        {relatedProduct.title}
                      </h3>
                      <div className="mt-2">
                        {hasDiscount(relatedProduct) ? (
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-teal-700 font-bold text-sm">
                              {formatPrice(relatedProduct.price)} ریال
                            </span>
                            <span className="text-gray-400 text-xs line-through">
                              {formatPrice(relatedProduct.primary_price)}
                            </span>
                          </div>
                        ) : (
                          <span className="text-teal-700 font-bold text-sm">
                            {formatPrice(relatedProduct.price)} ریال
                          </span>
                        )}
                      </div>
                    </div>
                  </article>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}