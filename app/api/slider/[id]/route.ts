import { NextResponse } from "next/server";
import { readSliderItems, writeSliderItems, type SliderItem } from "../slider-data";

// GET: دریافت یک اسلایدر با شناسه
export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const items = await readSliderItems();
    const item = items.find((entry) => entry.id === id);

    if (!item) {
      return NextResponse.json(
        { error: "اسلایدر یافت نشد" },
        { status: 404 }
      );
    }

    return NextResponse.json(item, { status: 200 });
  } catch (error) {
    console.error('Error fetching slider:', error);
    return NextResponse.json(
      { error: "خطا در دریافت اسلایدر" },
      { status: 500 }
    );
  }
}

// PUT: ویرایش یک اسلایدر
export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await request.json();

    // اعتبارسنجی
    if (!body.image && !body.link) {
      return NextResponse.json(
        { error: "حداقل یکی از فیلدهای image یا link باید ارسال شود" },
        { status: 400 }
      );
    }

    const items = await readSliderItems();
    const index = items.findIndex((entry) => entry.id === id);
    
    if (index === -1) {
      return NextResponse.json(
        { error: "اسلایدر یافت نشد" },
        { status: 404 }
      );
    }

    // به‌روزرسانی
    const updated: SliderItem = {
      ...items[index],
      image: body.image !== undefined ? body.image.trim() : items[index].image,
      link: body.link !== undefined ? body.link.trim() : items[index].link,
    };

    items[index] = updated;
    await writeSliderItems(items);

    return NextResponse.json(updated, { status: 200 });
  } catch (error) {
    console.error('Error updating slider:', error);
    return NextResponse.json(
      { error: "خطا در به‌روزرسانی اسلایدر" },
      { status: 500 }
    );
  }
}

// DELETE: حذف یک اسلایدر
export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    
    const items = await readSliderItems();
    const index = items.findIndex((entry) => entry.id === id);
    
    if (index === -1) {
      return NextResponse.json(
        { error: "اسلایدر یافت نشد" },
        { status: 404 }
      );
    }

    items.splice(index, 1);
    await writeSliderItems(items);

    return NextResponse.json(
      { message: "اسلایدر با موفقیت حذف شد" },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error deleting slider:', error);
    return NextResponse.json(
      { error: "خطا در حذف اسلایدر" },
      { status: 500 }
    );
  }
}