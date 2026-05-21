import { Link } from "@tanstack/react-router";

export function Footer() {
  return (
    <footer className="relative z-20 mt-24 border-t border-border bg-surface">
      <div className="overflow-hidden border-b border-border py-2 bg-primary text-primary-foreground">
        <div className="ticker flex whitespace-nowrap font-display text-xl tracking-widest">
          {Array.from({ length: 2 }).map((_, i) => (
            <span key={i} className="flex shrink-0">
              {Array.from({ length: 8 }).map((_, j) => (
                <span key={j} className="mx-8 flex items-center gap-8">
                  FOR THE STREETS <span>✦</span>
                </span>
              ))}
            </span>
          ))}
        </div>
      </div>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-12 grid gap-10 md:grid-cols-4">
        <div>
          <div className="font-display text-3xl">Steeze<span className="text-primary">.</span>Culture</div>
          <p className="text-muted-foreground text-sm mt-2 max-w-xs">
            Street-driven identity, oversized attitude, and culture in every stitch.
          </p>
        </div>
        <div>
          <h4 className="text-sm mb-3 text-muted-foreground">Shop</h4>
          <ul className="space-y-2 text-sm">
            <li><Link to="/shop" className="hover:text-primary">All Products</Link></li>
            <li><Link to="/shop" className="hover:text-primary">New Arrivals</Link></li>
            <li><Link to="/shop" className="hover:text-primary">Sale</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="text-sm mb-3 text-muted-foreground">Help</h4>
          <ul className="space-y-2 text-sm">
            <li><Link to="/about" className="hover:text-primary">About</Link></li>
            <li><Link to="/about" className="hover:text-primary">Contact</Link></li>
            <li><Link to="/shipping" className="hover:text-primary">Shipping</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="text-sm mb-3 text-muted-foreground">Drops in your inbox</h4>
          <form className="flex" onSubmit={(e) => e.preventDefault()}>
            <input
              type="email"
              placeholder="email@street.in"
              className="flex-1 bg-background border border-border px-3 py-2 text-sm outline-none focus:border-primary"
            />
            <button className="bg-primary text-primary-foreground px-4 font-display tracking-wider text-sm">Join</button>
          </form>
        </div>
      </div>
      <div className="border-t border-border py-4 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} Steeze Culture. All rights reserved.
      </div>
    </footer>
  );
}
