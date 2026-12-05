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

interface RegisterResponse {
  email: string;
  /** Present only when the backend runs outside production, so testers can finish without email. */
  otp?: string;
}

/** Student sign-up: details, then the 6-digit code emailed by the backend. */
export function RegisterForm() {
  const router = useRouter();
  const params = useSearchParams();
  const { signIn } = useSession();
  const [form, setForm] = useState({ firstName: "", lastName: "", email: "", password: "" });
  const [verifyEmail, setVerifyEmail] = useState(params.get("verify") ?? "");
  const [code, setCode] = useState("");
  const [devCode, setDevCode] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm((f) => ({ ...f, [key]: e.target.value }));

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

  const register = (e: FormEvent) => {
    e.preventDefault();
    void run(async () => {
      const res = await api<RegisterResponse>("/auth/register", { body: form, auth: "none" });
      setDevCode(res.otp ?? "");
      setVerifyEmail(res.email);
    });
  };

  const verify = (e: FormEvent) => {
    e.preventDefault();
    void run(async () => {
      const { token, user } = await api<{ token: string; user: AuthUser }>("/auth/verify-otp", {
        body: { email: verifyEmail, otp: code },
        auth: "none",
      });
      signIn(token, user);
      router.replace(safeNext(params.get("next"), ROUTES.myLearning));
    });
  };

  const resend = () =>
    void run(async () => {
      const res = await api<{ otp?: string }>("/auth/resend-otp", { body: { email: verifyEmail }, auth: "none" });
      setDevCode(res.otp ?? "");
      setNotice("A new code is on its way.");
    });

  if (verifyEmail) {
    return (
      <AuthCard subtitle={`Enter the 6-digit code we sent to ${verifyEmail}.`} title="Verify your email">
        <form className="space-y-space-md" onSubmit={verify}>
          <Field htmlFor="code" label="Verification code" required>
            <input
              autoComplete="one-time-code"
              className={`${INPUT_CLASS} tracking-[0.5em] text-center font-label-code`}
              id="code"
              inputMode="numeric"
              maxLength={6}
              minLength={6}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
              pattern="\d{6}"
              required
              value={code}
            />
          </Field>
          {devCode && <p className="font-label-code text-label-code text-text-muted text-center">Test environment code: {devCode}</p>}
          {error && <FormError message={error} />}
          {notice && <p className="font-body-muted text-body-muted text-status-success">{notice}</p>}
          <Button className="w-full" disabled={busy || code.length !== 6} size="lg" type="submit">
            {busy ? "Checking…" : "Verify and continue"}
          </Button>
          <button className="w-full text-center font-body-muted text-body-muted text-text-secondary hover:text-primary" disabled={busy} onClick={resend} type="button">
            Send a new code
          </button>
        </form>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      footer={
        <>
          Already registered?{" "}
          <Link className="text-primary hover:underline" href={params.get("next") ? `${ROUTES.login}?next=${encodeURIComponent(params.get("next") ?? "")}` : ROUTES.login}>
            Sign in
          </Link>
        </>
      }
      subtitle="Create a student account to buy and take courses."
      title="Create your account"
    >
      <form className="space-y-space-md" onSubmit={register}>
        <div className="grid grid-cols-2 gap-space-sm">
          <Field htmlFor="firstName" label="First name" required>
            <input autoComplete="given-name" className={INPUT_CLASS} id="firstName" maxLength={100} onChange={set("firstName")} required value={form.firstName} />
          </Field>
          <Field htmlFor="lastName" label="Last name" required>
            <input autoComplete="family-name" className={INPUT_CLASS} id="lastName" maxLength={100} onChange={set("lastName")} required value={form.lastName} />
          </Field>
        </div>
        <Field htmlFor="email" label="Email" required>
          <input autoComplete="email" className={INPUT_CLASS} id="email" onChange={set("email")} required type="email" value={form.email} />
        </Field>
        <Field hint="At least 8 characters" htmlFor="password" label="Password" required>
          <PasswordInput autoComplete="new-password" className={INPUT_CLASS} id="password" maxLength={72} minLength={8} onChange={set("password")} required value={form.password} />
        </Field>
        {error && <FormError message={error} />}
        <Button className="w-full" disabled={busy} size="lg" type="submit">
          {busy ? "Creating account…" : "Create account"}
        </Button>
      </form>
    </AuthCard>
  );
}
