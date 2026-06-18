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

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const categoryId = url.searchParams.get("categoryId");
    const brand = url.searchParams.get("brand");
    const minPrice = url.searchParams.get("minPrice");
    const maxPrice = url.searchParams.get("maxPrice");
    const search = url.searchParams.get("search");
    const limit = parseInt(url.searchParams.get("limit") || "50");
    const page = parseInt(url.searchParams.get("page") || "1");

    let products = readProducts();

    // Ensure products is an array
    if (!Array.isArray(products)) {
      products = [];
    }

    // Filter by category
    if (categoryId) {
      const catId = parseInt(categoryId);
      products = products.filter((product) => product.category?.id === catId);
    }

    // Filter by brand (from attribute_groups)
    if (brand) {
      products = products.filter((product) => {
        const brandAttr = product.attribute_groups
          ?.flatMap((g) => g.attributes)
          .find((attr) => attr.title === "برند" || attr.title === "brand");
        return brandAttr?.value?.toLowerCase() === brand.toLowerCase();
      });
    }

    // Filter by price
    if (minPrice) {
      const min = parseInt(minPrice);
      if (!isNaN(min)) {
        products = products.filter((p) => (p.primary_price || p.price) >= min);
      }
    }
    if (maxPrice) {
      const max = parseInt(maxPrice);
      if (!isNaN(max)) {
        products = products.filter((p) => (p.primary_price || p.price) <= max);
      }
    }

    // Search in title and description (case insensitive)
    if (search && search.trim()) {
      const searchLower = search.trim().toLowerCase();
      products = products.filter(
        (p) =>
          p.title?.toLowerCase().includes(searchLower) ||
          p.description?.toLowerCase().includes(searchLower)
      );
    }

    // Sort products by id (newest first)
    products = products.sort((a, b) => b.id - a.id);

    // Pagination
    const total = products.length;
    const start = (page - 1) * limit;
    const paginatedProducts = products.slice(start, start + limit);

    return NextResponse.json(
      {
        products: paginatedProducts,
        total: total,
        page: page,
        limit: limit,
        totalPages: Math.ceil(total / limit),
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error in GET /api/products:", error);
    return NextResponse.json(
      { 
        error: "خطا در دریافت محصولات",
        products: [],
        total: 0,
        page: 1,
        limit: 50,
        totalPages: 0
      },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    
    // Get current products
    const products = readProducts();
    
    // Get current data to use as defaults for missing fields
    const currentProduct = products.length > 0 ? products[0] : null;
    
    const now = new Date().toISOString();
    const photoId = Date.now();
    
    // Use provided image or default
    const imageSource = 
      body.photo?.md || 
      body.photo?.lg || 
      body.photo?.original || 
      body.imageUrl || 
      "https://via.placeholder.com/300x300/cccccc/ffffff?text=Product";

    const defaultPhoto: ProductPhoto = {
      id: photoId,
      original: imageSource,
      xs: imageSource,
      sm: imageSource,
      md: imageSource,
      lg: imageSource,
    };

    // Generate new ID
    const maxId = products.reduce((max, p) => Math.max(max, p.id), 0);
    const newId = maxId + 1;

    // Create product with fallback to defaults
    const newProduct: Product = {
      id: newId,
      title: body.title || "محصول جدید",
      price: body.price || 0,
      primary_price: body.primary_price || body.price || 0,
      photo: defaultPhoto,
      photos: [defaultPhoto],
      video: {
        id: photoId + 1,
        url: "",
        original: "",
        thumbnail: "",
        hls: null,
        width: 0,
        height: 0,
        duration: 0,
      },
      status: { name: "در دسترس", value: 2976, description: null },
      vendor: body.vendor || currentProduct?.vendor || {
        id: 1,
        identifier: "vendor",
        title: "فروشنده",
        logo: defaultPhoto,
        covers: [],
        available_cities: null,
        summary: "",
        status: { name: "فعال", value: 1, description: null },
        city: { name: "تهران", value: 1, province: { name: "تهران", value: 1, description: null } },
        category_type: [],
        user: {
          id: 1,
          hash_id: "hash",
          username: null,
          name: "فروشنده",
          avatar: defaultPhoto,
          marked_type: null,
          user_follower_count: 0,
          user_following_count: 0,
          gender: { name: "مرد", value: 1, description: null },
          bio: "",
          city: { name: "تهران", value: 1, province: { name: "تهران", value: 1, description: null } },
          created_at: now,
          last_activity: now,
          referral_journey_enum: null,
          is_banned_in_social: false,
          ban_user: {},
          vendor: null
        },
        is_active: true,
        notice: "",
        gallery: [],
        product_count: 0,
        free_shipping_to_iran: null,
        free_shipping_to_same_city: null,
        about_your_life: null,
        about_your_place: null,
        worth_buy: null,
        telegram_id: null,
        telegram_channel: null,
        instagram: null,
        eitaa: null,
        order_count: null,
        last_activity: now,
        created_at: now,
        elapsed_time_from_creation: "0",
        score: 0,
        video: null,
        shipping_methods: [],
        product_sort_type: { name: "", value: 0, description: null },
        home_tab_settings: [],
        shipping_version: 1
      },
      summary: null,
      category: body.category || {
        id: 1,
        title: body.categoryTitle || "دسته‌بندی نشده",
        placeholder: null,
        parent: null,
        unit_type_id: null
      },
      category_list: body.category_list || [{ id: 1, title: body.categoryTitle || "دسته‌بندی نشده", slug: "uncategorized" }],
      inventory: body.inventory || 0,
      net_weight: body.net_weight || 0,
      net_weight_decimal: body.net_weight || 0,
      created_at: now,
      updated_at: now,
      description: body.description || "",
      is_saleable: body.is_saleable !== undefined ? body.is_saleable : true,
      is_showable: body.is_showable !== undefined ? body.is_showable : true,
      is_available: body.is_available !== undefined ? body.is_available : true,
      shipping_area: null,
      packaged_weight: body.packaged_weight || 100,
      preparation_day: body.preparation_day || 4,
      attribute_groups: body.attribute_groups || [],
      is_free_shipping: body.is_free_shipping || false,
      location_deployment: { name: "ارسال توسط غرفه دار", value: 3017, description: null },
      is_product_for_revision: false,
      has_selectable_variation: false,
      revision: null,
      view_count: 0,
      can_add_to_cart: true,
      review_count: 0,
      rating: 0,
      navigation: body.navigation || {
        slug: "product",
        title: "محصول",
        categoryIds: [1],
        parent: null
      },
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

    products.push(newProduct);
    writeProducts(products);

    return NextResponse.json({
      success: true,
      message: "محصول با موفقیت ایجاد شد",
      data: newProduct
    }, { status: 201 });

  } catch (error) {
    console.error("Error creating product:", error);
    return NextResponse.json({
      success: false,
      message: "خطا در ایجاد محصول"
    }, { status: 500 });
  }
}