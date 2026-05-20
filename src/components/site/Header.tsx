import { Link } from "@tanstack/react-router";
import { ShoppingBag, User, Menu, X, Shield } from "lucide-react";
import { useState } from "react";
import { useCart } from "@/lib/cart";
import { useIsAdmin } from "@/lib/use-admin";

const nav = [
  { to: "/", label: "Home" },
  { to: "/shop", label: "Shop" },
  { to: "/about", label: "About" },
];

export function Header() {
  const { count } = useCart();
  const { data: isAdmin } = useIsAdmin();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-background/85 backdrop-blur border-b border-border">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
        <div className="flex items-center gap-3">
          <button
            className="md:hidden -ml-2 p-2"
            onClick={() => setOpen(v => !v)}
            aria-label="Toggle menu"
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary text-primary-foreground grid place-items-center font-display text-xl leading-none">S</div>
            <span className="font-display text-2xl tracking-wider">Steeze<span className="text-primary">.</span>Culture</span>
          </Link>
        </div>

        <nav className="hidden md:flex items-center gap-8 font-display tracking-widest text-sm">
          {nav.map(n => (
            <Link
              key={n.to}
              to={n.to}
              className="text-foreground/80 hover:text-primary transition-colors"
              activeProps={{ className: "text-primary" }}
              activeOptions={{ exact: n.to === "/" }}
            >
              {n.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1">
          {isAdmin && (
            <Link to="/admin" className="p-2 hover:text-primary transition-colors" aria-label="Admin">
              <Shield size={20} />
            </Link>
          )}
          <Link to="/account" className="p-2 hover:text-primary transition-colors" aria-label="Account">
            <User size={20} />
          </Link>
          <Link to="/cart" className="relative p-2 hover:text-primary transition-colors" aria-label="Cart">
            <ShoppingBag size={20} />
            {count > 0 && (
              <span className="absolute -top-0.5 -right-0.5 bg-primary text-primary-foreground text-[10px] font-bold rounded-full w-4 h-4 grid place-items-center">
                {count}
              </span>
            )}
          </Link>
        </div>
      </div>

      {open && (
        <div className="md:hidden border-t border-border bg-background">
          <nav className="flex flex-col px-6 py-4 gap-4 font-display tracking-widest">
            {nav.map(n => (
              <Link
                key={n.to}
                to={n.to}
                onClick={() => setOpen(false)}
                className="text-foreground/80 hover:text-primary"
              >
                {n.label}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
