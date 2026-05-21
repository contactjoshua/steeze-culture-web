import { Link, useNavigate } from "@tanstack/react-router";
import { ShoppingBag, User, Menu, X, Shield, ChevronRight, ChevronLeft, Search } from "lucide-react";
import { useState, useRef, useEffect, useMemo } from "react";
import { useCart } from "@/lib/cart";
import { useIsAdmin } from "@/lib/use-admin";
import { CATEGORIES, PRODUCTS, type Category } from "@/lib/products";
import { formatINR } from "@/lib/cart";
import logo from "@/assets/Streetz.png";

const shopSubMenu = {
  Men: CATEGORIES,
  Women: CATEGORIES,
};

type MenuLevel = "main" | "shop" | "men" | "women";

export function Header() {
  const { count } = useCart();
  const { data: isAdmin } = useIsAdmin();
  const [open, setOpen] = useState(false);
  const [menuLevel, setMenuLevel] = useState<MenuLevel>("main");
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const searchRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  // Close search when clicking outside
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // Focus input when search opens
  useEffect(() => {
    if (searchOpen) inputRef.current?.focus();
  }, [searchOpen]);

  // Filter products based on query
  const suggestions = useMemo(() => {
    if (query.trim().length < 2) return [];
    const q = query.toLowerCase();
    return PRODUCTS.filter(p =>
      p.name.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q)
    ).slice(0, 6);
  }, [query]);

  const closeMenu = () => {
    setOpen(false);
    setTimeout(() => setMenuLevel("main"), 300);
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-background/85 backdrop-blur border-b border-border">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
          <button
            className="-ml-2 p-2"
            onClick={() => setOpen(v => !v)}
            aria-label="Toggle menu"
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>

          <Link to="/" className="flex items-center gap-2">
            <img src={logo} alt="Steeze Culture" className="w-8 h-8 object-cover rounded" />
            <span className="font-display text-2xl tracking-wider">Steeze<span className="text-primary">.</span>Culture</span>
          </Link>

          {/* Search bar */}
          <div ref={searchRef} className="hidden sm:block flex-1 max-w-md relative">
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                ref={inputRef}
                type="text"
                placeholder="Search products..."
                value={query}
                onChange={e => { setQuery(e.target.value); setSearchOpen(true); }}
                onFocus={() => setSearchOpen(true)}
                onKeyDown={e => {
                  if (e.key === "Escape") { setSearchOpen(false); setQuery(""); }
                }}
                className="w-full bg-surface border border-border pl-9 pr-4 py-2 text-sm outline-none focus:border-primary rounded-sm placeholder:text-muted-foreground/60"
              />
              {query && (
                <button onClick={() => { setQuery(""); setSearchOpen(false); }} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                  <X size={14} />
                </button>
              )}
            </div>

            {/* Suggestions dropdown */}
            {searchOpen && query.trim().length >= 2 && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-background border border-border shadow-lg max-h-[400px] overflow-y-auto z-50">
                {suggestions.length === 0 ? (
                  <div className="px-4 py-6 text-sm text-muted-foreground text-center">
                    No products found for "{query}"
                  </div>
                ) : (
                  <>
                    {suggestions.map(p => (
                      <Link
                        key={p.id}
                        to="/product/$id"
                        params={{ id: p.id }}
                        onClick={() => { setSearchOpen(false); setQuery(""); }}
                        className="flex items-center gap-3 px-4 py-3 hover:bg-surface transition-colors border-b border-border last:border-0"
                      >
                        <img src={p.image} alt={p.name} className="w-12 h-12 object-cover flex-shrink-0" />
                        <div className="min-w-0">
                          <div className="text-sm font-medium truncate">{p.name}</div>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <span>{p.category}</span>
                            <span>·</span>
                            <span className="text-primary">{formatINR(p.price)}</span>
                          </div>
                        </div>
                      </Link>
                    ))}
                    <Link
                      to="/shop"
                      onClick={() => { setSearchOpen(false); setQuery(""); }}
                      className="block px-4 py-3 text-xs text-center text-primary hover:bg-surface font-display tracking-widest"
                    >
                      VIEW ALL RESULTS
                    </Link>
                  </>
                )}
              </div>
            )}
          </div>

          {/* Mobile search toggle */}
          <button
            className="sm:hidden p-2 hover:text-primary transition-colors"
            onClick={() => setSearchOpen(v => !v)}
            aria-label="Search"
          >
            <Search size={20} />
          </button>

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

        {/* Mobile search bar — expands below header */}
        {searchOpen && (
          <div className="sm:hidden border-t border-border px-4 py-3" ref={searchRef}>
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search products..."
                value={query}
                autoFocus
                onChange={e => setQuery(e.target.value)}
                onKeyDown={e => { if (e.key === "Escape") { setSearchOpen(false); setQuery(""); } }}
                className="w-full bg-surface border border-border pl-9 pr-4 py-2 text-sm outline-none focus:border-primary placeholder:text-muted-foreground/60"
              />
            </div>
            {query.trim().length >= 2 && (
              <div className="mt-2 bg-background border border-border max-h-[300px] overflow-y-auto">
                {suggestions.length === 0 ? (
                  <div className="px-4 py-4 text-sm text-muted-foreground text-center">No products found</div>
                ) : (
                  suggestions.map(p => (
                    <Link
                      key={p.id}
                      to="/product/$id"
                      params={{ id: p.id }}
                      onClick={() => { setSearchOpen(false); setQuery(""); }}
                      className="flex items-center gap-3 px-4 py-3 hover:bg-surface transition-colors border-b border-border last:border-0"
                    >
                      <img src={p.image} alt={p.name} className="w-10 h-10 object-cover flex-shrink-0" />
                      <div className="min-w-0">
                        <div className="text-sm font-medium truncate">{p.name}</div>
                        <div className="text-xs text-muted-foreground">{p.category} · <span className="text-primary">{formatINR(p.price)}</span></div>
                      </div>
                    </Link>
                  ))
                )}
              </div>
            )}
          </div>
        )}
      </header>

      {open && (
        <div className="fixed inset-0 z-50" onClick={closeMenu}>
          <div className="absolute inset-0 bg-black/50" />
        </div>
      )}

      <aside
        className={`fixed top-0 left-0 z-50 h-full w-64 bg-background border-r border-border transform transition-transform duration-300 ease-in-out overflow-hidden ${open ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="flex items-center justify-between p-4 border-b border-border">
          {menuLevel !== "main" ? (
            <button
              onClick={() => setMenuLevel(menuLevel === "men" || menuLevel === "women" ? "shop" : "main")}
              className="flex items-center gap-1 text-sm text-foreground/80 hover:text-primary transition-colors"
            >
              <ChevronLeft size={16} />
              <span className="font-display tracking-widest">Back</span>
            </button>
          ) : (
            <span className="font-display text-lg tracking-widest">Menu</span>
          )}
          <button onClick={closeMenu} className="p-1" aria-label="Close menu">
            <X size={20} />
          </button>
        </div>

        <nav className="flex flex-col px-6 py-6 gap-5 font-display tracking-widest text-sm">
          {/* Main level */}
          {menuLevel === "main" && (
            <>
              <Link to="/" onClick={closeMenu} className="text-foreground/80 hover:text-primary transition-colors" activeProps={{ className: "text-primary" }} activeOptions={{ exact: true }}>
                Home
              </Link>
              <button onClick={() => setMenuLevel("shop")} className="flex items-center justify-between text-foreground/80 hover:text-primary transition-colors text-left">
                Shop <ChevronRight size={16} />
              </button>
              <Link to="/about" onClick={closeMenu} className="text-foreground/80 hover:text-primary transition-colors" activeProps={{ className: "text-primary" }}>
                About
              </Link>
            </>
          )}

          {/* Shop level — Men / Women */}
          {menuLevel === "shop" && (
            <>
              <Link to="/shop" onClick={closeMenu} className="text-foreground/80 hover:text-primary transition-colors">
                Shop All
              </Link>
              <div className="h-px bg-border" />
              <button onClick={() => setMenuLevel("men")} className="flex items-center justify-between text-foreground/80 hover:text-primary transition-colors text-left">
                Men <ChevronRight size={16} />
              </button>
              <button onClick={() => setMenuLevel("women")} className="flex items-center justify-between text-foreground/80 hover:text-primary transition-colors text-left">
                Women <ChevronRight size={16} />
              </button>
            </>
          )}

          {/* Men categories */}
          {menuLevel === "men" && (
            <>
              <div className="text-xs text-muted-foreground tracking-[0.3em] mb-1">MEN</div>
              {shopSubMenu.Men.map(cat => (
                <Link
                  key={cat}
                  to="/shop"
                  search={{ category: cat }}
                  onClick={closeMenu}
                  className="text-foreground/80 hover:text-primary transition-colors"
                >
                  {cat}
                </Link>
              ))}
            </>
          )}

          {/* Women categories */}
          {menuLevel === "women" && (
            <>
              <div className="text-xs text-muted-foreground tracking-[0.3em] mb-1">WOMEN</div>
              {shopSubMenu.Women.map(cat => (
                <Link
                  key={cat}
                  to="/shop"
                  search={{ category: cat }}
                  onClick={closeMenu}
                  className="text-foreground/80 hover:text-primary transition-colors"
                >
                  {cat}
                </Link>
              ))}
            </>
          )}
        </nav>
      </aside>
    </>
  );
}
