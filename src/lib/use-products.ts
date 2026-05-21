import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { PRODUCTS as STATIC_PRODUCTS, CATEGORIES, type Product, type Category } from "./products";

interface DbProduct {
  id: string;
  slug: string;
  name: string;
  description: string;
  category: string;
  price: number;
  image_url: string | null;
  is_active: boolean;
  is_featured: boolean;
  is_new: boolean;
  product_variants: { size: string; stock: number }[];
}

function toProduct(row: DbProduct): Product {
  return {
    id: row.slug,
    name: row.name,
    description: row.description,
    category: (CATEGORIES.includes(row.category as Category) ? row.category : "Accessories") as Category,
    price: row.price,
    image: row.image_url ?? "",
    sizes: row.product_variants.length > 0
      ? row.product_variants.map(v => ({ size: v.size, stock: v.stock }))
      : ["S", "M", "L", "XL", "XXL"].map(s => ({ size: s, stock: 10 })),
    isNew: row.is_new,
    isFeatured: row.is_featured,
  };
}

export function useProducts() {
  return useQuery<Product[]>({
    queryKey: ["all-products"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("products")
        .select("*, product_variants(size, stock)")
        .eq("is_active", true)
        .order("created_at", { ascending: false });

      if (error) {
        console.warn("Supabase fetch failed, using static products:", error.message);
        return STATIC_PRODUCTS;
      }

      const dbProducts = (data as unknown as DbProduct[]).map(toProduct);
      const dbSlugs = new Set(dbProducts.map(p => p.id));
      const staticOnly = STATIC_PRODUCTS.filter(p => !dbSlugs.has(p.id));

      return [...dbProducts, ...staticOnly];
    },
    staleTime: 1000 * 60 * 2,
  });
}

export function useProduct(slug: string) {
  return useQuery<Product | null>({
    queryKey: ["product", slug],
    queryFn: async () => {
      const staticProduct = STATIC_PRODUCTS.find(p => p.id === slug);

      // Try DB
      const { data, error } = await supabase
        .from("products")
        .select("*, product_variants(size, stock)")
        .eq("slug", slug)
        .eq("is_active", true)
        .maybeSingle();

      if (data) return toProduct(data as unknown as DbProduct);
      if (staticProduct) return staticProduct;
      return null;
    },
    staleTime: 1000 * 60 * 2,
  });
}
