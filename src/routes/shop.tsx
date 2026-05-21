import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { CATEGORIES, type Category } from "@/lib/products";
import { useProducts } from "@/lib/use-products";
import { ProductCard } from "@/components/site/ProductCard";
import streetGarage from "@/assets/street-garage.png";

type Search = { category?: Category };

export const Route = createFileRoute("/shop")({
  validateSearch: (s: Record<string, unknown>): Search => ({
    category: (s.category as Category) || undefined,
  }),
  head: () => ({
    meta: [
      { title: "Shop — Steeze Culture" },
      { name: "description", content: "Browse the full Steeze Culture drop. Filter by category, size and price." },
    ],
  }),
  component: Shop,
});

function Shop() {
  const { category: initial } = Route.useSearch();
  const { data: allProducts = [], isLoading } = useProducts();
  const [cat, setCat] = useState<Category | "All">(initial ?? "All");
  const [maxPrice, setMaxPrice] = useState(5000);
  const [inStockOnly, setInStockOnly] = useState(false);

  const products = useMemo(() => allProducts.filter(p => {
    if (cat !== "All" && p.category !== cat) return false;
    if (p.price > maxPrice) return false;
    if (inStockOnly && p.sizes.every(s => s.stock === 0)) return false;
    return true;
  }), [allProducts, cat, maxPrice, inStockOnly]);

  return (
    <div className="relative min-h-screen">
      <div className="fixed inset-0 z-0 pointer-events-none" aria-hidden="true">
        <img
          src={streetGarage}
          alt=""
          className="w-full h-full object-cover object-top"
        />
      </div>
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 py-10 md:py-16">
        <div className="mb-10">
          <div className="text-xs tracking-[0.3em] text-primary font-display">THE FULL DROP</div>
          <h1 className="font-display text-6xl md:text-7xl mt-1">Shop All</h1>
        </div>

      <div className="grid md:grid-cols-[240px_1fr] gap-10">
        <aside className="space-y-8">
          <div>
            <h3 className="font-display text-lg mb-3 text-muted-foreground tracking-widest">Category</h3>
            <div className="flex md:flex-col flex-wrap gap-2">
              {(["All", ...CATEGORIES] as const).map(c => (
                <button
                  key={c}
                  onClick={() => setCat(c)}
                  className={`text-left px-3 py-1.5 text-sm border ${cat === c ? "border-primary text-primary bg-primary/10" : "border-border text-foreground/80 hover:border-foreground/40"}`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
          <div>
            <h3 className="font-display text-lg mb-3 text-muted-foreground tracking-widest">Max Price</h3>
            <input
              type="range"
              min={500}
              max={5000}
              step={100}
              value={maxPrice}
              onChange={e => setMaxPrice(parseInt(e.target.value))}
              className="w-full accent-primary"
            />
            <div className="text-sm mt-1">Up to ₹{maxPrice.toLocaleString("en-IN")}</div>
          </div>
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={e => setInStockOnly(e.target.checked)}
              className="accent-primary"
            />
            In stock only
          </label>
        </aside>

        <div>
          {isLoading && <div className="text-sm text-muted-foreground mb-4">Loading products…</div>}
          <div className="text-sm text-muted-foreground mb-4">{products.length} products</div>
          {products.length === 0 ? (
            <div className="border border-border p-10 text-center text-muted-foreground">
              No products match these filters.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          )}
        </div>
      </div>
    </div>
    </div>
  );
}
