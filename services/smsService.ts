// SMS Service for sending OTP codes using SMS.ir API

interface SmsResponse {
  success: boolean;
  message: string;
  data?: any;
  error?: string;
}

export class SmsService {
  private apiKey: string;
  private baseUrl: string;
  private templateId: number;

  constructor() {
    // Your actual API key and template ID
    this.apiKey = '6Cr3OGIfCfuJLFH0g3TcLfA4taMoMHiuwl5TYUSZsWP70Zp4';
    this.baseUrl = 'https://api.sms.ir/v1';
    this.templateId = 684069; // Your actual template ID
  }

  /**
   * Send OTP code to a phone number using SMS.ir
   * @param phone - Phone number (format: 09XXXXXXXXX)
   * @param code - 6-digit OTP code
   */
  async sendOtp(phone: string, code: string): Promise<SmsResponse> {
    try {
      // Validate phone number
      const phoneRegex = /^09[0-9]{9}$/;
      if (!phoneRegex.test(phone)) {
        return {
          success: false,
          message: 'شماره تلفن نامعتبر است',
        };
      }

      // Format phone number for SMS.ir (remove leading 0 and add 98)
      const formattedPhone = `98${phone.substring(1)}`;

      console.log(`[SMS.ir] Sending OTP to ${formattedPhone}`);
      console.log(`[SMS.ir] Template ID: ${this.templateId}`);
      console.log(`[SMS.ir] Code: ${code}`);

      // Prepare the request body according to SMS.ir API
      const requestBody = {
        mobile: formattedPhone,
        templateId: this.templateId,
        parameters: [
          {
            name: 'CODE', // Make sure this matches your template parameter name
            value: code,
          },
        ],
      };

      console.log('[SMS.ir] Request body:', JSON.stringify(requestBody, null, 2));

      // Send request to SMS.ir
      const response = await fetch(`${this.baseUrl}/send/verify`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-API-KEY': this.apiKey,
        },
        body: JSON.stringify(requestBody),
      });

      const data = await response.json();
      console.log('[SMS.ir] Response:', data);

      // Check if request was successful
      if (response.ok && data.status === 1) {
        console.log(`[SMS.ir] OTP sent successfully. Message ID: ${data.data?.messageId}`);
        return {
          success: true,
          message: 'کد تایید با موفقیت ارسال شد',
          data: data.data,
        };
      } else {
        // Handle specific errors
        let errorMessage = data.message || 'خطا در ارسال کد تایید';
        
        // Check for specific error codes
        if (data.status === 5) {
          errorMessage = 'شناسه قالب پیامک نامعتبر است. لطفاً با پشتیبانی تماس بگیرید.';
        } else if (data.status === 3) {
          errorMessage = 'اعتبار حساب شما کافی نیست. لطفاً شارژ کنید.';
        } else if (data.status === 2) {
          errorMessage = 'کلید API نامعتبر است. لطفاً با پشتیبانی تماس بگیرید.';
        } else if (data.status === 4) {
          errorMessage = 'شماره تلفن نامعتبر است.';
        } else if (data.status === 6) {
          errorMessage = 'پارامترهای قالب با ارسال شده مطابقت ندارد.';
        }

        console.error('[SMS.ir] Error:', data);
        return {
          success: false,
          message: errorMessage,
          error: data,
        };
      }
    } catch (error) {
      console.error('[SMS.ir] Exception:', error);
      return {
        success: false,
        message: 'خطا در ارتباط با سرویس پیامک',
        error: String(error),
      };
    }
  }

  /**
   * Alternative method using send/simple endpoint if verify doesn't work
   */
  async sendOtpAlternative(phone: string, code: string): Promise<SmsResponse> {
    try {
      const phoneRegex = /^09[0-9]{9}$/;
      if (!phoneRegex.test(phone)) {
        return {
          success: false,
          message: 'شماره تلفن نامعتبر است',
        };
      }

      const formattedPhone = `98${phone.substring(1)}`;

      // Alternative endpoint
      const response = await fetch(`${this.baseUrl}/send/simple`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-API-KEY': this.apiKey,
        },
        body: JSON.stringify({
          mobile: formattedPhone,
          templateId: this.templateId,
          parameters: [
            {
              name: 'CODE',
              value: code,
            },
          ],
        }),
      });

      const data = await response.json();

      if (response.ok && data.status === 1) {
        return {
          success: true,
          message: 'کد تایید با موفقیت ارسال شد',
          data: data.data,
        };
      } else {
        return {
          success: false,
          message: data.message || 'خطا در ارسال کد تایید',
          error: data,
        };
      }
    } catch (error) {
      console.error('[SMS.ir] Exception:', error);
      return {
        success: false,
        message: 'خطا در ارتباط با سرویس پیامک',
        error: String(error),
      };
    }
  }
}

export const smsService = new SmsService();