import { NextResponse } from "next/server";
import { readProducts, writeProducts, validateProductPayload, computeFinalPrice, generateProductId, type Product } from "./products-data";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const category = url.searchParams.get("category")?.toLowerCase();
  const brand = url.searchParams.get("brand");

  const products = await readProducts();
  const filtered = products.filter((product) => {
    if (category && product.category !== category) {
      return false;
    }
    if (brand && product.brand.toLowerCase() !== brand.toLowerCase()) {
      return false;
    }
    return true;
  });

  return NextResponse.json(filtered, { status: 200 });
}

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON" }, { status: 400 });
  }

  const payload = body as Record<string, unknown>;
  const validation = validateProductPayload(payload, false);
  if (!validation.valid) {
    return NextResponse.json({ errors: validation.errors }, { status: 400 });
  }

  const price = payload.price as number;
  const discountPercent = payload.discountPercent as number;
  const newProduct: Product = {
    id: generateProductId(),
    title: (payload.title as string).trim(),
    category: (payload.category as string).toLowerCase() as Product["category"],
    brand: (payload.brand as string).trim(),
    price,
    discountPercent,
    finalPrice: computeFinalPrice(price, discountPercent),
    imageUrl: (payload.imageUrl as string).trim(),
  };

  const products = await readProducts();
  products.push(newProduct);
  await writeProducts(products);

  return NextResponse.json(newProduct, { status: 201 });
}
