import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';

// Define the contact data type
interface ContactData {
  mobilePhone: string;
  landlinePhone: string;
  officeAddress: string;
}

// Path to the data file
const dataFilePath = path.join(process.cwd(), 'data', 'contactData.json');

// Helper function to read contact data
async function getContactData(): Promise<ContactData> {
  try {
    const fileContents = await fs.readFile(dataFilePath, 'utf-8');
    return JSON.parse(fileContents);
  } catch (error) {
    // Return default data if file doesn't exist
    return {
      mobilePhone: '۰۹۱۲۱۲۳۴۵۶۷',
      landlinePhone: '۰۲۱-۸۸۷۶۵۴۳۲',
      officeAddress: 'تهران، خیابان ولیعصر، نبش خیابان جمهوری، پلاک ۱۲۳، طبقه دوم، واحد ۵'
    };
  }
}

// Helper function to write contact data
async function updateContactData(data: ContactData): Promise<void> {
  await fs.writeFile(dataFilePath, JSON.stringify(data, null, 2), 'utf-8');
}

// GET request handler - fetch contact information
export async function GET() {
  try {
    const data = await getContactData();
    return NextResponse.json({
      success: true,
      data
    }, { status: 200 });
  } catch (error) {
    return NextResponse.json({
      success: false,
      message: 'خطا در دریافت اطلاعات تماس'
    }, { status: 500 });
  }
}

// PUT request handler - update contact information
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate the request body
    const { mobilePhone, landlinePhone, officeAddress } = body;
    
    if (!mobilePhone || !landlinePhone || !officeAddress) {
      return NextResponse.json({
        success: false,
        message: 'لطفاً تمام فیلدهای مورد نیاز را پر کنید: تلفن همراه، تلفن ثابت و آدرس دفتر'
      }, { status: 400 });
    }

    // Validate phone number format (basic validation for Persian numbers)
    const phoneRegex = /^[۰-۹0-9\-\(\)\s]{7,15}$/;
    if (!phoneRegex.test(mobilePhone) || !phoneRegex.test(landlinePhone)) {
      return NextResponse.json({
        success: false,
        message: 'فرمت شماره تلفن نامعتبر است. لطفاً شماره را با اعداد فارسی یا انگلیسی وارد کنید.'
      }, { status: 400 });
    }

    if (officeAddress.length < 10) {
      return NextResponse.json({
        success: false,
        message: 'آدرس دفتر باید حداقل ۱۰ کاراکتر باشد.'
      }, { status: 400 });
    }

    const updatedData: ContactData = {
      mobilePhone,
      landlinePhone,
      officeAddress
    };

    await updateContactData(updatedData);

    return NextResponse.json({
      success: true,
      message: 'اطلاعات تماس با موفقیت به‌روزرسانی شد',
      data: updatedData
    }, { status: 200 });

  } catch (error) {
    return NextResponse.json({
      success: false,
      message: 'خطا در به‌روزرسانی اطلاعات تماس'
    }, { status: 500 });
  }
}