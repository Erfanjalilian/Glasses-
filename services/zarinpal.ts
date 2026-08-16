/**
 * کلاینت تایپ‌سیف درگاه پرداخت زرین‌پال (مستندات رسمی v4)
 *
 * تمام اطلاعات حساس فقط در سمت سرور خوانده می‌شوند و هرگز به کلاینت فرستاده نمی‌شوند.
 * مرجع مستندات: https://docs.zarinpal.com/paymentGateway/connectToGateway.html
 */

/* ------------------------------- ثابت‌ها ------------------------------- */

export const ZARINPAL_REQUEST_URL =
  "https://payment.zarinpal.com/pg/v4/payment/request.json";

export const ZARINPAL_VERIFY_URL =
  "https://payment.zarinpal.com/pg/v4/payment/verify.json";

export const ZARINPAL_START_PAY_URL =
  "https://payment.zarinpal.com/pg/StartPay";

const REQUEST_TIMEOUT_MS = 15000;

/** کد موفقیت تراکنش */
export const ZARINPAL_CODE_SUCCESS = 100;
/** کد تراکنشی که قبلاً verify شده است (کد 101) - یعنی پرداخت موفق است */
export const ZARINPAL_CODE_ALREADY_VERIFIED = 101;

/* ------------------------------- تایپ‌ها ------------------------------- */

export interface ZarinpalData {
  code: number;
  message?: string;
  authority?: string;
  ref_id?: number;
  card_pan?: string;
  card_hash?: string;
  fee_type?: string;
  fee?: number;
}

export interface ZarinpalResponse {
  /** در حالت خطا، data می‌تواند null باشد */
  data: ZarinpalData | null;
  /** در v4 خطاها گاهی آرایه‌ای از رشته‌ها یا آبجکت هستند */
  errors: unknown[];
}

export interface ZarinpalRequestParams {
  /** مبلغ به ریال */
  amountRial: number;
  description: string;
  callbackUrl: string;
  mobile?: string;
  email?: string;
  orderId: string | number;
}

export interface ZarinpalVerifyParams {
  /** مبلغ به ریال */
  amountRial: number;
  authority: string;
}

/* ------------------------------- پیکربندی ------------------------------- */

function getMerchantId(): string {
  const merchantId = process.env.ZARINPAL_MERCHANT_ID;
  if (!merchantId || merchantId.trim().length === 0) {
    throw new Error("ZARINPAL_MERCHANT_ID is not set on the server");
  }
  return merchantId.trim();
}

/**
 * آدرس بازگشت (Callback URL) از Environment Variable ساخته می‌شود.
 * در صورت عدم تنظیم، از NEXT_PUBLIC_SITE_URL ساخته می‌شود.
 */
export function getCallbackUrl(): string {
  const fromEnv = process.env.ZARINPAL_CALLBACK_URL;
  if (fromEnv && fromEnv.trim().length > 0) {
    return fromEnv.trim();
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
  if (siteUrl && siteUrl.trim().length > 0) {
    return `${siteUrl.trim().replace(/\/+$/, "")}/api/payment/callback`;
  }

  throw new Error("ZARINPAL_CALLBACK_URL is not set on the server");
}

/** قیمت‌های این پروژه به تومان ذخیره شده‌اند؛ زرین‌پال به ریال نیاز دارد */
export function tomanToRial(toman: number): number {
  return Math.round(toman * 10);
}

export function buildStartPayUrl(authority: string): string {
  return `${ZARINPAL_START_PAY_URL}/${authority}`;
}

/* ------------------------------- ارتباط ------------------------------- */

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(body),
      signal: controller.signal,
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error(`Zarinpal request failed with HTTP ${response.status}`);
    }

    return (await response.json()) as T;
  } finally {
    clearTimeout(timeoutId);
  }
}

/** استخراج پیام خطا از پاسخ زرین‌پال بدون افشای اطلاعات حساس */
export function extractZarinpalError(response: ZarinpalResponse): string {
  const message = response.data?.message;
  if (message && message.trim().length > 0) {
    return message.trim();
  }

  if (Array.isArray(response.errors) && response.errors.length > 0) {
    const first = response.errors[0];
    if (typeof first === "string") {
      return first;
    }
    if (first && typeof first === "object") {
      const obj = first as { message?: string; description?: string };
      if (typeof obj.message === "string") return obj.message;
      if (typeof obj.description === "string") return obj.description;
    }
  }

  return `کد خطای ${response.data?.code ?? "نامشخص"}`;
}

/**
 * درخواست شروع پرداخت - مرحله اول زرین‌پال
 * آتوریتی را برمی‌گرداند تا کاربر به صفحه پرداخت هدایت شود.
 */
export async function requestPayment(
  params: ZarinpalRequestParams
): Promise<ZarinpalResponse> {
  const merchantId = getMerchantId();

  const body: Record<string, unknown> = {
    merchant_id: merchantId,
    amount: params.amountRial,
    currency: "IRR",
    description: params.description,
    callback_url: params.callbackUrl,
    metadata: {
      order_id: String(params.orderId),
    },
  };

  if (params.mobile) {
    (body.metadata as Record<string, string>).mobile = params.mobile;
  }
  if (params.email) {
    (body.metadata as Record<string, string>).email = params.email;
  }

  return postJson<ZarinpalResponse>(ZARINPAL_REQUEST_URL, body);
}

/**
 * اعتبارسنجی تراکنش — مرحله سوم
 * فقط در صورتی که Status=OK باشد باید صدا زده شود.
 */
export async function verifyPayment(
  ZarinpalVerifyParams: ZarinpalVerifyParams
): Promise<ZarinpalResponse> {
  const merchantId = getMerchantId();

  return postJson<ZarinpalResponse>(ZARINPAL_VERIFY_URL, {
    merchant_id: merchantId,
    amount: ZarinpalVerifyParams.amountRial,
    authority: ZarinpalVerifyParams.authority,
  });
}