import { createFileRoute, Link, useNavigate, redirect } from "@tanstack/react-router";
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
    </div>
  );
}

// Suppress unused import warning for redirect (kept for potential beforeLoad use)
void redirect;
