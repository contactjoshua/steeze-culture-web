import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Star, ShoppingBag, Truck, Shield, RotateCcw } from "lucide-react";
import { getProduct, stockLabel, type Product } from "@/lib/products";
import { useProduct } from "@/lib/use-products";
import { formatINR, useCart } from "@/lib/cart";

export const Route = createFileRoute("/product/$id")({
  loader: ({ params }) => {
    const product = getProduct(params.id);
    return { product } as { product: ReturnType<typeof getProduct> };
  },
  head: ({ loaderData }) => ({
    meta: loaderData?.product
      ? [
          { title: `${loaderData.product.name} — Steeze Culture` },
          { name: "description", content: loaderData.product.description },
          { property: "og:title", content: loaderData.product.name },
          { property: "og:description", content: loaderData.product.description },
          { property: "og:image", content: loaderData.product.image },
        ]
      : [],
  }),
  component: ProductPage,
  notFoundComponent: () => (
    <div className="p-20 text-center">
      <h1 className="font-display text-4xl">Product not found</h1>
      <Link to="/shop" className="text-primary mt-4 inline-block">← Back to Shop</Link>
    </div>
  ),
});

function ProductPage() {
  const loaderData = Route.useLoaderData() as { product: Product | undefined };
  const params = Route.useParams();
  const { data: dbProduct } = useProduct(params.id);
  const product = dbProduct ?? loaderData.product;
  const { add } = useCart();
  const [size, setSize] = useState<string | null>(null);
  const [added, setAdded] = useState(false);

  if (!product) return (
    <div className="p-20 text-center">
      <h1 className="font-display text-4xl">Loading...</h1>
    </div>
  );

  const total = product.sizes.reduce((s, v) => s + v.stock, 0);
  const stock = stockLabel(total);
  const selectedStock = size ? product.sizes.find(s => s.size === size)?.stock ?? 0 : 0;

  const handleAdd = () => {
    if (!size) return;
    add(product.id, size, 1, product.price);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10">
      <nav className="text-xs text-muted-foreground mb-6 tracking-widest">
        <Link to="/" className="hover:text-primary">HOME</Link> / {" "}
        <Link to="/shop" className="hover:text-primary">SHOP</Link> / {" "}
        <span className="text-foreground">{product.category.toUpperCase()}</span>
      </nav>

      <div className="grid lg:grid-cols-2 gap-10 lg:gap-16">
        <div className="bg-surface aspect-[4/5] overflow-hidden">
          <img src={product.image} alt={product.name} width={900} height={1100} className="w-full h-full object-cover" />
        </div>

        <div>
          <div className="text-xs tracking-[0.3em] text-primary font-display">{product.category.toUpperCase()}</div>
          <h1 className="font-display text-5xl md:text-6xl mt-1 leading-none">{product.name}</h1>

          <div className="flex items-center gap-4 mt-4">
            <div className="font-display text-3xl text-primary">{formatINR(product.price)}</div>
            <div className={`text-xs tracking-widest px-2 py-1 border ${stock.tone === "out" ? "border-destructive text-destructive" : stock.tone === "low" ? "border-primary text-primary" : "border-border text-muted-foreground"}`}>
              {stock.label.toUpperCase()}
            </div>
          </div>

          <div className="flex items-center gap-2 mt-3 text-sm">
            <div className="flex text-primary">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} size={14} fill={i < 4 ? "currentColor" : "none"} />
              ))}
            </div>
            <span className="text-muted-foreground">4.6 · 128 reviews</span>
          </div>

          <p className="text-foreground/80 mt-6 leading-relaxed">{product.description}</p>

          <div className="mt-8">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-display tracking-widest text-sm text-muted-foreground">Select Size</h3>
              <button className="text-xs text-muted-foreground hover:text-primary underline">Size Guide</button>
            </div>
            <div className="flex flex-wrap gap-2">
              {product.sizes.map(s => {
                const out = s.stock === 0;
                const isSel = size === s.size;
                return (
                  <button
                    key={s.size}
                    disabled={out}
                    onClick={() => setSize(s.size)}
                    className={`px-4 py-3 min-w-[60px] border text-sm font-display tracking-wider transition
                      ${out ? "border-border text-muted-foreground line-through cursor-not-allowed" :
                        isSel ? "border-primary bg-primary text-primary-foreground" :
                        "border-border hover:border-foreground"}`}
                  >
                    {s.size}
                  </button>
                );
              })}
            </div>
            {size && selectedStock > 0 && selectedStock < 5 && (
              <div className="text-xs text-primary mt-2">Only {selectedStock} left in {size}</div>
            )}
          </div>

          <button
            onClick={handleAdd}
            disabled={!size || stock.tone === "out"}
            className="mt-6 w-full bg-primary text-primary-foreground py-4 font-display tracking-widest text-lg flex items-center justify-center gap-3 hover:bg-primary/90 transition disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <ShoppingBag size={18} />
            {stock.tone === "out" ? "Sold Out" : added ? "Added To Cart" : !size ? "Select A Size" : "Add To Cart"}
          </button>

          <div className="mt-6 grid grid-cols-3 gap-3 text-xs">
            {[
              { icon: Truck, label: "Free shipping ₹1999+" },
              { icon: RotateCcw, label: "7-day returns" },
              { icon: Shield, label: "Secure checkout" },
            ].map((f, i) => (
              <div key={i} className="border border-border p-3 flex flex-col items-center gap-1 text-center text-muted-foreground">
                <f.icon size={16} className="text-primary" />
                {f.label}
              </div>
            ))}
          </div>
        </div>
      </div>

      <section className="mt-20 border-t border-border pt-12">
        <div className="flex items-end justify-between mb-6">
          <div>
            <div className="text-xs tracking-[0.3em] text-primary font-display">REVIEWS</div>
            <h2 className="font-display text-4xl mt-1">What The Streets Say</h2>
          </div>
        </div>
        <div className="grid md:grid-cols-3 gap-4">
          {[
            { name: "Arjun M.", rating: 5, text: "Fit is insane. Heavy fabric, looks even better in person." },
            { name: "Riya K.", rating: 4, text: "Loving the silhouette. Sizing runs slightly oversized — get your true size." },
            { name: "Kabir S.", rating: 5, text: "Got compliments the same day. Steeze never misses." },
          ].map((r, i) => (
            <div key={i} className="border border-border p-5">
              <div className="flex text-primary mb-2">
                {Array.from({ length: 5 }).map((_, j) => (
                  <Star key={j} size={14} fill={j < r.rating ? "currentColor" : "none"} />
                ))}
              </div>
              <p className="text-sm text-foreground/80">"{r.text}"</p>
              <div className="text-xs text-muted-foreground mt-3 tracking-widest">— {r.name.toUpperCase()}</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
