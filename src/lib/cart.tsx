import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";

export interface CartItem {
  productId: string;
  size: string;
  quantity: number;
  price: number;
}

export interface Coupon {
  code: string;
  discount: number;
  description: string;
  coupon_id?: string;
}

interface CartContextType {
  items: CartItem[];
  add: (productId: string, size: string, qty?: number, price?: number) => void;
  remove: (productId: string, size: string) => void;
  setQty: (productId: string, size: string, qty: number) => void;
  clear: () => void;
  count: number;
  subtotal: number;
  coupon: Coupon | null;
  couponError: string | null;
  applyCoupon: (code: string) => Promise<boolean>;
  removeCoupon: () => void;
}

const CartContext = createContext<CartContextType | null>(null);
const KEY = "steeze_cart_v1";

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [coupon, setCoupon] = useState<Coupon | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = typeof window !== "undefined" ? localStorage.getItem(KEY) : null;
      if (raw) setItems(JSON.parse(raw));
    } catch { /* ignore */ }
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined") localStorage.setItem(KEY, JSON.stringify(items));
  }, [items]);

  const add = (productId: string, size: string, qty = 1, price = 0) => {
    setItems(prev => {
      const idx = prev.findIndex(i => i.productId === productId && i.size === size);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: next[idx].quantity + qty };
        return next;
      }
      return [...prev, { productId, size, quantity: qty, price }];
    });
  };
  const remove = (productId: string, size: string) =>
    setItems(prev => prev.filter(i => !(i.productId === productId && i.size === size)));
  const setQty = (productId: string, size: string, qty: number) =>
    setItems(prev => prev.map(i =>
      i.productId === productId && i.size === size ? { ...i, quantity: Math.max(1, qty) } : i
    ));
  const clear = () => { setItems([]); setCoupon(null); };

  const applyCoupon = async (code: string): Promise<boolean> => {
    setCouponError(null);
    const trimmed = code.trim();
    if (!trimmed) {
      setCouponError("Please enter a coupon code");
      return false;
    }
    try {
      const { data, error } = await (supabase.rpc as any)("validate_coupon", { coupon_code: trimmed });
      if (error) {
        setCouponError("Failed to validate coupon");
        return false;
      }
      const result = data as { valid: boolean; error?: string; code?: string; discount?: number; description?: string; coupon_id?: string };
      if (!result.valid) {
        setCouponError(result.error ?? "Invalid coupon code");
        return false;
      }
      setCoupon({
        code: result.code!,
        discount: result.discount!,
        description: result.description ?? "",
        coupon_id: result.coupon_id,
      });
      return true;
    } catch {
      setCouponError("Failed to validate coupon");
      return false;
    }
  };

  const removeCoupon = () => {
    setCoupon(null);
    setCouponError(null);
  };

  const count = items.reduce((s, i) => s + i.quantity, 0);
  const subtotal = items.reduce((s, i) => s + (i.price || 0) * i.quantity, 0);

  return (
    <CartContext.Provider value={{ items, add, remove, setQty, clear, count, subtotal, coupon, couponError, applyCoupon, removeCoupon }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}

export const formatINR = (n: number) =>
  "₹" + n.toLocaleString("en-IN");
