import { NextResponse } from "next/server";
import { readFileSync, writeFileSync } from "fs";
import path from "path";

// Define the Product type based on your API structure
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

interface Product {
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

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const products = readProducts();
    // Convert id string to number for comparison
    const productId = Number(id);
    const product = products.find((item: Product) => item.id === productId);

    if (!product) {
      return NextResponse.json(
        { error: "Product not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(product, { status: 200 });
  } catch (error) {
    console.error("Error in GET /api/products/[id]:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const products = readProducts();
    const productId = Number(id);
    const productIndex = products.findIndex((item: Product) => item.id === productId);

    if (productIndex === -1) {
      return NextResponse.json(
        { error: "Product not found" },
        { status: 404 }
      );
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Request body must be valid JSON" },
        { status: 400 }
      );
    }

    const payload = body as Partial<Product>;
    
    // Update the product while preserving the ID and created_at
    const updatedProduct: Product = {
      ...products[productIndex],
      ...payload,
      id: products[productIndex].id, // Keep original ID
      created_at: products[productIndex].created_at, // Keep original creation date
      updated_at: new Date().toISOString(), // Update the timestamp
    };

    products[productIndex] = updatedProduct;
    writeProducts(products);

    return NextResponse.json(updatedProduct, { status: 200 });
  } catch (error) {
    console.error("Error in PUT /api/products/[id]:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const products = readProducts();
    const productId = Number(id);
    const productIndex = products.findIndex((item: Product) => item.id === productId);

    if (productIndex === -1) {
      return NextResponse.json(
        { error: "Product not found" },
        { status: 404 }
      );
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Request body must be valid JSON" },
        { status: 400 }
      );
    }

    const payload = body as Partial<Product>;
    
    // Partial update - only update the fields that are provided
    const updatedProduct: Product = {
      ...products[productIndex],
      ...payload,
      id: products[productIndex].id, // Keep original ID
      created_at: products[productIndex].created_at, // Keep original creation date
      updated_at: new Date().toISOString(), // Update the timestamp
    };

    products[productIndex] = updatedProduct;
    writeProducts(products);

    return NextResponse.json(updatedProduct, { status: 200 });
  } catch (error) {
    console.error("Error in PATCH /api/products/[id]:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const products = readProducts();
    const productId = Number(id);
    const productIndex = products.findIndex((item: Product) => item.id === productId);

    if (productIndex === -1) {
      return NextResponse.json(
        { error: "Product not found" },
        { status: 404 }
      );
    }

    const deletedProduct = products[productIndex];
    products.splice(productIndex, 1);
    writeProducts(products);

    return NextResponse.json(
      { 
        message: "Product deleted successfully", 
        product: deletedProduct 
      }, 
      { status: 200 }
    );
  } catch (error) {
    console.error("Error in DELETE /api/products/[id]:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}