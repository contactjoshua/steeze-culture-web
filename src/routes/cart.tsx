import { createFileRoute, Link } from "@tanstack/react-router";
import { Trash2, ArrowRight, ShoppingBag, Tag } from "lucide-react";
import { useState } from "react";
import { formatINR, useCart } from "@/lib/cart";
import { useProducts } from "@/lib/use-products";

export const Route = createFileRoute("/cart")({
  head: () => ({ meta: [{ title: "Cart — Steeze Culture" }] }),
  component: CartPage,
});

function CartPage() {
  const { items, remove, setQty, count, coupon, couponError, applyCoupon, removeCoupon } = useCart();
  const { data: allProducts } = useProducts();
  const [couponCode, setCouponCode] = useState("");

  const subtotal = items.reduce((s, it) => {
    const p = allProducts?.find(p => p.id === it.productId);
    const price = p?.price ?? it.price ?? 0;
    return s + price * it.quantity;
  }, 0);

  const shipping = subtotal === 0 ? 0 : subtotal >= 1999 ? 0 : 99;
  const discount = coupon ? Math.min(coupon.discount, subtotal) : 0;
  const total = subtotal + shipping - discount;

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 sm:px-6 py-24 text-center">
        <ShoppingBag size={48} className="mx-auto text-muted-foreground" />
        <h1 className="font-display text-5xl mt-4">Cart Is Empty</h1>
        <p className="text-muted-foreground mt-2">Nothing in the bag yet. Go find your fit.</p>
        <Link to="/shop" className="mt-8 inline-block bg-primary text-primary-foreground px-7 py-4 font-display tracking-widest text-sm">
          Shop The Drop
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10 md:py-16">
      <div className="mb-8">
        <div className="text-xs tracking-[0.3em] text-primary font-display">YOUR BAG</div>
        <h1 className="font-display text-6xl mt-1">Cart ({count})</h1>
      </div>

      <div className="grid lg:grid-cols-[1fr_380px] gap-10">
        <div className="space-y-4">
          {items.map(it => {
            const p = allProducts?.find(p => p.id === it.productId);
            const name = p?.name ?? it.productId;
            const image = p?.image ?? "";
            const category = p?.category ?? "";
            const price = p?.price ?? it.price ?? 0;
            return (
              <div key={it.productId + it.size} className="flex gap-4 border border-border p-4 bg-surface">
                <Link to="/product/$id" params={{ id: it.productId }} className="w-24 h-28 sm:w-28 sm:h-32 bg-background shrink-0 overflow-hidden">
                  {image ? <img src={image} alt={name} width={200} height={250} loading="lazy" className="w-full h-full object-cover" /> : <div className="w-full h-full bg-surface-2" />}
                </Link>
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    {category && <div className="text-xs text-muted-foreground tracking-widest">{category.toUpperCase()}</div>}
                    <Link to="/product/$id" params={{ id: it.productId }} className="font-display text-xl hover:text-primary">
                      {name}
                    </Link>
                    <div className="text-sm text-muted-foreground mt-0.5">Size: {it.size}</div>
                  </div>
                  <div className="flex items-end justify-between gap-3">
                    <div className="flex items-center border border-border">
                      <button onClick={() => setQty(it.productId, it.size, it.quantity - 1)} className="w-8 h-8 hover:bg-surface-2">−</button>
                      <span className="w-8 text-center">{it.quantity}</span>
                      <button onClick={() => setQty(it.productId, it.size, it.quantity + 1)} className="w-8 h-8 hover:bg-surface-2">+</button>
                    </div>
                    <div className="text-right">
                      <div className="font-display text-xl">{formatINR(price * it.quantity)}</div>
                      <button onClick={() => remove(it.productId, it.size)} className="text-xs text-muted-foreground hover:text-destructive inline-flex items-center gap-1 mt-1">
                        <Trash2 size={12} /> Remove
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <aside className="border border-border p-6 h-fit bg-surface lg:sticky lg:top-24">
          <h2 className="font-display text-2xl tracking-widest">Order Summary</h2>

          <div className="mt-5">
            {coupon ? (
              <div className="flex items-center justify-between bg-primary/10 border border-primary px-3 py-2">
                <div className="flex items-center gap-2 text-sm">
                  <Tag size={14} className="text-primary" />
                  <span className="font-display tracking-widest text-primary">{coupon.code}</span>
                  <span className="text-muted-foreground">−{formatINR(discount)}</span>
                </div>
                <button onClick={removeCoupon} className="text-xs text-muted-foreground hover:text-destructive">Remove</button>
              </div>
            ) : (
              <div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Coupon code"
                    value={couponCode}
                    onChange={e => setCouponCode(e.target.value)}
                    onKeyDown={e => { if (e.key === "Enter") { applyCoupon(couponCode).then(() => setCouponCode("")); } }}
                    className="flex-1 bg-surface border border-border px-3 py-2 text-sm outline-none focus:border-primary uppercase tracking-widest"
                  />
                  <button
                    onClick={() => { applyCoupon(couponCode).then(() => setCouponCode("")); }}
                    className="bg-surface border border-border px-4 py-2 text-sm font-display tracking-widest hover:border-primary hover:text-primary transition"
                  >
                    Apply
                  </button>
                </div>
                {couponError && <div className="text-xs text-destructive mt-1">{couponError}</div>}
              </div>
            )}
          </div>

          <div className="space-y-2 text-sm mt-5">
            <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span>{formatINR(subtotal)}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Shipping</span><span>{shipping === 0 ? "FREE" : formatINR(shipping)}</span></div>
            {discount > 0 && (
              <div className="flex justify-between text-primary"><span>Coupon ({coupon!.code})</span><span>−{formatINR(discount)}</span></div>
            )}
            {subtotal > 0 && subtotal < 1999 && (
              <div className="text-xs text-primary">Add {formatINR(1999 - subtotal)} more for free shipping</div>
            )}
          </div>
          <div className="border-t border-border mt-4 pt-4 flex justify-between items-baseline">
            <span className="font-display text-xl tracking-widest">Total</span>
            <span className="font-display text-2xl text-primary">{formatINR(total)}</span>
          </div>
          <Link to="/checkout-address" className="mt-5 w-full bg-primary text-primary-foreground py-4 font-display tracking-widest flex items-center justify-center gap-2 hover:bg-primary/90 transition">
            Checkout <ArrowRight size={16} />
          </Link>
          <div className="text-[10px] text-muted-foreground text-center mt-3 tracking-widest">
            UPI · GPAY · PHONEPE · CARDS
          </div>
        </aside>
      </div>
    </div>
  );
}
