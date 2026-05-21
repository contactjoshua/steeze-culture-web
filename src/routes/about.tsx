import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import hero from "@/assets/Streetz.png";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About — Steeze Culture" },
      { name: "description", content: "Steeze Culture is a streetwear label out of India. Heavy fabrics, sharp silhouettes, no apologies." },
    ],
  }),
  component: About,
});

function About() {
  const [sent, setSent] = useState(false);
  return (
    <div>
      <section className="relative h-[50vh] min-h-[360px] overflow-hidden">
        <img src={hero} alt="Steeze Culture" width={1920} height={1080} className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-background/70" />
        <div className="absolute inset-0 grid place-items-center text-center px-4">
          <div>
            <div className="text-xs tracking-[0.3em] text-primary font-display">OUR STORY</div>
            <h1 className="font-display text-6xl md:text-8xl mt-2">For The Streets.</h1>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 sm:px-6 py-20 space-y-6 text-lg leading-relaxed text-foreground/80">
        <p>
          STEEZE CULTURE began in Chennai in 2027 with a simple belief: ordinary was never an option. Built around bold design, oversized fits, and street-inspired identity, we create clothing for those who lead instead of follow. This is not just fashion. This is culture you wear.
        </p>
        <p>
          Every drop is small-batch, designed and stitched in India, with heavyweight
          fabrics that actually hold up. No fast fashion energy, no influencer fluff -
          just gear built for movement.
        </p>
        <p>
          This is culture you can wear. Welcome in.
        </p>
      </section>

      <section className="mx-auto max-w-3xl px-4 sm:px-6 pb-24">
        <div className="text-xs tracking-[0.3em] text-primary font-display">GET IN TOUCH</div>
        <h2 className="font-display text-5xl mt-1 mb-6">Holler At Us</h2>

        {sent ? (
          <div className="border border-primary bg-primary/10 p-6 font-display tracking-widest text-primary">
            Thanks. We'll hit you back within 24 hrs.
          </div>
        ) : (
          <form
            onSubmit={(e) => { e.preventDefault(); setSent(true); }}
            className="space-y-4"
          >
            <input required placeholder="Your name" className="w-full bg-surface border border-border px-4 py-3 outline-none focus:border-primary" />
            <input required type="email" placeholder="Email" className="w-full bg-surface border border-border px-4 py-3 outline-none focus:border-primary" />
            <textarea required rows={5} placeholder="What's up?" className="w-full bg-surface border border-border px-4 py-3 outline-none focus:border-primary resize-none" />
            <button className="bg-primary text-primary-foreground px-7 py-4 font-display tracking-widest text-sm hover:bg-primary/90 transition">
              Send Message
            </button>
          </form>
        )}
      </section>
    </div>
  );
}
