'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Smartphone, ArrowLeft, Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import { useAuth } from '@/app/context/AuthContext';

export default function LoginPage() {
  const router = useRouter();
  const { login, isAuthenticated } = useAuth();
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otpCode, setOtpCode] = useState(['', '', '', '', '', '']);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [timer, setTimer] = useState(0);
  const [isNewUser, setIsNewUser] = useState(false);

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      router.push('/dashboard');
    }
  }, [isAuthenticated, router]);

  // Timer effect
  useEffect(() => {
    if (timer > 0) {
      const interval = setInterval(() => {
        setTimer(prev => prev - 1);
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [timer]);

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/[^0-9]/g, '');
    if (value.length <= 11) {
      setPhoneNumber(value);
      setError('');
    }
  };

  const handleOtpChange = (index: number, value: string) => {
    const newOtp = [...otpCode];
    newOtp[index] = value.replace(/[^0-9]/g, '').slice(0, 1);
    setOtpCode(newOtp);

    if (value && index < 5) {
      const nextInput = document.getElementById(`otp-${index + 1}`);
      if (nextInput) {
        nextInput.focus();
      }
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otpCode[index] && index > 0) {
      const prevInput = document.getElementById(`otp-${index - 1}`);
      if (prevInput) {
        prevInput.focus();
      }
    }
  };

  const formatPhoneNumber = (value: string) => {
    if (value.length === 0) return '';
    if (value.length <= 2) return `0${value}`;
    return `0${value.slice(0, 2)} ${value.slice(2, 5)} ${value.slice(5, 8)} ${value.slice(8, 11)}`;
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (phoneNumber.length < 10) {
      setError('لطفاً شماره تلفن معتبر وارد کنید');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ phone: phoneNumber }),
      });

      const result = await response.json();

      if (!result.success) {
        setError(result.message);
        return;
      }

      setIsNewUser(result.data?.isNewUser || false);
      setStep('otp');
      setTimer(120);
    } catch (error) {
      setError('خطا در ارسال کد تایید. لطفاً مجدداً تلاش کنید.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const otp = otpCode.join('');
    
    if (otp.length < 6) {
      setError('لطفاً کد تایید ۶ رقمی را وارد کنید');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const response = await fetch('/api/auth/verify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          phone: phoneNumber,
          code: otp,
        }),
      });

      const result = await response.json();

      if (!result.success) {
        setError(result.message);
        return;
      }

      // Login user
      if (result.data?.user) {
        login(result.data.user);
        router.push('/dashboard');
      }
    } catch (error) {
      setError('خطا در تایید کد. لطفاً مجدداً تلاش کنید.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (timer > 0) return;
    
    setIsLoading(true);
    setError('');

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          phone: phoneNumber,
          action: 'resend',
        }),
      });

      const result = await response.json();

      if (!result.success) {
        setError(result.message);
        return;
      }

      setTimer(120);
      setOtpCode(['', '', '', '', '', '']);
    } catch (error) {
      setError('خطا در ارسال مجدد کد تایید');
    } finally {
      setIsLoading(false);
    }
  };

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12 px-4 sm:px-6 lg:px-8 rtl flex items-center justify-center">
      <div className="w-full max-w-md">
        <Link 
          href="/" 
          className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors mb-6"
        >
          <ArrowLeft className="h-5 w-5" />
          <span>بازگشت به صفحه اصلی</span>
        </Link>

        <div className="bg-white rounded-2xl shadow-xl p-8">
          <div className="text-center mb-8">
            <div className="flex justify-center mb-4">
              <Image
                src="/Images/IMG_20260530_110018_526.png"
                alt="لوگو"
                width={120}
                height={40}
                priority
                className="h-auto"
              />
            </div>
            <h1 className="text-2xl font-bold text-gray-900">
              {step === 'phone' ? 'ورود به حساب کاربری' : 'تایید کد'}
            </h1>
            <p className="text-gray-600 mt-2">
              {step === 'phone' 
                ? 'برای ورود شماره تلفن خود را وارد کنید' 
                : `کد تایید به شماره ${formatPhoneNumber(phoneNumber)} ارسال شد`}
            </p>
            {isNewUser && step === 'otp' && (
              <p className="text-sm text-blue-600 mt-1">
                ✨ خوش آمدید! لطفاً با وارد کردن کد تایید، حساب کاربری خود را تکمیل کنید
              </p>
            )}
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
              <span className="text-red-600 text-sm">{error}</span>
            </div>
          )}

          {step === 'phone' && (
            <form onSubmit={handleSendOtp} className="space-y-6">
              <div>
                <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-2">
                  شماره تلفن همراه
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                    <Smartphone className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="tel"
                    id="phone"
                    value={phoneNumber}
                    onChange={handlePhoneChange}
                    placeholder="۰۹۱۲۳۴۵۶۷۸۹"
                    className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors text-lg"
                    dir="ltr"
                    maxLength={11}
                    autoFocus
                  />
                </div>
                <p className="mt-2 text-sm text-gray-500">
                  کد تایید به این شماره ارسال خواهد شد
                </p>
              </div>

              <button
                type="submit"
                disabled={isLoading || phoneNumber.length < 10}
                className="w-full py-3 px-6 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    در حال ارسال کد...
                  </>
                ) : (
                  'ارسال کد تایید'
                )}
              </button>

              <div className="text-center text-sm text-gray-500">
                <p>با ورود به حساب کاربری، قوانین و شرایط استفاده را می‌پذیرید</p>
              </div>
            </form>
          )}

          {step === 'otp' && (
            <form onSubmit={handleVerifyOtp} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-4 text-center">
                  کد تایید ۶ رقمی را وارد کنید
                </label>
                <div className="flex justify-center gap-3">
                  {otpCode.map((digit, index) => (
                    <input
                      key={index}
                      id={`otp-${index}`}
                      type="text"
                      value={digit}
                      onChange={(e) => handleOtpChange(index, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(index, e)}
                      className="w-12 h-14 text-center text-xl font-bold border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                      maxLength={1}
                      autoFocus={index === 0}
                      dir="ltr"
                    />
                  ))}
                </div>
                
                <div className="mt-4 text-center">
                  {timer > 0 ? (
                    <p className="text-sm text-gray-500">
                      ارسال مجدد کد در {formatTimer(timer)}
                    </p>
                  ) : (
                    <button
                      type="button"
                      onClick={handleResendOtp}
                      disabled={isLoading}
                      className="text-sm text-blue-600 hover:text-blue-700 font-medium transition-colors disabled:opacity-50"
                    >
                      ارسال مجدد کد تایید
                    </button>
                  )}
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading || otpCode.join('').length < 6}
                className="w-full py-3 px-6 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    در حال تایید کد...
                  </>
                ) : (
                  <>
                    <CheckCircle className="h-5 w-5" />
                    تایید و ورود
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setStep('phone');
                  setOtpCode(['', '', '', '', '', '']);
                  setError('');
                }}
                className="w-full text-center text-sm text-gray-500 hover:text-gray-700 transition-colors"
              >
                تغییر شماره تلفن
              </button>
            </form>
          )}

          <div className="mt-8 pt-6 border-t border-gray-200 text-center">
            <p className="text-sm text-gray-500">
              نیاز به کمک دارید؟{' '}
              <Link href="/contact" className="text-blue-600 hover:text-blue-700 font-medium">
                تماس با پشتیبانی
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}