import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { CreditCard, CheckCircle } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useCart, formatINR } from "@/lib/cart";
import { useProducts } from "@/lib/use-products";

export const Route = createFileRoute("/_authenticated/checkout-payment")({
  head: () => ({ meta: [{ title: "Payment — Steeze Culture" }] }),
  component: CheckoutPaymentPage,
});

function CheckoutPaymentPage() {
  const { user } = useAuth();
  const { items, coupon, clear } = useCart();
  const { data: allProducts } = useProducts();
  const navigate = useNavigate();
  const [address, setAddress] = useState<Record<string, string> | null>(null);
  const [placing, setPlacing] = useState(false);
  const [placed, setPlaced] = useState(false);

  useEffect(() => {
    const raw = sessionStorage.getItem("steeze_checkout_address");
    if (raw) {
      setAddress(JSON.parse(raw));
    } else {
      navigate({ to: "/checkout-address" as any });
    }
  }, [navigate]);

  const subtotal = items.reduce((s, it) => {
    const p = allProducts?.find(pr => pr.id === it.productId);
    return s + (p?.price ?? it.price ?? 0) * it.quantity;
  }, 0);
  const shipping = subtotal === 0 ? 0 : subtotal >= 1999 ? 0 : 99;
  const discount = coupon ? Math.min(coupon.discount, subtotal) : 0;
  const total = subtotal + shipping - discount;

  const handlePlaceOrder = async () => {
    setPlacing(true);
    // Simulate payment processing
    await new Promise(r => setTimeout(r, 1500));
    sessionStorage.removeItem("steeze_checkout_address");
    clear();
    setPlaced(true);
  };

  if (placed) {
    return (
      <div className="mx-auto max-w-md px-4 sm:px-6 py-24 text-center">
        <CheckCircle size={56} className="mx-auto text-primary" />
        <h1 className="font-display text-5xl mt-4">Order Placed!</h1>
        <p className="text-muted-foreground mt-2">Thank you for shopping with Steeze Culture. We'll send you a confirmation email shortly.</p>
        <Link to="/account" className="mt-8 inline-block bg-primary text-primary-foreground px-7 py-4 font-display tracking-widest text-sm">
          View Orders
        </Link>
      </div>
    );
  }

  if (!address || items.length === 0) return null;

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-10 md:py-16">
      <div className="mb-8">
        <div className="text-xs tracking-[0.3em] text-primary font-display">STEP 2 OF 2</div>
        <h1 className="font-display text-5xl mt-1 flex items-center gap-3">
          <CreditCard size={32} /> Payment
        </h1>
      </div>

      <div className="grid lg:grid-cols-[1fr_300px] gap-10">
        <div className="space-y-6">
          <div className="border border-border p-5 bg-surface">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-display tracking-widest text-sm">DELIVERING TO</h3>
              <Link to="/checkout-address" className="text-xs text-primary hover:underline">Change</Link>
            </div>
            <div className="text-sm space-y-0.5">
              <div className="font-medium">{address.full_name}</div>
              <div className="text-muted-foreground">{address.address_line1}</div>
              {address.address_line2 && <div className="text-muted-foreground">{address.address_line2}</div>}
              {address.landmark && <div className="text-muted-foreground">Landmark: {address.landmark}</div>}
              <div className="text-muted-foreground">{address.city}, {address.state} {address.pincode}</div>
              <div className="text-muted-foreground">Phone: {address.phone}</div>
            </div>
          </div>

          <div className="border border-border p-5 bg-surface">
            <h3 className="font-display tracking-widest text-sm mb-3">PAYMENT METHOD</h3>
            <div className="space-y-3">
              {["UPI (GPay / PhonePe / Paytm)", "Credit / Debit Card", "Cash on Delivery"].map((method) => (
                <label key={method} className="flex items-center gap-3 p-3 border border-border hover:border-primary cursor-pointer transition">
                  <input type="radio" name="payment" value={method} defaultChecked={method.startsWith("UPI")}
                    className="accent-primary" />
                  <span className="text-sm">{method}</span>
                </label>
              ))}
            </div>
          </div>

          <button onClick={handlePlaceOrder} disabled={placing}
            className="w-full bg-primary text-primary-foreground py-4 font-display tracking-widest flex items-center justify-center gap-2 hover:bg-primary/90 transition disabled:opacity-50">
            {placing ? "PLACING ORDER..." : `PLACE ORDER \u00B7 ${formatINR(total)}`}
          </button>
        </div>

        <aside className="border border-border p-5 h-fit bg-surface lg:sticky lg:top-24">
          <h2 className="font-display text-lg tracking-widest mb-3">Order Summary</h2>
          <div className="space-y-2 text-sm">
            {items.map(it => {
              const p = allProducts?.find(pr => pr.id === it.productId);
              return (
                <div key={it.productId + it.size} className="flex justify-between">
                  <span className="text-muted-foreground truncate max-w-[180px]">{p?.name ?? it.productId} ({it.size}) x{it.quantity}</span>
                  <span>{formatINR((p?.price ?? it.price ?? 0) * it.quantity)}</span>
                </div>
              );
            })}
          </div>
          <div className="border-t border-border mt-3 pt-2 space-y-1 text-sm">
            <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span>{formatINR(subtotal)}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Shipping</span><span>{shipping === 0 ? "FREE" : formatINR(shipping)}</span></div>
            {discount > 0 && <div className="flex justify-between text-primary"><span>Discount</span><span>-{formatINR(discount)}</span></div>}
          </div>
          <div className="border-t border-border mt-2 pt-2 flex justify-between items-baseline">
            <span className="font-display tracking-widest">Total</span>
            <span className="font-display text-xl text-primary">{formatINR(total)}</span>
          </div>
        </aside>
      </div>

      <Link to="/checkout-address" className="block mt-8 text-center text-xs text-muted-foreground hover:text-primary tracking-widest">
        &larr; BACK TO ADDRESS
      </Link>
    </div>
  );
}
