import { NextResponse } from "next/server";
import { readProducts, writeProducts, validateProductPayload, computeFinalPrice, type Product } from "../products-data";

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const products = await readProducts();
  const product = products.find((item) => item.id === id);

  if (!product) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  return NextResponse.json(product, { status: 200 });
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
  const validation = validateProductPayload(payload, true);
  if (!validation.valid) {
    return NextResponse.json({ errors: validation.errors }, { status: 400 });
  }

  const products = await readProducts();
  const index = products.findIndex((item) => item.id === id);
  if (index === -1) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  const existing = products[index];
  const updated: Product = {
    ...existing,
    title: payload.title !== undefined ? (payload.title as string).trim() : existing.title,
    category:
      payload.category !== undefined
        ? ((payload.category as string).toLowerCase() as Product["category"])
        : existing.category,
    brand: payload.brand !== undefined ? (payload.brand as string).trim() : existing.brand,
    price: payload.price !== undefined ? (payload.price as number) : existing.price,
    discountPercent:
      payload.discountPercent !== undefined ? (payload.discountPercent as number) : existing.discountPercent,
    imageUrl: payload.imageUrl !== undefined ? (payload.imageUrl as string).trim() : existing.imageUrl,
    finalPrice: computeFinalPrice(
      payload.price !== undefined ? (payload.price as number) : existing.price,
      payload.discountPercent !== undefined ? (payload.discountPercent as number) : existing.discountPercent
    ),
  };

  products[index] = updated;
  await writeProducts(products);

  return NextResponse.json(updated, { status: 200 });
}

export async function DELETE(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const products = await readProducts();
  const index = products.findIndex((item) => item.id === id);
  if (index === -1) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  products.splice(index, 1);
  await writeProducts(products);

  return new NextResponse(null, { status: 204 });
}
