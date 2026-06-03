import { NextResponse } from "next/server";
import { readFileSync, writeFileSync } from "fs";
import path from "path";
import { v4 as uuidv4 } from "uuid";

// Types based on your API structure
interface ProductPhoto {
  id: number;
  original: string;
  xs: string;
  sm: string;
  md: string;
  lg: string;
}

interface ProductVideo {
  id: number;
  url: string;
  original: string;
  thumbnail: string;
  hls: string | null;
  width: number;
  height: number;
  duration: number;
}

interface VendorUser {
  id: number;
  hash_id: string;
  username: string | null;
  name: string;
  avatar: ProductPhoto;
  marked_type: null;
  user_follower_count: number;
  user_following_count: number;
  gender: { name: string; value: number; description: null };
  bio: string;
  city: { name: string; value: number; province: { name: string; value: number; description: null } };
  created_at: string;
  last_activity: string;
  referral_journey_enum: null;
  is_banned_in_social: boolean;
  ban_user: {};
  vendor: null;
}

interface Vendor {
  id: number;
  identifier: string;
  title: string;
  logo: ProductPhoto;
  covers: ProductPhoto[];
  available_cities: null;
  summary: string;
  status: { name: string; value: number; description: null };
  city: { name: string; value: number; province: { name: string; value: number; description: null } };
  category_type: { name: string; value: number; description: null }[];
  user: VendorUser;
  is_active: boolean;
  notice: string;
  gallery: [];
  product_count: number;
  free_shipping_to_iran: null;
  free_shipping_to_same_city: null;
  about_your_life: null;
  about_your_place: null;
  worth_buy: null;
  telegram_id: null;
  telegram_channel: null;
  instagram: null;
  eitaa: null;
  order_count: null;
  last_activity: string;
  created_at: string;
  elapsed_time_from_creation: string;
  score: number;
  video: null;
  shipping_methods: { name: string; value: number; description: null }[];
  product_sort_type: { name: string; value: number; description: null };
  home_tab_settings: { name: string; order: number; is_active: boolean; extra_data: any }[];
  shipping_version: number;
}

interface Category {
  id: number;
  title: string;
  placeholder: null;
  parent: {
    id: number;
    parent: {
      id: number;
      parent: null;
      placeholder: null;
      title: string;
      unit_type_id: null;
    } | null;
    placeholder: null;
    title: string;
    unit_type_id: null;
  } | null;
  unit_type_id: null;
}

interface AttributeGroup {
  title: string;
  attributes: {
    id: number;
    unit: string;
    type: { name: string; value: number; description: null };
    title: string;
    value: string;
    selected_values: null;
    required: boolean;
  }[];
}

export interface Product {
  id: number;
  title: string;
  price: number;
  photo: ProductPhoto;
  photos: ProductPhoto[];
  video: ProductVideo;
  status: { name: string; value: number; description: null };
  vendor: Vendor;
  summary: null;
  category: Category;
  category_list: { id: number; title: string; slug: string }[];
  inventory: number;
  net_weight: number;
  net_weight_decimal: number;
  created_at: string;
  updated_at: string;
  description: string;
  is_saleable: boolean;
  is_showable: boolean;
  is_available: boolean;
  primary_price: number;
  shipping_area: null;
  packaged_weight: number;
  preparation_day: number;
  attribute_groups: AttributeGroup[];
  is_free_shipping: boolean;
  location_deployment: { name: string; value: number; description: null };
  is_product_for_revision: boolean;
  has_selectable_variation: boolean;
  revision: null;
  view_count: number;
  can_add_to_cart: boolean;
  review_count: number;
  rating: number;
  navigation: {
    slug: string;
    title: string;
    categoryIds: number[];
    parent: {
      categoryIds: number[];
      parent: {
        categoryIds: number[];
        parent: null;
        slug: string;
        title: string;
      } | null;
      slug: string;
      title: string;
    } | null;
  };
  variants: null;
  variants_selected_index: null;
  shipping_data: {
    illegal_for_iran: boolean;
    illegal_for_same_city: boolean;
  };
  free_shipping: {
    result: boolean;
    meta_data: {
      illegals: {
        from_iran: boolean;
        from_same_city: boolean;
      };
      limits: {
        to_iran: null;
        to_same_city: null;
      };
    };
  };
  allow_category_change: null;
  unit_quantity: number;
  unit_type: { name: string; value: number; description: null };
  sku: null;
  discount: null;
  packaging_dimensions: null;
  is_wholesale: boolean;
}

