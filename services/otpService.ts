// OTP Service for generating and validating codes

interface OtpData {
  phone: string;
  code: string;
  expiresAt: number; // Timestamp
  attempts: number;
}

export class OtpService {
  private otpStore: Map<string, OtpData> = new Map();
  private readonly OTP_EXPIRY = 120; // 2 minutes in seconds
  private readonly MAX_ATTEMPTS = 5;

  /**
   * Generate a random 6-digit OTP code
   */
  generateOtp(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  /**
   * Create and store OTP for a phone number
   */
  createOtp(phone: string): { code: string; expiresAt: number } {
    const code = this.generateOtp();
    const expiresAt = Date.now() + this.OTP_EXPIRY * 1000;

    this.otpStore.set(phone, {
      phone,
      code,
      expiresAt,
      attempts: 0,
    });

    return { code, expiresAt };
  }

  /**
   * Verify OTP code for a phone number
   */
  verifyOtp(phone: string, code: string): { valid: boolean; message: string } {
    const otpData = this.otpStore.get(phone);

    if (!otpData) {
      return { valid: false, message: 'کد تایید منقضی شده است. لطفاً مجدداً درخواست کنید' };
    }

    // Check if OTP has expired
    if (Date.now() > otpData.expiresAt) {
      this.otpStore.delete(phone);
      return { valid: false, message: 'کد تایید منقضی شده است. لطفاً مجدداً درخواست کنید' };
    }

    // Check attempts
    if (otpData.attempts >= this.MAX_ATTEMPTS) {
      this.otpStore.delete(phone);
      return { valid: false, message: 'تعداد تلاش‌های ناموفق بیش از حد مجاز است. لطفاً مجدداً درخواست کنید' };
    }

    // Verify code
    if (otpData.code !== code) {
      otpData.attempts += 1;
      this.otpStore.set(phone, otpData);
      const remainingAttempts = this.MAX_ATTEMPTS - otpData.attempts;
      return { 
        valid: false, 
        message: `کد تایید نامعتبر است. ${remainingAttempts} تلاش باقی مانده` 
      };
    }

    // Success - remove OTP from store
    this.otpStore.delete(phone);
    return { valid: true, message: 'کد تایید معتبر است' };
  }

  /**
   * Clear expired OTPs (call periodically)
   */
  clearExpiredOtps(): void {
    const now = Date.now();
    for (const [phone, data] of this.otpStore.entries()) {
      if (now > data.expiresAt) {
        this.otpStore.delete(phone);
      }
    }
  }

  /**
   * Get remaining time for OTP expiry in seconds
   */
  getRemainingTime(phone: string): number {
    const otpData = this.otpStore.get(phone);
    if (!otpData) return 0;
    
    const remaining = Math.floor((otpData.expiresAt - Date.now()) / 1000);
    return Math.max(0, remaining);
  }
}

export const otpService = new OtpService();

// Clean up expired OTPs every minute
setInterval(() => {
  otpService.clearExpiredOtps();
}, 60000);