import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { PRODUCTS } from "./products";

export interface CartItem {
  productId: string;
  size: string;
  quantity: number;
}

interface CartContextType {
  items: CartItem[];
  add: (productId: string, size: string, qty?: number) => void;
  remove: (productId: string, size: string) => void;
  setQty: (productId: string, size: string, qty: number) => void;
  clear: () => void;
  count: number;
  subtotal: number;
}

const CartContext = createContext<CartContextType | null>(null);
const KEY = "steeze_cart_v1";

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);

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
  const clear = () => setItems([]);

  const count = items.reduce((s, i) => s + i.quantity, 0);
  const subtotal = items.reduce((s, i) => {
    const p = PRODUCTS.find(p => p.id === i.productId);
    return s + (p ? p.price * i.quantity : 0);
  }, 0);

  return (
    <CartContext.Provider value={{ items, add, remove, setQty, clear, count, subtotal }}>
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
