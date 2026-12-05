"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { PasswordInput } from "@/components/auth/PasswordInput";
import { AuthCard, FormError } from "@/components/auth/AuthCard";
import { Button } from "@/components/ui/Button";
import { INPUT_CLASS, Field } from "@/components/studio/forms/Field";
import { ROUTES } from "@/constants/routes";
import { api } from "@/lib/api";
import { safeNext, useSession } from "@/lib/session";
import type { AuthUser } from "@/types/academy";

/** Two steps on one page: ask for a code by email, then set the new password. A successful reset signs the student in. */
export function ForgotPasswordForm() {
  const router = useRouter();
  const next = useSearchParams().get("next");
  const { signIn } = useSession();
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await action();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  const requestCode = () => api("/auth/forgot-password", { body: { email }, auth: "none" });

  const sendCode = (e: FormEvent) => {
    e.preventDefault();
    void run(async () => {
      await requestCode();
      setSent(true);
    });
  };

  const resend = () =>
    void run(async () => {
      await requestCode();
      setNotice("A new code is on its way.");
    });

  const reset = (e: FormEvent) => {
    e.preventDefault();
    void run(async () => {
      const { token, user } = await api<{ token: string; user: AuthUser }>("/auth/reset-password", {
        body: { email, otp: code, newPassword: password },
        auth: "none",
      });
      signIn(token, user);
      router.replace(safeNext(next, user.role === "admin" ? ROUTES.studio.dashboard : ROUTES.myLearning));
    });
  };

  const back = (
    <Link className="text-primary hover:underline" href={next ? `${ROUTES.login}?next=${encodeURIComponent(next)}` : ROUTES.login}>
      Back to sign in
    </Link>
  );

  if (sent) {
    return (
      <AuthCard footer={back} subtitle={`Enter the 6-digit code we sent to ${email} and choose a new password.`} title="Set a new password">
        <form className="space-y-space-md" onSubmit={reset}>
          <Field htmlFor="code" label="Reset code" required>
            <input
              autoComplete="one-time-code"
              className={`${INPUT_CLASS} tracking-[0.5em] text-center font-label-code`}
              id="code"
              inputMode="numeric"
              maxLength={6}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
              pattern="\d{6}"
              required
              value={code}
            />
          </Field>
          <Field hint="At least 8 characters" htmlFor="password" label="New password" required>
            <PasswordInput autoComplete="new-password" className={INPUT_CLASS} id="password" maxLength={72} minLength={8} onChange={(e) => setPassword(e.target.value)} required value={password} />
          </Field>
          {error && <FormError message={error} />}
          {notice && <p className="font-body-muted text-body-muted text-status-success">{notice}</p>}
          <Button className="w-full" disabled={busy || code.length !== 6} size="lg" type="submit">
            {busy ? "Saving…" : "Save password and sign in"}
          </Button>
          <button className="w-full text-center font-body-muted text-body-muted text-text-secondary hover:text-primary" disabled={busy} onClick={resend} type="button">
            Send a new code
          </button>
        </form>
      </AuthCard>
    );
  }

  return (
    <AuthCard footer={back} subtitle="We will email you a 6-digit code to set a new password." title="Forgot your password?">
      <form className="space-y-space-md" onSubmit={sendCode}>
        <Field htmlFor="email" label="Email" required>
          <input autoComplete="email" className={INPUT_CLASS} id="email" onChange={(e) => setEmail(e.target.value)} required type="email" value={email} />
        </Field>
        {error && <FormError message={error} />}
        <Button className="w-full" disabled={busy} size="lg" type="submit">
          {busy ? "Sending…" : "Send reset code"}
        </Button>
      </form>
    </AuthCard>
  );
}
