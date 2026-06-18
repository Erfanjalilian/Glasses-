import { NextResponse } from "next/server";
import { readSliderItems, writeSliderItems, generateSliderId, type SliderItem } from "./slider-data";

// GET: دریافت همه اسلایدرها
export async function GET() {
  try {
    const items = await readSliderItems();
    return NextResponse.json(items, { status: 200 });
  } catch (error) {
    console.error('Error fetching sliders:', error);
    return NextResponse.json(
      { error: "خطا در دریافت اطلاعات اسلایدر" },
      { status: 500 }
    );
  }
}

// POST: ایجاد اسلایدر جدید
export async function POST(request: Request) {
  try {
    const body = await request.json();
    
    // اعتبارسنجی ساده
    if (!body.image || typeof body.image !== 'string') {
      return NextResponse.json(
        { error: "آدرس تصویر الزامی است" },
        { status: 400 }
      );
    }
    
    if (!body.link || typeof body.link !== 'string') {
      return NextResponse.json(
        { error: "لینک الزامی است" },
        { status: 400 }
      );
    }

    const newItem: SliderItem = {
      id: generateSliderId(),
      image: body.image.trim(),
      link: body.link.trim()
    };

    const items = await readSliderItems();
    items.push(newItem);
    await writeSliderItems(items);

    return NextResponse.json(newItem, { status: 201 });
  } catch (error) {
    console.error('Error creating slider:', error);
    return NextResponse.json(
      { error: "خطا در ایجاد اسلایدر" },
      { status: 500 }
    );
  }
}

// PUT: به‌روزرسانی همه اسلایدرها (برای تغییر ترتیب)
export async function PUT(request: Request) {
  try {
    const body = await request.json();
    
    if (!Array.isArray(body)) {
      return NextResponse.json(
        { error: "داده‌ها باید به صورت آرایه باشند" },
        { status: 400 }
      );
    }

    // اعتبارسنجی هر آیتم
    for (const item of body) {
      if (!item.id || !item.image || !item.link) {
        return NextResponse.json(
          { error: "همه آیتم‌ها باید دارای id، image و link باشند" },
          { status: 400 }
        );
      }
    }

    await writeSliderItems(body);
    return NextResponse.json(body, { status: 200 });
  } catch (error) {
    console.error('Error updating sliders:', error);
    return NextResponse.json(
      { error: "خطا در به‌روزرسانی اسلایدرها" },
      { status: 500 }
    );
  }
}