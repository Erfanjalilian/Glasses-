import { NextResponse } from "next/server";
import { readSliderItems, writeSliderItems, validateSliderPayload, type SliderItem } from "../slider-data";

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const items = await readSliderItems();
  const item = items.find((entry) => entry.id === id);

  if (!item) {
    return NextResponse.json({ error: "Slider item not found" }, { status: 404 });
  }

  return NextResponse.json(item, { status: 200 });
}

export async function PUT(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON" }, { status: 400 });
  }

  const payload = body as Record<string, unknown>;
  const validation = validateSliderPayload(payload, true);
  if (!validation.valid) {
    return NextResponse.json({ errors: validation.errors }, { status: 400 });
  }

  const items = await readSliderItems();
  const index = items.findIndex((entry) => entry.id === id);
  if (index === -1) {
    return NextResponse.json({ error: "Slider item not found" }, { status: 404 });
  }

  const existing = items[index];
  const updated: SliderItem = {
    ...existing,
    image: payload.image !== undefined ? (payload.image as string).trim() : existing.image,
    link: payload.link !== undefined ? (payload.link as string).trim() : existing.link,
  };

  items[index] = updated;
  await writeSliderItems(items);

  return NextResponse.json(updated, { status: 200 });
}
