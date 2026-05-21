import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { PRODUCTS } from "./products";

export interface CartItem {
  productId: string;
  size: string;
  quantity: number;
}

export interface Coupon {
  code: string;
  discount: number;
  description: string;
}

const VALID_COUPONS: Record<string, Coupon> = {
  WELCOME100: { code: "WELCOME100", discount: 100, description: "Welcome discount — ₹100 off" },
};

interface CartContextType {
  items: CartItem[];
  add: (productId: string, size: string, qty?: number) => void;
  remove: (productId: string, size: string) => void;
  setQty: (productId: string, size: string, qty: number) => void;
  clear: () => void;
  count: number;
  subtotal: number;
  coupon: Coupon | null;
  couponError: string | null;
  applyCoupon: (code: string) => boolean;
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

  const add = (productId: string, size: string, qty = 1) => {
    setItems(prev => {
      const idx = prev.findIndex(i => i.productId === productId && i.size === size);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: next[idx].quantity + qty };
        return next;
      }
      return [...prev, { productId, size, quantity: qty }];
    });
  };
  const remove = (productId: string, size: string) =>
    setItems(prev => prev.filter(i => !(i.productId === productId && i.size === size)));
  const setQty = (productId: string, size: string, qty: number) =>
    setItems(prev => prev.map(i =>
      i.productId === productId && i.size === size ? { ...i, quantity: Math.max(1, qty) } : i
    ));
  const clear = () => { setItems([]); setCoupon(null); };

  const applyCoupon = (code: string): boolean => {
    setCouponError(null);
    const upper = code.trim().toUpperCase();
    const found = VALID_COUPONS[upper];
    if (!found) {
      setCouponError("Invalid coupon code");
      return false;
    }
    // For WELCOME100, check if this user is eligible (first-time signup)
    if (upper === "WELCOME100") {
      const used = localStorage.getItem("steeze_welcome_used");
      if (used) {
        setCouponError("This coupon has already been used");
        return false;
      }
    }
    setCoupon(found);
    return true;
  };

  const removeCoupon = () => {
    setCoupon(null);
    setCouponError(null);
  };

  const count = items.reduce((s, i) => s + i.quantity, 0);
  const subtotal = items.reduce((s, i) => {
    const p = PRODUCTS.find(p => p.id === i.productId);
    return s + (p ? p.price * i.quantity : 0);
  }, 0);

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
