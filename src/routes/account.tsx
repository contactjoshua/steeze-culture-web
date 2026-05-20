import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/account")({
  head: () => ({ meta: [{ title: "Account — Steeze Culture" }] }),
  component: Account,
});

function Account() {
  return (
    <div className="mx-auto max-w-2xl px-4 sm:px-6 py-24 text-center">
      <div className="text-xs tracking-[0.3em] text-primary font-display">ACCOUNT</div>
      <h1 className="font-display text-5xl md:text-6xl mt-2">Login Coming Soon</h1>
      <p className="text-muted-foreground mt-4">
        Sign-up, order tracking, wishlists and reviews land in the next build —
        once we wire up the backend.
      </p>
      <Link to="/shop" className="mt-8 inline-block bg-primary text-primary-foreground px-7 py-4 font-display tracking-widest text-sm">
        Keep Shopping
      </Link>
    </div>
  );
}
