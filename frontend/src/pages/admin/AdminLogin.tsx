import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth } from "@/context/AuthContext";
import { ApiError } from "@/lib/api";
import { MagneticButton } from "@/components/MagneticButton";

export function AdminLogin() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      await login(email, password);
      navigate("/admin/dashboard", { replace: true });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't reach the server. Try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid-field flex min-h-screen items-center justify-center bg-bg px-6 text-ink">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="panel-corners w-full max-w-sm rounded-lg border border-border bg-surface/70 p-8"
      >
        <p className="font-mono text-xs uppercase tracking-[0.25em] text-signal">Admin</p>
        <h1 className="mt-2 font-[var(--font-display)] text-2xl text-ink">Sign in</h1>
        <p className="mt-1 text-sm text-ink-muted">Manage the live portfolio content.</p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-4">
          <div>
            <label htmlFor="email" className="mb-1.5 block font-mono text-xs text-ink-muted">
              Email
            </label>
            <input
              id="email"
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-md border border-border bg-surface px-4 py-3 text-ink outline-none transition-colors focus:border-signal"
            />
          </div>
          <div>
            <label htmlFor="password" className="mb-1.5 block font-mono text-xs text-ink-muted">
              Password
            </label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-md border border-border bg-surface px-4 py-3 text-ink outline-none transition-colors focus:border-signal"
            />
          </div>

          {error && (
            <p role="alert" className="font-mono text-sm text-danger">
              {error}
            </p>
          )}

          <MagneticButton
            type="submit"
            variant="solid"
            className="w-full justify-center disabled:cursor-not-allowed disabled:opacity-60"
            disabled={submitting}
          >
            {submitting ? "Signing in…" : "Sign in"}
          </MagneticButton>
        </form>

        <a
          href="/"
          className="mt-6 block text-center font-mono text-xs text-ink-faint transition-colors hover:text-signal"
        >
          ← Back to the site
        </a>
      </motion.div>
    </div>
  );
}
