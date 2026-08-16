"use client";

import { useState } from "react";
import { RotateCcw, Loader2 } from "lucide-react";

interface RetryPaymentButtonProps {
  orderId: number;
  className?: string;
}

export default function RetryPaymentButton({
  orderId,
  className,
}: RetryPaymentButtonProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleRetry = async () => {
    setError(null);
    setIsLoading(true);

    try {
      const response = await fetch("/api/payment/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId }),
      });

      const data = await response.json();

      if (response.ok && data.success && data.data?.paymentUrl) {
        window.location.href = data.data.paymentUrl;
        return;
      }

      setError(data.message || "خطا در اتصال به درگاه پرداخت");
    } catch {
      setError("خطا در اتصال به سرور، لطفاً دوباره تلاش کنید");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={`flex flex-col gap-2 ${className ?? ""}`}>
      <button
        type="button"
        onClick={handleRetry}
        disabled={isLoading}
        className="w-full bg-teal-600 text-white py-3 rounded-xl font-medium hover:bg-teal-700 transition disabled:opacity-60 flex items-center justify-center gap-2"
      >
        {isLoading ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" />
            در حال انتقال به درگاه پرداخت...
          </>
        ) : (
          <>
            <RotateCcw className="w-5 h-5" />
            تلاش دوباره برای پرداخت
          </>
        )}
      </button>
      {error && <p className="text-sm text-red-500">{error}</p>}
    </div>
  );
}