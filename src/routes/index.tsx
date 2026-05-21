import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import hero from "@/assets/Streetz.png";
import { CATEGORIES } from "@/lib/products";
import { useProducts } from "@/lib/use-products";
import { ProductCard } from "@/components/site/ProductCard";

export const Route = createFileRoute("/")({
  component: Index,
});

function Index() {
  const { data: allProducts = [] } = useProducts();
  const featured = allProducts.filter(p => p.isFeatured).slice(0, 3).concat(
    allProducts.filter(p => !p.isFeatured).slice(0, Math.max(0, 3 - allProducts.filter(p => p.isFeatured).length))
  ).slice(0, 3);
  const newArrivals = allProducts.filter(p => p.isNew);

  return (
    <div>
      <section className="relative overflow-hidden bg-background">
        <div className="relative min-h-[600px] md:min-h-[700px]">
          <img
            src={hero}
            alt="Steeze Culture campaign"
            width={5016}
            height={5016}
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-background/50 via-transparent to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-background/40 via-transparent to-transparent" />
          <div className="absolute inset-0 grain opacity-5" />

          <div className="relative h-full mx-auto max-w-7xl px-4 sm:px-6 flex flex-col justify-end pb-16 md:justify-center md:pb-0">
            <div className="max-w-2xl">
              <div className="flex items-center gap-3 mb-5">
                <div className="h-px w-12 bg-primary" />
                <span className="text-xs tracking-[0.3em] text-primary font-display">DROP 01 / 2027</span>
              </div>
              <h1 className="font-display text-[14vw] sm:text-7xl md:text-8xl leading-[0.85] tracking-tight">
                Steeze<br />
                <span className="text-primary text-glow">Culture.</span>
              </h1>
              <p className="mt-6 font-display text-2xl md:text-3xl tracking-widest text-foreground/90">
                For The Streets.
              </p>
              <p className="mt-3 text-muted-foreground max-w-md">
                Heavyweight cuts, tactical silhouettes, and unapologetic graphics. Built in India, worn worldwide.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link to="/shop" className="bg-primary text-primary-foreground px-7 py-4 font-display tracking-widest text-sm inline-flex items-center gap-2 hover:bg-primary/90 transition">
                  Shop The Drop <ArrowRight size={16} />
                </Link>
                <Link to="/about" className="border border-foreground/30 text-foreground px-7 py-4 font-display tracking-widest text-sm hover:border-primary hover:text-primary transition">
                  The Story
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="border-y border-border bg-primary overflow-hidden py-3">
        <div className="ticker flex whitespace-nowrap font-display tracking-widest text-sm text-primary-foreground">
          {Array.from({ length: 2 }).map((_, i) => (
            <span key={i} className="flex shrink-0">
              {["FREE SHIPPING OVER ₹1999","COD AVAILABLE","UPI · GPAY · PHONEPE","NEW DROPS EVERY FRIDAY","MADE IN INDIA"].concat(["FREE SHIPPING OVER ₹1999","COD AVAILABLE","UPI · GPAY · PHONEPE","NEW DROPS EVERY FRIDAY","MADE IN INDIA"]).map((t,j) => (
                <span key={j} className="mx-8 flex items-center gap-8">
                  {t} <span className="text-primary">&bull;</span>
                </span>
              ))}
            </span>
          ))}
        </div>
      </div>

      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-20">
        <div className="flex items-end justify-between mb-8">
          <div>
            <div className="text-xs tracking-[0.3em] text-primary font-display">01 — CATEGORIES</div>
            <h2 className="font-display text-5xl md:text-6xl mt-2">Shop By Vibe</h2>
          </div>
          <Link to="/shop" className="hidden md:inline-flex items-center gap-2 text-sm font-display tracking-widest text-muted-foreground hover:text-primary">
            View All <ArrowRight size={14} />
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {CATEGORIES.map((c) => (
            <Link
              key={c}
              to="/shop"
              search={{ category: c }}
              className="group relative aspect-square bg-surface border border-border overflow-hidden hover:border-primary transition"
            >
              <div className="absolute inset-0 grain opacity-30" />
              <div className="absolute inset-0 grid place-items-center">
                <span className="font-display text-2xl md:text-3xl text-center px-3 group-hover:text-primary transition">{c}</span>
              </div>
              <div className="absolute bottom-3 right-3 text-xs text-muted-foreground group-hover:text-primary transition">→</div>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-12">
        <div className="flex items-end justify-between mb-8">
          <div>
            <div className="text-xs tracking-[0.3em] text-primary font-display">02 — FEATURED</div>
            <h2 className="font-display text-5xl md:text-6xl mt-2">Loud By Default</h2>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {featured.map(p => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-20">
        <div className="flex items-end justify-between mb-8">
          <div>
            <div className="text-xs tracking-[0.3em] text-primary font-display">03 — NEW</div>
            <h2 className="font-display text-5xl md:text-6xl mt-2">Fresh Out The Studio</h2>
          </div>
          <Link to="/shop" className="hidden md:inline-flex items-center gap-2 text-sm font-display tracking-widest text-muted-foreground hover:text-primary">
            All Drops <ArrowRight size={14} />
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {newArrivals.map(p => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>
    </div>
  );
}
