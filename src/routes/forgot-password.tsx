import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/forgot-password")({
  head: () => ({ meta: [{ title: "Forgot Password — Steeze Culture" }] }),
  component: ForgotPasswordPage,
});

function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (error) throw error;
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 sm:px-6 py-16">
      <div className="text-xs tracking-[0.3em] text-primary font-display">ACCOUNT RECOVERY</div>
      <h1 className="font-display text-5xl mt-2">Forgot Password</h1>

      {sent ? (
        <div className="mt-8 space-y-4">
          <div className="bg-primary/10 border border-primary p-4 text-sm">
            We sent a password reset link to <strong>{email}</strong>. Check your inbox and click the link to set a new password.
          </div>
          <Link to="/login" search={{ redirect: "/account" }} className="inline-block text-sm text-muted-foreground hover:text-primary tracking-widest">
            &larr; BACK TO SIGN IN
          </Link>
        </div>
      ) : (
        <>
          <p className="text-muted-foreground text-sm mt-2">
            Enter the email address linked to your account and we'll send you a reset link.
          </p>
          <form onSubmit={handleSubmit} className="mt-8 space-y-3">
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              maxLength={255}
              className="w-full bg-surface border border-border px-4 py-3 focus:border-primary outline-none"
            />
            {error && <div className="text-sm text-destructive">{error}</div>}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary text-primary-foreground py-3 font-display tracking-widest text-sm hover:bg-primary/90 transition disabled:opacity-50"
            >
              {loading ? "..." : "SEND RESET LINK"}
            </button>
          </form>
          <Link to="/login" search={{ redirect: "/account" }} className="block mt-6 text-sm text-muted-foreground hover:text-primary text-center">
            Back to Sign In
          </Link>
        </>
      )}

      <Link to="/" className="block mt-8 text-center text-xs text-muted-foreground hover:text-primary tracking-widest">
        &larr; BACK TO HOME
      </Link>
    </div>
  );
}
