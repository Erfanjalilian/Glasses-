import Link from "next/link";

export default function ProductNotFound() {
  return (
    <div dir="rtl" className="min-h-[70vh] bg-gray-50 flex items-center justify-center px-4">
      <div className="text-center">
        <div className="mb-6">
          <svg
            className="w-32 h-32 mx-auto text-gray-300"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        </div>
        <h1 className="text-3xl font-bold text-gray-800 mb-3">
          محصول یافت نشد
        </h1>
        <p className="text-gray-500 mb-6">
          متاسفانه محصولی با این شناسه وجود ندارد.
        </p>
        <Link
          href="/products"
          className="inline-flex items-center gap-2 bg-teal-600 text-white px-6 py-3 rounded-xl font-medium hover:bg-teal-700 transition"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          بازگشت به محصولات
        </Link>
      </div>
    </div>
  );
}