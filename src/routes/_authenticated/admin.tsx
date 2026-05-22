import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Upload, Trash2, Plus, Pencil, X, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useIsAdmin } from "@/lib/use-admin";
import { formatINR } from "@/lib/cart";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({ meta: [{ title: "Admin — Steeze Culture" }] }),
  component: AdminPage,
});

type ProductRow = {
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
};

const CATEGORIES = ["T-Shirts", "Shirts", "Jackets", "Lowers", "Sportswear", "Accessories"];

const SIZE_PRESETS: Record<string, string[]> = {
  "T-Shirts": ["S", "M", "L", "XL", "XXL"],
  "Shirts": ["S", "M", "L", "XL", "XXL"],
  "Jackets": ["S", "M", "L", "XL", "XXL"],
  "Lowers": ["S", "M", "L", "XL", "XXL"],
  "Sportswear": ["S", "M", "L", "XL", "XXL"],
  "Accessories": ["Free Size"],
};

type SizeVariant = { size: string; stock: number };

function AdminPage() {
  const { data: isAdmin, isLoading } = useIsAdmin();
  const navigate = useNavigate();
  const [editing, setEditing] = useState<ProductRow | null>(null);
  const [showForm, setShowForm] = useState(false);
  const qc = useQueryClient();

  useEffect(() => {
    if (!isLoading && isAdmin === false) navigate({ to: "/account" });
  }, [isAdmin, isLoading, navigate]);

  const productsQ = useQuery({
    queryKey: ["admin-products"],
    enabled: !!isAdmin,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as ProductRow[];
    },
  });

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this product? This cannot be undone.")) return;
    const { error } = await supabase.from("products").delete().eq("id", id);
    if (error) return alert(error.message);
    qc.invalidateQueries({ queryKey: ["admin-products"] });
  };

  if (isLoading || !isAdmin) {
    return (
      <div className="min-h-[60vh] grid place-items-center">
        <div className="font-display tracking-[0.3em] text-muted-foreground text-xs">
          {isLoading ? "CHECKING ACCESS..." : "ACCESS DENIED"}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-12">
      <div className="flex items-center justify-between gap-4 mb-8 border-b border-border pb-6">
        <div>
          <div className="text-xs tracking-[0.3em] text-primary font-display">CONTROL ROOM</div>
          <h1 className="font-display text-5xl mt-1">Admin Panel</h1>
        </div>
        <button
          onClick={() => { setEditing(null); setShowForm(true); }}
          className="bg-primary text-primary-foreground px-5 py-3 font-display tracking-widest text-sm inline-flex items-center gap-2"
        >
          <Plus size={16} /> New Drop
        </button>
      </div>

      {productsQ.isLoading ? (
        <div className="text-muted-foreground">Loading products...</div>
      ) : (
        <div className="grid gap-3">
          {productsQ.data?.length === 0 && (
            <div className="border border-dashed border-border p-12 text-center text-muted-foreground">
              No products yet. Hit <span className="text-primary">New Drop</span> to add your first piece.
            </div>
          )}
          {productsQ.data?.map(p => (
            <div key={p.id} className="flex items-center gap-4 bg-surface border border-border p-3">
              <div className="w-20 h-20 bg-surface-2 grid place-items-center overflow-hidden shrink-0">
                {p.image_url ? (
                  <img src={p.image_url} alt={p.name} className="w-full h-full object-cover" />
                ) : (
                  <span className="text-xs text-muted-foreground">No image</span>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-display text-lg truncate">{p.name}</div>
                <div className="text-xs text-muted-foreground">{p.category} • {formatINR(Number(p.price))}</div>
                <div className="flex gap-2 mt-1 text-[10px] font-display tracking-widest">
                  {p.is_active ? <span className="text-primary">ACTIVE</span> : <span className="text-muted-foreground">HIDDEN</span>}
                  {p.is_featured && <span className="text-primary">FEATURED</span>}
                  {p.is_new && <span className="text-primary">NEW</span>}
                </div>
              </div>
              <button onClick={() => { setEditing(p); setShowForm(true); }} className="p-2 hover:text-primary" aria-label="Edit">
                <Pencil size={16} />
              </button>
              <button onClick={() => handleDelete(p.id)} className="p-2 hover:text-destructive" aria-label="Delete">
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
      )}

      {showForm && (
        <ProductForm
          initial={editing}
          onClose={() => setShowForm(false)}
          onSaved={() => { setShowForm(false); qc.invalidateQueries({ queryKey: ["admin-products"] }); }}
        />
      )}
    </div>
  );
}

function ProductForm({
  initial,
  onClose,
  onSaved,
}: {
  initial: ProductRow | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [name, setName] = useState(initial?.name ?? "");
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [category, setCategory] = useState(initial?.category ?? CATEGORIES[0]);
  const [price, setPrice] = useState<string>(initial?.price?.toString() ?? "");
  const [imageUrl, setImageUrl] = useState(initial?.image_url ?? "");
  const [isActive, setIsActive] = useState(initial?.is_active ?? true);
  const [isFeatured, setIsFeatured] = useState(initial?.is_featured ?? false);
  const [isNew, setIsNew] = useState(initial?.is_new ?? false);
  const [variants, setVariants] = useState<SizeVariant[]>(() => {
    const presets = SIZE_PRESETS[initial?.category ?? CATEGORIES[0]] ?? ["Free Size"];
    return presets.map(s => ({ size: s, stock: 10 }));
  });
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loadingVariants, setLoadingVariants] = useState(!!initial);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!initial) return;
    (async () => {
      try {
        const { data, error } = await supabase
          .from("product_variants")
          .select("size, stock")
          .eq("product_id", initial.id);
        if (error) throw error;
        if (data && data.length > 0) {
          setVariants(data.map(v => ({ size: v.size, stock: v.stock })));
        }
      } catch {
        setError("Failed to load size variants");
      } finally {
        setLoadingVariants(false);
      }
    })();
  }, [initial]);

  const handleCategoryChange = (newCat: string) => {
    setCategory(newCat);
    if (!initial) {
      const presets = SIZE_PRESETS[newCat] ?? ["Free Size"];
      setVariants(presets.map(s => ({ size: s, stock: 10 })));
    }
  };

  const updateVariantStock = (idx: number, stock: number) => {
    setVariants(prev => prev.map((v, i) => i === idx ? { ...v, stock: Math.max(0, stock) } : v));
  };

  const addVariant = () => {
    setVariants(prev => [...prev, { size: "", stock: 10 }]);
  };

  const removeVariant = (idx: number) => {
    setVariants(prev => prev.filter((_, i) => i !== idx));
  };

  const updateVariantSize = (idx: number, size: string) => {
    setVariants(prev => prev.map((v, i) => i === idx ? { ...v, size } : v));
  };

  const handleUpload = async (file: File) => {
    setUploading(true);
    setError(null);
    try {
      const ext = file.name.split(".").pop();
      const path = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
      const { error: upErr } = await supabase.storage.from("product-images").upload(path, file, { upsert: false });
      if (upErr) throw upErr;
      const { data } = supabase.storage.from("product-images").getPublicUrl(path);
      setImageUrl(data.publicUrl);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const payload = {
        name,
        slug: slug || name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
        description,
        category,
        price: Number(price),
        image_url: imageUrl || null,
        is_active: isActive,
        is_featured: isFeatured,
        is_new: isNew,
      };
      let productId = initial?.id;
      if (initial) {
        const { error } = await supabase.from("products").update(payload).eq("id", initial.id);
        if (error) throw error;
      } else {
        const { data: inserted, error } = await supabase.from("products").insert(payload).select("id").single();
        if (error) throw error;
        productId = inserted.id;
      }

      if (productId) {
        await supabase.from("product_variants").delete().eq("product_id", productId);
        const validVariants = variants.filter(v => v.size.trim());
        if (validVariants.length > 0) {
          const { error: varErr } = await supabase.from("product_variants").insert(
            validVariants.map(v => ({ product_id: productId, size: v.size, stock: v.stock }))
          );
          if (varErr) throw varErr;
        }
      }
      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-background/90 backdrop-blur overflow-y-auto">
      <div className="mx-auto max-w-2xl px-4 py-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-display text-3xl">{initial ? "Edit Drop" : "New Drop"}</h2>
          <button onClick={onClose} className="p-2 hover:text-primary"><X size={20} /></button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 bg-surface border border-border p-6">
          <div>
            <label className="block text-xs font-display tracking-widest text-muted-foreground mb-2">PRODUCT IMAGE</label>
            <div className="flex items-start gap-4">
              <div className="w-32 h-32 bg-surface-2 grid place-items-center overflow-hidden shrink-0 border border-border">
                {imageUrl ? (
                  <img src={imageUrl} alt="" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-xs text-muted-foreground">No image</span>
                )}
              </div>
              <div className="flex-1">
                <label className="inline-flex items-center gap-2 bg-surface-2 border border-border px-4 py-2 text-sm cursor-pointer hover:border-primary">
                  {uploading ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
                  <span className="font-display tracking-widest">{uploading ? "Uploading..." : "Upload Image"}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    disabled={uploading}
                    onChange={e => { const f = e.target.files?.[0]; if (f) handleUpload(f); }}
                  />
                </label>
                <input
                  value={imageUrl}
                  onChange={e => setImageUrl(e.target.value)}
                  placeholder="Or paste image URL"
                  className="mt-2 w-full bg-background border border-border px-3 py-2 text-sm"
                />
              </div>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Name" value={name} onChange={setName} required />
            <Field label="Slug (auto if blank)" value={slug} onChange={setSlug} />
          </div>

          <div>
            <label className="block text-xs font-display tracking-widest text-muted-foreground mb-2">DESCRIPTION</label>
            <textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              rows={3}
              className="w-full bg-background border border-border px-3 py-2 text-sm"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-display tracking-widest text-muted-foreground mb-2">CATEGORY</label>
              <select value={category} onChange={e => handleCategoryChange(e.target.value)} className="w-full bg-background border border-border px-3 py-2 text-sm">
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <Field label="Price (₹)" value={price} onChange={setPrice} type="number" required />
          </div>

          <div>
            <label className="block text-xs font-display tracking-widest text-muted-foreground mb-2">SIZES & STOCK</label>
            {loadingVariants ? (
              <div className="text-sm text-muted-foreground">Loading variants...</div>
            ) : (
              <div className="space-y-2">
                {variants.map((v, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <input
                      value={v.size}
                      onChange={e => updateVariantSize(i, e.target.value)}
                      placeholder="Size"
                      className="w-24 bg-background border border-border px-3 py-2 text-sm"
                    />
                    <input
                      type="number"
                      value={v.stock}
                      onChange={e => updateVariantStock(i, Number(e.target.value))}
                      min={0}
                      placeholder="Stock"
                      className="w-20 bg-background border border-border px-3 py-2 text-sm"
                    />
                    <span className="text-xs text-muted-foreground">qty</span>
                    <button type="button" onClick={() => removeVariant(i)} className="p-1 hover:text-destructive">
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={addVariant}
                  className="text-xs font-display tracking-widest text-primary hover:underline inline-flex items-center gap-1 mt-1"
                >
                  <Plus size={12} /> Add Size
                </button>
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-4 pt-2">
            <Toggle label="Active" value={isActive} onChange={setIsActive} />
            <Toggle label="Featured" value={isFeatured} onChange={setIsFeatured} />
            <Toggle label="New Arrival" value={isNew} onChange={setIsNew} />
          </div>

          {error && <div className="text-destructive text-sm">{error}</div>}

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="px-5 py-3 border border-border font-display tracking-widest text-sm flex-1">
              Cancel
            </button>
            <button type="submit" disabled={saving || uploading} className="bg-primary text-primary-foreground px-5 py-3 font-display tracking-widest text-sm flex-1 disabled:opacity-50">
              {saving ? "Saving..." : initial ? "Update Drop" : "Create Drop"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function Field({ label, value, onChange, type = "text", required }: { label: string; value: string; onChange: (v: string) => void; type?: string; required?: boolean }) {
  return (
    <div>
      <label className="block text-xs font-display tracking-widest text-muted-foreground mb-2">{label.toUpperCase()}</label>
      <input
        type={type}
        value={value}
        onChange={e => onChange(e.target.value)}
        required={required}
        className="w-full bg-background border border-border px-3 py-2 text-sm"
      />
    </div>
  );
}

function Toggle({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
      <input type="checkbox" checked={value} onChange={e => onChange(e.target.checked)} className="accent-primary" />
      <span className="font-display tracking-widest">{label}</span>
    </label>
  );
}
