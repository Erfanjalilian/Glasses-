import {
  readProducts,
  type Product,
  getProductBrand,
  getProductCategoryTitle,
  getProductImage,
  hasDiscount,
} from "../api/products/products-data";
import Image from "next/image";
import Link from "next/link";
import FilterSidebar from "./FilterSidebar";
import Footer from "../components/Footer";
import MobileFilterDrawer from "@/app/components/MobileFilterDrawer";

type Props = {
  searchParams?: Promise<{ [key: string]: string | string[] | undefined }>;
};

function formatPrice(value: number) {
  // Toman → Rial (ذخیره‌سازی به تومان، نمایش به ریال)
  return Math.round(value * 10).toLocaleString("fa-IR");
}

export default async function Page({ searchParams }: Props) {
  // Await the searchParams Promise (Next.js 15+ requirement)
  const params = await searchParams;
  
  // Extract params (handle both string and array cases)
  const categoryParam = params?.category 
    ? Array.isArray(params.category) 
      ? params.category[0] 
      : params.category
    : undefined;
    
  const brandParam = params?.brand
    ? Array.isArray(params.brand)
      ? params.brand[0]
      : params.brand
    : undefined;

  const allProducts = await readProducts();

  const categories = Array.from(
    new Set(
      allProducts
        .map((product) => getProductCategoryTitle(product))
        .filter((title) => title.length > 0)
    )
  );

  const brands = Array.from(
    new Set(
      allProducts
        .map((product) => getProductBrand(product))
        .filter((brand) => brand.length > 0)
    )
  ).sort();

  let products = allProducts;
  if (categoryParam) {
    products = products.filter(
      (product) => getProductCategoryTitle(product) === categoryParam
    );
  }
  if (brandParam) {
    products = products.filter(
      (product) =>
        getProductBrand(product).toLowerCase() === brandParam.toLowerCase()
    );
  }

  const activeCategoryLabel = categoryParam || null;
  const activeBrand = brandParam || null;
  const hasActiveFilters = !!(categoryParam || brandParam);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-6 md:py-10">
        
        {/* Mobile Filter Button & Active Filters Bar */}
        <div className="lg:hidden mb-4 space-y-3">
          <MobileFilterDrawer categories={categories} brands={brands} />
          
          {/* Active filters indicator */}
          {hasActiveFilters && (
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm bg-white p-3 rounded-lg border border-gray-200">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-gray-600">فیلترهای فعال:</span>
                {activeCategoryLabel && (
                  <span className="bg-teal-100 text-teal-800 px-3 py-1 rounded-full text-xs">
                    {activeCategoryLabel}
                  </span>
                )}
                {activeBrand && (
                  <span className="bg-teal-100 text-teal-800 px-3 py-1 rounded-full text-xs">
                    {activeBrand}
                  </span>
                )}
              </div>
              <Link 
                href="/products" 
                className="text-red-500 hover:text-red-700 text-xs font-medium"
              >
                حذف همه
              </Link>
            </div>
          )}
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Desktop Sidebar - Hidden on mobile */}
          <aside className="hidden lg:block lg:w-80 flex-shrink-0">
            <FilterSidebar categories={categories} brands={brands} />
          </aside>

          {/* Main Content */}
          <main className="flex-1">
            {/* Results count and desktop clear link */}
            <div className="mb-4 flex justify-between items-center">
              <p className="text-gray-600 text-sm">
                {products.length} محصول یافت شد
              </p>
              <div className="flex items-center gap-4">
                {activeCategoryLabel && (
                  <p className="text-teal-700 text-sm hidden lg:block">
                    {activeCategoryLabel}
                  </p>
                )}
                {hasActiveFilters && (
                  <Link
                    href="/products"
                    className="text-red-500 hover:text-red-700 text-xs font-medium hidden lg:inline"
                  >
                    حذف همه فیلترها
                  </Link>
                )}
              </div>
            </div>

            {/* Product Grid - 2 columns on mobile, 3 on desktop */}
            {products.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-6">
                {products.map((product) => (
                  <Link href={`/products/${product.id}`} key={product.id}>
                    <article className="bg-white rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 cursor-pointer group">
                      <div className="relative aspect-square bg-gray-100">
                        <Image
                          src={getProductImage(product)}
                          alt={product.title}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        {hasDiscount(product) && (
                          <div className="absolute top-2 right-2 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full">
                            {Math.round(
                              ((product.primary_price - product.price) / product.primary_price) * 100
                            )}
                            ٪ تخفیف
                          </div>
                        )}
                      </div>
                      <div className="p-3 md:p-4">
                        <h3 className="text-sm md:text-base font-semibold text-gray-800 line-clamp-2">
                          {product.title}
                        </h3>
                        <p className="text-xs text-gray-500 mt-1">{getProductBrand(product)}</p>
                        <div className="mt-2 flex items-center gap-2 flex-wrap">
                          {hasDiscount(product) ? (
                            <>
                              <span className="text-teal-700 font-bold text-sm md:text-base">
                                {formatPrice(product.price)} ریال
                              </span>
                              <span className="text-gray-400 text-xs line-through">
                                {formatPrice(product.primary_price)} ریال
                              </span>
                            </>
                          ) : (
                            <span className="text-teal-700 font-bold text-sm md:text-base">
                              {formatPrice(product.price)} ریال
                            </span>
                          )}
                        </div>
                      </div>
                    </article>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="text-center py-16 bg-white rounded-xl">
                <svg className="w-20 h-20 mx-auto text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <h3 className="text-xl font-semibold text-gray-700 mb-2">محصولی یافت نشد</h3>
                <p className="text-gray-500">لطفا فیلترهای دیگری را انتخاب کنید</p>
                <Link href="/products" className="inline-block mt-4 text-teal-600 hover:text-teal-700">
                  حذف همه فیلترها
                </Link>
              </div>
            )}
          </main>
        </div>
      </div>

      <Footer />
    </div>
  );
}