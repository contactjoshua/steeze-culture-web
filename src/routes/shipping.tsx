import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/shipping")({
  head: () => ({
    meta: [
      { title: "Shipping — Steeze Culture" },
      { name: "description", content: "Shipping information for Steeze Culture orders across India." },
    ],
  }),
  component: ShippingPage,
});

function ShippingPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-16">
      <div className="text-xs tracking-[0.3em] text-primary font-display">DELIVERY INFO</div>
      <h1 className="font-display text-5xl md:text-6xl mt-2">Shipping</h1>

      <div className="mt-10 space-y-6 text-foreground/80 leading-relaxed">
        <div className="border border-border p-6 space-y-4">
          <div className="flex items-start gap-4">
            <span className="text-primary font-display text-lg">01</span>
            <p>Shipping available across India.</p>
          </div>
          <div className="flex items-start gap-4">
            <span className="text-primary font-display text-lg">02</span>
            <p>Standard delivery: 3–7 business days from dispatch.</p>
          </div>
          <div className="flex items-start gap-4">
            <span className="text-primary font-display text-lg">03</span>
            <p>Orders are processed and shipped on business days only.</p>
          </div>
          <div className="flex items-start gap-4">
            <span className="text-primary font-display text-lg">04</span>
            <p>Tracking details will be shared via email or SMS once your order is dispatched.</p>
          </div>
          <div className="flex items-start gap-4">
            <span className="text-primary font-display text-lg">05</span>
            <p>Delivery timelines may vary slightly during high-demand drops, holidays, or unforeseen circumstances.</p>
          </div>
          <div className="flex items-start gap-4">
            <span className="text-primary font-display text-lg">06</span>
            <p>Please ensure your shipping address and contact details are accurate to avoid delays.</p>
          </div>
          <div className="flex items-start gap-4">
            <span className="text-primary font-display text-lg">07</span>
            <p>Once an order is placed, modifications may not be possible after dispatch.</p>
          </div>
        </div>

        <div className="border-t border-border pt-6">
          <h2 className="font-display text-2xl tracking-widest mb-3">Shipping Charges</h2>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Orders above ₹1,999</span>
              <span className="text-primary font-display">FREE</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Orders below ₹1,999</span>
              <span className="font-display">₹99</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
