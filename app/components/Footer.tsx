import Link from "next/link";
import { Shield } from "lucide-react";

export default function Footer() {
  return (
    <footer dir="rtl" className="bg-gray-900 text-white py-12">
      <div className="mx-auto w-[95%]">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          
          {/* About Section */}
          <div>
            <h3 className="text-lg font-bold mb-4">درباره ما</h3>
            <p className="text-gray-400 text-sm leading-6">
              فروشگاه آنلاین ما بهترین کیفیت عینک های آفتابی و طبی را با قیمت رقابتی ارائه می‌دهد.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-lg font-bold mb-4">لینک های سریع</h3>
            <ul className="text-gray-400 text-sm space-y-2">
              <li>
                <Link href="/" className="hover:text-white transition">
                  صفحه اصلی
                </Link>
              </li>
              <li>
                <Link href="/products" className="hover:text-white transition">
                  محصولات
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-white transition">
                  درباره
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white transition">
                  تماس با ما
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer Support */}
          <div>
            <h3 className="text-lg font-bold mb-4">پشتیبانی مشتریان</h3>
            <ul className="text-gray-400 text-sm space-y-2">
              <li>
                <Link href="/shipping" className="hover:text-white transition">
                  حمل و نقل
                </Link>
              </li>
              <li>
                <Link href="/returns" className="hover:text-white transition">
                  برگرداندن کالا
                </Link>
              </li>
              <li>
                <Link href="/faq" className="hover:text-white transition">
                  سوالات متداول
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-white transition">
                  حریم خصوصی
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Info + Enamad */}
          <div>
            <h3 className="text-lg font-bold mb-4">تماس با ما</h3>

            <div className="text-gray-400 text-sm space-y-3">
              <div>
                <p className="font-semibold text-white">شماره تماس</p>
                <p>021-1234-5678</p>
              </div>

              <div>
                <p className="font-semibold text-white">ایمیل</p>
                <p>
                  <Link
                    href="mailto:info@example.com"
                    className="hover:text-white transition"
                  >
                    info@example.com
                  </Link>
                </p>
              </div>

              <div>
                <p className="font-semibold text-white">آدرس</p>
                <p>تهران، ایران</p>
              </div>
            </div>

            {/* Enamad */}
            <div className="mt-6 flex justify-center md:justify-start">
              <a
                referrerPolicy="origin"
                target="_blank"
                rel="noopener noreferrer"
                href="https://trustseal.enamad.ir/?id=744535&Code=JxdpdDpLcmoHPyRoQuuqvFEhT0hCe3xT"
              >
                <img
                  referrerPolicy="origin"
                  src="https://trustseal.enamad.ir/logo.aspx?id=744535&Code=JxdpdDpLcmoHPyRoQuuqvFEhT0hCe3xT"
                  alt="نماد اعتماد الکترونیکی"
                  className="w-24 h-auto object-contain"
                />
              </a>
            </div>
          </div>
        </div>

        {/* Divider */}
        <hr className="border-gray-700 mb-6" />

        {/* Bottom Section */}
        <div className="flex flex-col md:flex-row items-center justify-between text-gray-400 text-sm">
          <p>&copy; 2026 فروشگاه عینک. تمام حقوق محفوظ است.</p>

          <div className="flex items-center gap-6 mt-4 md:mt-0">
            {/* دکمه ورود ادمین */}
            <Link
              href="/admin/login"
              className="flex items-center gap-2 text-gray-500 hover:text-blue-400 transition-colors text-xs opacity-60 hover:opacity-100"
            >
              <Shield className="h-3.5 w-3.5" />
              <span>ورود ادمین</span>
            </Link>
            
            <Link href="#" className="hover:text-white transition">
              توییتر
            </Link>
            <Link href="#" className="hover:text-white transition">
              فیس‌بوک
            </Link>
            <Link href="#" className="hover:text-white transition">
              اینستاگرام
            </Link>
            <Link href="#" className="hover:text-white transition">
              لینکدین
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}