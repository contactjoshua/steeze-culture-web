import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, useEffect, type FormEvent } from "react";
import { ArrowRight, MapPin } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { useCart, formatINR } from "@/lib/cart";
import { useProducts } from "@/lib/use-products";

export const Route = createFileRoute("/_authenticated/checkout-address")({
  head: () => ({ meta: [{ title: "Delivery Address — Steeze Culture" }] }),
  component: CheckoutAddressPage,
});

interface Address {
  full_name: string;
  phone: string;
  address_line1: string;
  address_line2: string;
  landmark: string;
  city: string;
  state: string;
  pincode: string;
}

const EMPTY: Address = {
  full_name: "",
  phone: "",
  address_line1: "",
  address_line2: "",
  landmark: "",
  city: "",
  state: "",
  pincode: "",
};

const INDIAN_STATES = [
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh",
  "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka",
  "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram",
  "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu",
  "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal",
  "Delhi", "Chandigarh", "Puducherry", "Jammu and Kashmir", "Ladakh",
  "Andaman and Nicobar Islands", "Dadra and Nagar Haveli and Daman and Diu", "Lakshadweep",
];

function CheckoutAddressPage() {
  const { user } = useAuth();
  const { items, coupon } = useCart();
  const { data: allProducts } = useProducts();
  const navigate = useNavigate();
  const [form, setForm] = useState<Address>(EMPTY);
  const [loading, setLoading] = useState(false);
  const [loadingAddr, setLoadingAddr] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const subtotal = items.reduce((s, it) => {
    const p = allProducts?.find(pr => pr.id === it.productId);
    return s + (p?.price ?? it.price ?? 0) * it.quantity;
  }, 0);
  const shipping = subtotal === 0 ? 0 : subtotal >= 1999 ? 0 : 99;
  const discount = coupon ? Math.min(coupon.discount, subtotal) : 0;
  const total = subtotal + shipping - discount;

  useEffect(() => {
    if (!user) return;
    (async () => {
      const { data } = await (supabase as any).from("addresses")
        .select("*")
        .eq("user_id", user.id)
        .order("is_default", { ascending: false })
        .limit(1)
        .maybeSingle();
      if (data) {
        setForm({
          full_name: data.full_name || "",
          phone: data.phone || "",
          address_line1: data.address_line1 || "",
          address_line2: data.address_line2 || "",
          landmark: data.landmark || "",
          city: data.city || "",
          state: data.state || "",
          pincode: data.pincode || "",
        });
      }
      setLoadingAddr(false);
    })();
  }, [user]);

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 sm:px-6 py-24 text-center">
        <h1 className="font-display text-5xl">Cart Is Empty</h1>
        <p className="text-muted-foreground mt-2">Add some items before checking out.</p>
        <Link to="/shop" className="mt-8 inline-block bg-primary text-primary-foreground px-7 py-4 font-display tracking-widest text-sm">
          Shop The Drop
        </Link>
      </div>
    );
  }

  const set = (key: keyof Address, val: string) => setForm(prev => ({ ...prev, [key]: val }));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      // Upsert address for this user
      const { error: addrErr } = await (supabase as any).from("addresses").upsert(
        {
          user_id: user!.id,
          full_name: form.full_name.trim(),
          phone: form.phone.trim(),
          address_line1: form.address_line1.trim(),
          address_line2: form.address_line2.trim(),
          landmark: form.landmark.trim(),
          city: form.city.trim(),
          state: form.state,
          pincode: form.pincode.trim(),
          is_default: true,
        },
        { onConflict: "user_id, is_default" }
      );
      if (addrErr) throw addrErr;

      // Store address in sessionStorage for the payment page
      sessionStorage.setItem("steeze_checkout_address", JSON.stringify(form));
      navigate({ to: "/checkout-payment" as any });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save address");
    } finally {
      setLoading(false);
    }
  };

  if (loadingAddr) {
    return (
      <div className="min-h-[60vh] grid place-items-center">
        <div className="text-xs tracking-[0.3em] text-muted-foreground font-display">LOADING...</div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-10 md:py-16">
      <div className="mb-8">
        <div className="text-xs tracking-[0.3em] text-primary font-display">STEP 1 OF 2</div>
        <h1 className="font-display text-5xl mt-1 flex items-center gap-3">
          <MapPin size={32} /> Delivery Address
        </h1>
      </div>

      <div className="grid lg:grid-cols-[1fr_300px] gap-10">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs tracking-widest text-muted-foreground font-display block mb-1">FULL NAME *</label>
              <input type="text" value={form.full_name} onChange={e => set("full_name", e.target.value)}
                required minLength={2} maxLength={100}
                className="w-full bg-surface border border-border px-4 py-3 focus:border-primary outline-none" />
            </div>
            <div>
              <label className="text-xs tracking-widest text-muted-foreground font-display block mb-1">PHONE *</label>
              <input type="tel" value={form.phone} onChange={e => set("phone", e.target.value)}
                required pattern="[0-9]{10}" maxLength={10} placeholder="10-digit mobile"
                className="w-full bg-surface border border-border px-4 py-3 focus:border-primary outline-none" />
            </div>
          </div>

          <div>
            <label className="text-xs tracking-widest text-muted-foreground font-display block mb-1">ADDRESS LINE 1 *</label>
            <input type="text" value={form.address_line1} onChange={e => set("address_line1", e.target.value)}
              required minLength={5} maxLength={200} placeholder="House/Flat No., Building, Street"
              className="w-full bg-surface border border-border px-4 py-3 focus:border-primary outline-none" />
          </div>

          <div>
            <label className="text-xs tracking-widest text-muted-foreground font-display block mb-1">ADDRESS LINE 2</label>
            <input type="text" value={form.address_line2} onChange={e => set("address_line2", e.target.value)}
              maxLength={200} placeholder="Area, Colony (optional)"
              className="w-full bg-surface border border-border px-4 py-3 focus:border-primary outline-none" />
          </div>

          <div>
            <label className="text-xs tracking-widest text-muted-foreground font-display block mb-1">LANDMARK <span className="text-muted-foreground/60">(optional)</span></label>
            <input type="text" value={form.landmark} onChange={e => set("landmark", e.target.value)}
              maxLength={200} placeholder="Near..."
              className="w-full bg-surface border border-border px-4 py-3 focus:border-primary outline-none" />
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="text-xs tracking-widest text-muted-foreground font-display block mb-1">CITY *</label>
              <input type="text" value={form.city} onChange={e => set("city", e.target.value)}
                required minLength={2} maxLength={100}
                className="w-full bg-surface border border-border px-4 py-3 focus:border-primary outline-none" />
            </div>
            <div>
              <label className="text-xs tracking-widest text-muted-foreground font-display block mb-1">STATE *</label>
              <select value={form.state} onChange={e => set("state", e.target.value)} required
                className="w-full bg-surface border border-border px-4 py-3 focus:border-primary outline-none">
                <option value="">Select</option>
                {INDIAN_STATES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs tracking-widest text-muted-foreground font-display block mb-1">PINCODE *</label>
              <input type="text" value={form.pincode} onChange={e => set("pincode", e.target.value)}
                required pattern="[0-9]{6}" maxLength={6} placeholder="6 digits"
                className="w-full bg-surface border border-border px-4 py-3 focus:border-primary outline-none" />
            </div>
          </div>

          {error && <div className="text-sm text-destructive">{error}</div>}

          <button type="submit" disabled={loading}
            className="w-full bg-primary text-primary-foreground py-4 font-display tracking-widest flex items-center justify-center gap-2 hover:bg-primary/90 transition disabled:opacity-50">
            {loading ? "SAVING..." : "CONTINUE TO PAYMENT"} <ArrowRight size={16} />
          </button>
        </form>

        <aside className="border border-border p-5 h-fit bg-surface lg:sticky lg:top-24">
          <h2 className="font-display text-lg tracking-widest mb-3">Order Summary</h2>
          <div className="space-y-1 text-sm">
            <div className="flex justify-between"><span className="text-muted-foreground">Items ({items.length})</span><span>{formatINR(subtotal)}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Shipping</span><span>{shipping === 0 ? "FREE" : formatINR(shipping)}</span></div>
            {discount > 0 && <div className="flex justify-between text-primary"><span>Discount</span><span>-{formatINR(discount)}</span></div>}
          </div>
          <div className="border-t border-border mt-3 pt-3 flex justify-between items-baseline">
            <span className="font-display tracking-widest">Total</span>
            <span className="font-display text-xl text-primary">{formatINR(total)}</span>
          </div>
        </aside>
      </div>

      <Link to="/cart" className="block mt-8 text-center text-xs text-muted-foreground hover:text-primary tracking-widest">
        &larr; BACK TO CART
      </Link>
    </div>
  );
}
