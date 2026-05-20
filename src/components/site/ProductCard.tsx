import { Link } from "@tanstack/react-router";
import { formatINR } from "@/lib/cart";
import { type Product, stockLabel } from "@/lib/products";

export function ProductCard({ product }: { product: Product }) {
  const total = product.sizes.reduce((s, v) => s + v.stock, 0);
  const stock = stockLabel(total);

  return (
    <Link
      to="/product/$id"
      params={{ id: product.id }}
      className="group block"
    >
      <div className="relative overflow-hidden bg-surface aspect-[4/5]">
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          width={900}
          height={1100}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {product.isNew && (
          <span className="absolute top-3 left-3 bg-primary text-primary-foreground text-[10px] font-bold px-2 py-1 tracking-widest">NEW</span>
        )}
        {stock.tone === "out" && (
          <span className="absolute top-3 right-3 bg-background/80 text-foreground text-[10px] px-2 py-1 tracking-widest">SOLD OUT</span>
        )}
        <div className="absolute inset-x-0 bottom-0 translate-y-full group-hover:translate-y-0 transition-transform bg-primary text-primary-foreground text-center py-2 font-display tracking-widest text-sm">
          View Product →
        </div>
      </div>
      <div className="mt-3 flex items-start justify-between gap-3">
        <div>
          <div className="text-xs text-muted-foreground uppercase tracking-wider">{product.category}</div>
          <div className="font-display text-xl leading-tight mt-0.5">{product.name}</div>
        </div>
        <div className="text-right">
          <div className="font-display text-xl">{formatINR(product.price)}</div>
          <div className={`text-[10px] mt-0.5 tracking-widest ${stock.tone === "out" ? "text-destructive" : stock.tone === "low" ? "text-primary" : "text-muted-foreground"}`}>
            {stock.label}
          </div>
        </div>
      </div>
    </Link>
  );
}
