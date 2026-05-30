import { NextResponse } from "next/server";
import { generateSliderId, readSliderItems, writeSliderItems, validateSliderPayload, type SliderItem } from "./slider-data";

export async function GET() {
  const items = await readSliderItems();
  return NextResponse.json(items, { status: 200 });
}

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON" }, { status: 400 });
  }

  const payload = body as Record<string, unknown>;
  const validation = validateSliderPayload(payload, false);
  if (!validation.valid) {
    return NextResponse.json({ errors: validation.errors }, { status: 400 });
  }

  const newItem: SliderItem = {
    id: generateSliderId(),
    image: typeof payload.image === "string" ? payload.image.trim() : "",
    link: (payload.link as string).trim(),
  };

  const items = await readSliderItems();
  items.push(newItem);
  await writeSliderItems(items);

  return NextResponse.json(newItem, { status: 201 });
}
