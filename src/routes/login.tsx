import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";

export const Route = createFileRoute("/login")({
  validateSearch: (s: Record<string, unknown>) => ({ redirect: (s.redirect as string) || "/account" }),
  head: () => ({ meta: [{ title: "Sign In — Steeze Culture" }] }),
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const search = Route.useSearch();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showWelcomeCoupon, setShowWelcomeCoupon] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/account`,
            data: { full_name: name },
          },
        });
        if (error) throw error;
        // Mark as eligible for welcome coupon
        localStorage.setItem("steeze_welcome_eligible", "true");
        setShowWelcomeCoupon(true);
        setError("Check your email to confirm your account, then sign in.");
        setMode("signin");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        navigate({ to: search.redirect });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setError(null);
    const result = await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin + "/account" });
    if (result.error) {
      setError(result.error.message || "Google sign-in failed");
      return;
    }
    if (result.redirected) return;
    navigate({ to: search.redirect });
  };

  return (
    <div className="mx-auto max-w-md px-4 sm:px-6 py-16">
      <div className="text-xs tracking-[0.3em] text-primary font-display">{mode === "signin" ? "WELCOME BACK" : "JOIN THE CULTURE"}</div>
      <h1 className="font-display text-5xl mt-2">{mode === "signin" ? "Sign In" : "Sign Up"}</h1>
      <p className="text-muted-foreground text-sm mt-2">
        {mode === "signin" ? "Pick up where you left off." : "Track orders, save fits, drop reviews."}
      </p>

      <button
        type="button"
        onClick={handleGoogle}
        className="mt-8 w-full border border-border py-3 font-display tracking-widest text-sm hover:border-primary hover:text-primary transition"
      >
        CONTINUE WITH GOOGLE
      </button>

      <div className="flex items-center gap-4 my-6 text-xs text-muted-foreground">
        <div className="flex-1 h-px bg-border" /> OR <div className="flex-1 h-px bg-border" />
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        {mode === "signup" && (
          <input
            type="text" placeholder="Full name" value={name} onChange={(e) => setName(e.target.value)}
            required minLength={2} maxLength={80}
            className="w-full bg-surface border border-border px-4 py-3 focus:border-primary outline-none"
          />
        )}
        <input
          type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)}
          required maxLength={255}
          className="w-full bg-surface border border-border px-4 py-3 focus:border-primary outline-none"
        />
        <input
          type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)}
          required minLength={6} maxLength={72}
          className="w-full bg-surface border border-border px-4 py-3 focus:border-primary outline-none"
        />
        {mode === "signin" && (
          <div className="text-right">
            <Link to="/forgot-password" className="text-xs text-muted-foreground hover:text-primary">
              Forgot password?
            </Link>
          </div>
        )}
        {error && <div className="text-sm text-primary">{error}</div>}
        <button
          type="submit" disabled={loading}
          className="w-full bg-primary text-primary-foreground py-3 font-display tracking-widest text-sm hover:bg-primary/90 transition disabled:opacity-50"
        >
          {loading ? "..." : mode === "signin" ? "SIGN IN" : "CREATE ACCOUNT"}
        </button>
      </form>

      <button
        type="button"
        onClick={() => { setMode(mode === "signin" ? "signup" : "signin"); setError(null); }}
        className="mt-6 text-sm text-muted-foreground hover:text-primary w-full text-center"
      >
        {mode === "signin" ? "New to Steeze? Create an account" : "Already have an account? Sign in"}
      </button>

      <Link to="/" className="block mt-8 text-center text-xs text-muted-foreground hover:text-primary tracking-widest">← BACK TO HOME</Link>

      {showWelcomeCoupon && (
        <div className="fixed inset-0 z-50 grid place-items-center px-4" onClick={() => setShowWelcomeCoupon(false)}>
          <div className="absolute inset-0 bg-black/60" />
          <div className="relative bg-background border border-primary p-8 max-w-sm text-center" onClick={e => e.stopPropagation()}>
            <div className="text-xs tracking-[0.3em] text-primary font-display">WELCOME TO THE CULTURE</div>
            <h2 className="font-display text-4xl mt-2">₹100 OFF</h2>
            <p className="text-muted-foreground text-sm mt-2">Your first order. Use the code below at checkout:</p>
            <div className="mt-4 bg-surface border-2 border-dashed border-primary px-6 py-3 font-display text-2xl tracking-[0.2em] text-primary select-all">
              WELCOME100
            </div>
            <p className="text-xs text-muted-foreground mt-3">Apply this in your cart to get ₹100 off.</p>
            <button
              onClick={() => setShowWelcomeCoupon(false)}
              className="mt-5 bg-primary text-primary-foreground px-6 py-3 font-display tracking-widest text-sm hover:bg-primary/90 transition"
            >
              GOT IT
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