const productsPath = path.join(process.cwd(), "data", "products.json");

function readProducts(): Product[] {
  try {
    const data = readFileSync(productsPath, "utf-8");
    return JSON.parse(data);
  } catch (error) {
    return [];
  }
}

function writeProducts(products: Product[]): void {
  writeFileSync(productsPath, JSON.stringify(products, null, 2), "utf-8");
}

function generateProductId(): number {
  const products = readProducts();
  const maxId = products.reduce((max, p) => Math.max(max, p.id), 0);
  return maxId + 1;
}

function generatePhotoId(): number {
  return Date.now();
}

function validateProductPayload(payload: any): { valid: boolean; errors?: string[] } {
  const errors: string[] = [];

  if (!payload.title || typeof payload.title !== "string") {
    errors.push("title is required and must be a string");
  }
  if (!payload.price || typeof payload.price !== "number") {
    errors.push("price is required and must be a number");
  }
  if (!payload.description || typeof payload.description !== "string") {
    errors.push("description is required and must be a string");
  }
  if (!payload.inventory || typeof payload.inventory !== "number") {
    errors.push("inventory is required and must be a number");
  }
  if (!payload.category_id || typeof payload.category_id !== "number") {
    errors.push("category_id is required and must be a number");
  }
  if (!payload.vendor_id || typeof payload.vendor_id !== "number") {
    errors.push("vendor_id is required and must be a number");
  }

  return { valid: errors.length === 0, errors };
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const categoryId = url.searchParams.get("categoryId");
  const brand = url.searchParams.get("brand");
  const minPrice = url.searchParams.get("minPrice");
  const maxPrice = url.searchParams.get("maxPrice");
  const search = url.searchParams.get("search")?.toLowerCase();
  const limit = parseInt(url.searchParams.get("limit") || "50");
  const page = parseInt(url.searchParams.get("page") || "1");

  let products = readProducts();

  // Filter by category
  if (categoryId) {
    const catId = parseInt(categoryId);
    products = products.filter((product) => product.category.id === catId);
  }

  // Filter by brand (from attribute_groups)
  if (brand) {
    products = products.filter((product) => {
      const brandAttr = product.attribute_groups
        .flatMap((g) => g.attributes)
        .find((attr) => attr.title === "برند");
      return brandAttr?.value.toLowerCase() === brand.toLowerCase();
    });
  }

  // Filter by price
  if (minPrice) {
    products = products.filter((p) => p.primary_price >= parseInt(minPrice));
  }
  if (maxPrice) {
    products = products.filter((p) => p.primary_price <= parseInt(maxPrice));
  }

  // Search in title and description
  if (search) {
    products = products.filter(
      (p) =>
        p.title.toLowerCase().includes(search) ||
        p.description.toLowerCase().includes(search)
    );
  }

  // Pagination
  const start = (page - 1) * limit;
  const paginatedProducts = products.slice(start, start + limit);

  return NextResponse.json(
    {
      products: paginatedProducts,
      total: products.length,
      page,
      limit,
      totalPages: Math.ceil(products.length / limit),
    },
    { status: 200 }
  );
}

