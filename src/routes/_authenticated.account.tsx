import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Package, Heart, User as UserIcon, LogOut } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { formatINR } from "@/lib/cart";

export const Route = createFileRoute("/_authenticated/account")({
  head: () => ({ meta: [{ title: "Account — Steeze Culture" }] }),
  component: AccountPage,
});

type Tab = "profile" | "orders" | "wishlist";

function AccountPage() {
  const { user, signOut } = useAuth();
  const qc = useQueryClient();
  const [tab, setTab] = useState<Tab>("profile");

  const profileQ = useQuery({
    queryKey: ["profile", user!.id],
    queryFn: async () => {
      const { data, error } = await supabase.from("profiles").select("*").eq("id", user!.id).maybeSingle();
      if (error) throw error;
      return data;
    },
  });

  const ordersQ = useQuery({
    queryKey: ["orders", user!.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("orders")
        .select("*, order_items(*)")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
    enabled: tab === "orders",
  });

  const wishlistQ = useQuery({
    queryKey: ["wishlist", user!.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("wishlist")
        .select("id, product_id, products(name, price, image_url, slug)")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
    enabled: tab === "wishlist",
  });

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  useEffect(() => {
    if (profileQ.data) {
      setName(profileQ.data.full_name ?? "");
      setPhone(profileQ.data.phone ?? "");
    }
  }, [profileQ.data]);

  const saveProfile = async () => {
    setSavedMsg(null);
    const { error } = await supabase
      .from("profiles")
      .update({ full_name: name, phone })
      .eq("id", user!.id);
    if (error) setSavedMsg(error.message);
    else {
      setSavedMsg("Saved.");
      qc.invalidateQueries({ queryKey: ["profile", user!.id] });
    }
  };

  const removeWish = async (id: string) => {
    await supabase.from("wishlist").delete().eq("id", id);
    qc.invalidateQueries({ queryKey: ["wishlist", user!.id] });
  };

  const tabs: { id: Tab; label: string; icon: typeof UserIcon }[] = [
    { id: "profile", label: "Profile", icon: UserIcon },
    { id: "orders", label: "Orders", icon: Package },
    { id: "wishlist", label: "Wishlist", icon: Heart },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-12">
      <div className="text-xs tracking-[0.3em] text-primary font-display">ACCOUNT</div>
      <h1 className="font-display text-5xl md:text-6xl mt-1">Hey {profileQ.data?.full_name?.split(" ")[0] || "Streetkid"}</h1>
      <p className="text-muted-foreground text-sm mt-1">{user!.email}</p>

      <div className="grid md:grid-cols-[220px_1fr] gap-8 mt-10">
        {/* Sidebar */}
        <aside className="flex md:flex-col gap-1 border-b md:border-b-0 md:border-r border-border md:pr-4 pb-4 md:pb-0">
          {tabs.map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-2 px-3 py-3 text-sm font-display tracking-widest transition text-left
                ${tab === t.id ? "text-primary bg-surface" : "text-muted-foreground hover:text-foreground"}`}
            >
              <t.icon size={16} /> {t.label.toUpperCase()}
            </button>
          ))}
          <button
            onClick={signOut}
            className="flex items-center gap-2 px-3 py-3 text-sm font-display tracking-widest text-muted-foreground hover:text-primary transition mt-auto text-left"
          >
            <LogOut size={16} /> SIGN OUT
          </button>
        </aside>

        {/* Content */}
        <div className="min-h-[40vh]">
          {tab === "profile" && (
            <div className="max-w-md">
              <h2 className="font-display text-2xl mb-4">Your Details</h2>
              <div className="space-y-3">
                <div>
                  <label className="text-xs text-muted-foreground tracking-widest">FULL NAME</label>
                  <input value={name} onChange={(e) => setName(e.target.value)} maxLength={80}
                    className="w-full mt-1 bg-surface border border-border px-4 py-3 focus:border-primary outline-none" />
                </div>
                <div>
                  <label className="text-xs text-muted-foreground tracking-widest">PHONE</label>
                  <input value={phone} onChange={(e) => setPhone(e.target.value)} maxLength={20}
                    className="w-full mt-1 bg-surface border border-border px-4 py-3 focus:border-primary outline-none" />
                </div>
                <button onClick={saveProfile} className="bg-primary text-primary-foreground px-6 py-3 font-display tracking-widest text-sm">
                  SAVE
                </button>
                {savedMsg && <div className="text-sm text-primary">{savedMsg}</div>}
              </div>
            </div>
          )}

          {tab === "orders" && (
            <div>
              <h2 className="font-display text-2xl mb-4">Order History</h2>
              {ordersQ.isLoading && <div className="text-muted-foreground text-sm">Loading orders…</div>}
              {ordersQ.data?.length === 0 && (
                <div className="border border-dashed border-border p-8 text-center">
                  <div className="text-muted-foreground">No orders yet.</div>
                  <Link to="/shop" className="inline-block mt-3 text-primary tracking-widest text-sm">SHOP NOW →</Link>
                </div>
              )}
              <div className="space-y-3">
                {ordersQ.data?.map(o => (
                  <div key={o.id} className="border border-border p-4">
                    <div className="flex justify-between text-sm">
                      <div className="font-display tracking-widest">#{o.id.slice(0, 8).toUpperCase()}</div>
                      <div className="text-primary font-display">{formatINR(Number(o.total_amount))}</div>
                    </div>
                    <div className="text-xs text-muted-foreground mt-1 flex gap-3">
                      <span>{new Date(o.created_at).toLocaleDateString()}</span>
                      <span className="uppercase">{o.order_status}</span>
                      <span className="uppercase">{o.payment_status}</span>
                    </div>
                    <div className="mt-3 text-sm text-foreground/80">
                      {o.order_items?.map((it: { id: string; product_name: string; size: string; quantity: number }) => (
                        <div key={it.id} className="flex justify-between">
                          <span>{it.product_name} · {it.size} × {it.quantity}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === "wishlist" && (
            <div>
              <h2 className="font-display text-2xl mb-4">Saved Fits</h2>
              {wishlistQ.isLoading && <div className="text-muted-foreground text-sm">Loading…</div>}
              {wishlistQ.data?.length === 0 && (
                <div className="border border-dashed border-border p-8 text-center text-muted-foreground">
                  Nothing saved yet.
                </div>
              )}
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {wishlistQ.data?.map((w) => {
                  const p = w.products as { name: string; price: number; image_url: string | null; slug: string } | null;
                  if (!p) return null;
                  return (
                    <div key={w.id} className="border border-border">
                      {p.image_url && <img src={p.image_url} alt={p.name} className="w-full aspect-[4/5] object-cover" />}
                      <div className="p-3">
                        <div className="font-display">{p.name}</div>
                        <div className="text-primary text-sm">{formatINR(Number(p.price))}</div>
                        <button onClick={() => removeWish(w.id)} className="text-xs text-muted-foreground hover:text-primary mt-2">REMOVE</button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
