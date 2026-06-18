import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';

// Define the team member type
interface TeamMember {
  name: string;
  role: string;
  bio: string;
}

// Define the stats type
interface Stats {
  customers: string;
  products: string;
  orders: string;
  satisfaction: string;
}

// Define the about data type
interface AboutData {
  title: string;
  description: string;
  mission: string;
  vision: string;
  history: string;
  values: string[];
  teamMembers: TeamMember[];
  contactEmail: string;
  foundedYear: string;
  stats: Stats;
}

// Path to the data file
const dataFilePath = path.join(process.cwd(), 'data', 'aboutData.json');

// Helper function to read about data
async function getAboutData(): Promise<AboutData> {
  try {
    const fileContents = await fs.readFile(dataFilePath, 'utf-8');
    return JSON.parse(fileContents);
  } catch (error) {
    // Return default data if file doesn't exist
    return {
      title: 'درباره ما',
      description: 'ما یک فروشگاه آنلاین معتبر هستیم که با هدف ارائه بهترین محصولات با کیفیت و قیمت مناسب به مشتریان عزیز تاسیس شده‌ایم.',
      mission: 'رسالت ما ارائه محصولات با کیفیت بالا و خدمات پس از فروش عالی به مشتریان گرامی است.',
      vision: 'چشم‌انداز ما تبدیل شدن به بزرگترین و معتبرترین فروشگاه آنلاین در منطقه است.',
      history: 'فروشگاه ما از سال ۱۴۰۰ فعالیت خود را آغاز کرده و با جلب اعتماد مشتریان، روز به روز در حال گسترش است.',
      values: ['کیفیت بالا', 'رضایت مشتری', 'ارزش‌های اخلاقی', 'نوآوری', 'خدمات پس از فروش'],
      teamMembers: [
        {
          name: 'علی محمدی',
          role: 'مدیرعامل',
          bio: 'بیش از ۱۰ سال سابقه در حوزه مدیریت کسب‌وکارهای آنلاین'
        },
        {
          name: 'سارا حسینی',
          role: 'مدیر فروش',
          bio: 'کارشناس ارشد مدیریت بازرگانی با تجربه در فروش آنلاین'
        }
      ],
      contactEmail: 'info@myshop.com',
      foundedYear: '۱۴۰۰',
      stats: {
        customers: '۱۰,۰۰۰+',
        products: '۵,۰۰۰+',
        orders: '۲۵,۰۰۰+',
        satisfaction: '۹۸%'
      }
    };
  }
}

// Helper function to write about data
async function updateAboutData(data: AboutData): Promise<void> {
  await fs.writeFile(dataFilePath, JSON.stringify(data, null, 2), 'utf-8');
}

// GET request handler - fetch about information (OPEN - No restrictions)
export async function GET() {
  try {
    const data = await getAboutData();
    return NextResponse.json({
      success: true,
      data
    }, { status: 200 });
  } catch (error) {
    return NextResponse.json({
      success: false,
      message: 'خطا در دریافت اطلاعات درباره ما'
    }, { status: 500 });
  }
}

// PUT request handler - update about information (OPEN - No authentication required)
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Get all fields from request body
    const { 
      title, 
      description, 
      mission, 
      vision, 
      history, 
      values, 
      teamMembers, 
      contactEmail, 
      foundedYear,
      stats 
    } = body;
    
    // Read current data to preserve any missing fields
    const currentData = await getAboutData();
    
    // Create updated data with fallback to current values if fields are missing
    const updatedData: AboutData = {
      title: title || currentData.title,
      description: description || currentData.description,
      mission: mission || currentData.mission,
      vision: vision || currentData.vision,
      history: history || currentData.history,
      values: values || currentData.values,
      teamMembers: teamMembers || currentData.teamMembers,
      contactEmail: contactEmail || currentData.contactEmail,
      foundedYear: foundedYear || currentData.foundedYear,
      stats: stats || currentData.stats
    };

    // Save the updated data
    await updateAboutData(updatedData);

    return NextResponse.json({
      success: true,
      message: 'اطلاعات درباره ما با موفقیت به‌روزرسانی شد',
      data: updatedData
    }, { status: 200 });

  } catch (error) {
    console.error('Error updating about data:', error);
    return NextResponse.json({
      success: false,
      message: 'خطا در به‌روزرسانی اطلاعات درباره ما'
    }, { status: 500 });
  }
}