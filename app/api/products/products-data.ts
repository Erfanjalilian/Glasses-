import fs from "fs/promises";
import path from "path";

export interface ProductPhoto {
  id: number;
  original: string;
  xs: string;
  sm: string;
  md: string;
  lg: string;
}

export interface Attribute {
  id: number;
  unit: string;
  type: { name: string; value: number; description: null };
  title: string;
  value: string;
  selected_values: null;
  required: boolean;
}

export interface AttributeGroup {
  title: string;
  attributes: Attribute[];
}

export interface CategoryItem {
  id: number;
  title: string;
  slug: string;
  placeholder?: null;
  parent?: any;
}

export interface Vendor {
  title: string;
}

export interface Product {
  id: number;
  title: string;
  price: number;
  primary_price: number;
  photo: ProductPhoto;
  photos: ProductPhoto[];
  description: string;
  category: {
    id: number;
    title: string;
    parent: any;
  } | null;
  category_list: CategoryItem[];
  attribute_groups: AttributeGroup[];
  vendor?: Vendor | null;
  inventory: number;
  is_available: boolean;
  is_saleable: boolean;
  status?: { name: string; value: number; description: null };
  rating?: number;
  review_count?: number;
}

const DATA_PATH = path.join(process.cwd(), "data", "products.json");

export async function readProducts(): Promise<Product[]> {
  try {
    const raw = await fs.readFile(DATA_PATH, "utf8");
    const parsed = JSON.parse(raw);

    if (!Array.isArray(parsed)) {
      throw new Error("Invalid products file format");
    }

    return parsed;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      await writeProducts([]);
      return [];
    }
    throw error;
  }
}

export async function writeProducts(products: Product[]): Promise<void> {
  const payload = JSON.stringify(products, null, 2);
  await fs.writeFile(DATA_PATH, payload, "utf8");
}

export function getProductBrand(product: Product): string {
  const brandAttribute = product.attribute_groups
    .flatMap((group) => group.attributes)
    .find((attr) => attr.title === "برند" || attr.title === "brand");

  if (brandAttribute?.value) {
    return brandAttribute.value;
  }

  if (product.vendor?.title) {
    return product.vendor.title;
  }

  return "";
}

export function getProductCategoryTitle(product: Product): string {
  if (product.category?.title) {
    return product.category.title;
  }

  if (product.category_list?.length > 0) {
    return product.category_list[0].title;
  }

  return "";
}

export function getProductImage(product: Product): string {
  return (
    product.photo?.md ||
    product.photo?.sm ||
    product.photo?.original ||
    "/Images/product-placeholder.jpg"
  );
}

export function hasDiscount(product: Product): boolean {
  return product.price < product.primary_price;
}