export async function GET_BY_ID(request: Request, { params }: { params: { id: string } }) {
  const products = readProducts();
  const product = products.find((p) => p.id === parseInt(params.id));

  if (!product) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  return NextResponse.json(product, { status: 200 });
}

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON" }, { status: 400 });
  }

  const payload = body as Record<string, unknown>;
  const validation = validateProductPayload(payload);
  if (!validation.valid) {
    return NextResponse.json({ errors: validation.errors }, { status: 400 });
  }

  const now = new Date().toISOString();
  const photoId = generatePhotoId();
  
  const photoSource = payload.photo as Record<string, string> | undefined;
  const imageSource =
    photoSource?.md ||
    photoSource?.lg ||
    photoSource?.original ||
    (payload.imageUrl as string) ||
    "";

  const defaultPhoto: ProductPhoto = {
    id: photoId,
    original: imageSource,
    xs: imageSource,
    sm: imageSource,
    md: imageSource,
    lg: imageSource,
  };

  const newProduct: Product = {
    id: generateProductId(),
    title: (payload.title as string).trim(),
    price: payload.price as number,
    primary_price: payload.price as number,
    photo: defaultPhoto,
    photos: [defaultPhoto],
    video: {
      id: generatePhotoId(),
      url: "",
      original: "",
      thumbnail: "",
      hls: null,
      width: 0,
      height: 0,
      duration: 0,
    },
    status: { name: "در دسترس", value: 2976, description: null },
    vendor: payload.vendor as Vendor, // This would need to be fetched from a vendors.json
    summary: null,
    category: payload.category as Category,
    category_list: payload.category_list as { id: number; title: string; slug: string }[],
    inventory: payload.inventory as number,
    net_weight: payload.net_weight as number || 0,
    net_weight_decimal: payload.net_weight as number || 0,
    created_at: now,
    updated_at: now,
    description: (payload.description as string).trim(),
    is_saleable: true,
    is_showable: true,
    is_available: true,
    shipping_area: null,
    packaged_weight: payload.packaged_weight as number || 100,
    preparation_day: payload.preparation_day as number || 4,
    attribute_groups: payload.attribute_groups as AttributeGroup[] || [],
    is_free_shipping: payload.is_free_shipping as boolean || false,
    location_deployment: { name: "ارسال توسط غرفه دار", value: 3017, description: null },
    is_product_for_revision: false,
    has_selectable_variation: false,
    revision: null,
    view_count: 0,
    can_add_to_cart: true,
    review_count: 0,
    rating: 0,
    navigation: payload.navigation as any,
    variants: null,
    variants_selected_index: null,
    shipping_data: {
      illegal_for_iran: false,
      illegal_for_same_city: false,
    },
    free_shipping: {
      result: false,
      meta_data: {
        illegals: {
          from_iran: false,
          from_same_city: false,
        },
        limits: {
          to_iran: null,
          to_same_city: null,
        },
      },
    },
    allow_category_change: null,
    unit_quantity: 1,
    unit_type: { name: "عددی", value: 6304, description: null },
    sku: null,
    discount: null,
    packaging_dimensions: null,
    is_wholesale: false,
  };

  const products = readProducts();
  products.push(newProduct);
  writeProducts(products);

  return NextResponse.json(newProduct, { status: 201 });
}

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  const products = readProducts();
  const productIndex = products.findIndex((p) => p.id === parseInt(params.id));

  if (productIndex === -1) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON" }, { status: 400 });
  }

  const payload = body as Partial<Product>;
  const updatedProduct = {
    ...products[productIndex],
    ...payload,
    updated_at: new Date().toISOString(),
  };

  products[productIndex] = updatedProduct;
  writeProducts(products);

  return NextResponse.json(updatedProduct, { status: 200 });
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  const products = readProducts();
  const productIndex = products.findIndex((p) => p.id === parseInt(params.id));

  if (productIndex === -1) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  const deletedProduct = products[productIndex];
  products.splice(productIndex, 1);
  writeProducts(products);

  return NextResponse.json({ message: "Product deleted successfully", product: deletedProduct }, { status: 200 });
}