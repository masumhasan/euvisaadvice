"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { PasswordInput } from "@/components/auth/PasswordInput";
import { AuthCard, FormError } from "@/components/auth/AuthCard";
import { Button } from "@/components/ui/Button";
import { INPUT_CLASS, Field } from "@/components/studio/forms/Field";
import { ROUTES } from "@/constants/routes";
import { api, ApiError } from "@/lib/api";
import { safeNext, useSession } from "@/lib/session";
import type { AuthUser } from "@/types/academy";

/** One sign-in for students and administrators; the account's role decides where it lands. */
export function LoginForm() {
  const router = useRouter();
  const next = useSearchParams().get("next");
  const { signIn } = useSession();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [unverified, setUnverified] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setUnverified(false);
    try {
      const { token, user } = await api<{ token: string; user: AuthUser }>("/auth/login", {
        body: { email, password },
        auth: "none",
      });
      signIn(token, user);
      router.replace(safeNext(next, user.role === "admin" ? ROUTES.studio.dashboard : ROUTES.myLearning));
    } catch (err) {
      setUnverified(err instanceof ApiError && err.code === "EMAIL_NOT_VERIFIED");
      setError(err instanceof Error ? err.message : "Sign in failed.");
      setBusy(false);
    }
  }

  return (
    <AuthCard
      footer={
        <>
          New to the academy?{" "}
          <Link className="text-primary hover:underline" href={next ? `${ROUTES.register}?next=${encodeURIComponent(next)}` : ROUTES.register}>
            Create a student account
          </Link>
        </>
      }
      subtitle="Students and academy administrators sign in here."
      title="Sign in"
    >
      <form className="space-y-space-md" onSubmit={submit}>
        <Field htmlFor="email" label="Email" required>
          <input autoComplete="email" className={INPUT_CLASS} id="email" onChange={(e) => setEmail(e.target.value)} required type="email" value={email} />
        </Field>
        <Field htmlFor="password" label="Password" required>
          <PasswordInput autoComplete="current-password" className={INPUT_CLASS} id="password" onChange={(e) => setPassword(e.target.value)} required value={password} />
        </Field>
        {error && <FormError message={error} />}
        {unverified && (
          <p className="font-body-muted text-body-muted text-text-secondary">
            <Link className="text-primary hover:underline" href={`${ROUTES.register}?verify=${encodeURIComponent(email)}${next ? `&next=${encodeURIComponent(next)}` : ""}`}>
              Enter your verification code
            </Link>{" "}
            to finish setting up this account.
          </p>
        )}
        <Button className="w-full" disabled={busy} size="lg" type="submit">
          {busy ? "Signing in…" : "Sign in"}
        </Button>
        <p className="text-center font-body-muted text-body-muted">
          <Link className="text-text-secondary hover:text-primary" href={next ? `${ROUTES.forgotPassword}?next=${encodeURIComponent(next)}` : ROUTES.forgotPassword}>
            Forgot your password?
          </Link>
        </p>
      </form>
    </AuthCard>
  );
}
