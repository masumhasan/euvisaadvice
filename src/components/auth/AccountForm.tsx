"use client";

import { useState, type FormEvent } from "react";
import { FormError } from "@/components/auth/AuthCard";
import { PasswordInput } from "@/components/auth/PasswordInput";

import { Button } from "@/components/ui/Button";
import { Field, INPUT_CLASS } from "@/components/studio/forms/Field";
import { useAction } from "@/components/studio/common/useAction";
import { api } from "@/lib/api";
import { useSession } from "@/lib/session";
import type { AuthUser } from "@/types/academy";

const CARD = "bg-surface-level-1 rounded-xl border border-gold-hairline p-space-lg space-y-space-md shadow-xl";

function ProfileCard({ user }: { user: AuthUser }) {
  const { updateUser } = useSession();
  const [form, setForm] = useState({ firstName: user.firstName, lastName: user.lastName, country: user.country ?? "", phone: user.phone ?? "" });
  const [saved, setSaved] = useState(false);
  const save = useAction();
  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setSaved(false);
    setForm((f) => ({ ...f, [key]: e.target.value }));
  };

  async function submit(e: FormEvent) {
    e.preventDefault();
    const res = await save.run(() => api<{ user: AuthUser }>("/auth/me", { method: "PATCH", body: form }));
    if (res) {
      updateUser(res.user);
      setSaved(true);
    }
  }

  return (
    <form className={CARD} onSubmit={submit}>
      <h2 className="font-title-card text-title-card text-text-primary">Profile</h2>
      <p className="font-body-muted text-body-muted text-text-secondary">Signed in as {user.email}</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-sm">
        <Field htmlFor="firstName" label="First name" required>
          <input className={INPUT_CLASS} id="firstName" maxLength={100} onChange={set("firstName")} required value={form.firstName} />
        </Field>
        <Field htmlFor="lastName" label="Last name" required>
          <input className={INPUT_CLASS} id="lastName" maxLength={100} onChange={set("lastName")} required value={form.lastName} />
        </Field>
        <Field htmlFor="country" label="Country">
          <input className={INPUT_CLASS} id="country" maxLength={100} onChange={set("country")} value={form.country} />
        </Field>
        <Field htmlFor="phone" label="Phone">
          <input autoComplete="tel" className={INPUT_CLASS} id="phone" maxLength={30} onChange={set("phone")} value={form.phone} />
        </Field>
      </div>
      {save.error && <FormError message={save.error} />}
      {saved && <p className="font-body-muted text-body-muted text-status-success">Profile saved.</p>}
      <Button disabled={save.busy} type="submit">
        {save.busy ? "Saving…" : "Save profile"}
      </Button>
    </form>
  );
}

function PasswordCard() {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [done, setDone] = useState(false);
  const change = useAction();

  async function submit(e: FormEvent) {
    e.preventDefault();
    const res = await change.run(() => api("/auth/change-password", { body: { currentPassword: current, newPassword: next } }));
    if (res) {
      setCurrent("");
      setNext("");
      setDone(true);
    }
  }

  return (
    <form className={CARD} onSubmit={submit}>
      <h2 className="font-title-card text-title-card text-text-primary">Change password</h2>
      <Field htmlFor="current" label="Current password" required>
        <PasswordInput autoComplete="current-password" className={INPUT_CLASS} id="current" onChange={(e) => { setDone(false); setCurrent(e.target.value); }} required value={current} />
      </Field>
      <Field hint="At least 8 characters" htmlFor="new" label="New password" required>
        <PasswordInput autoComplete="new-password" className={INPUT_CLASS} id="new" maxLength={72} minLength={8} onChange={(e) => { setDone(false); setNext(e.target.value); }} required value={next} />
      </Field>
      {change.error && <FormError message={change.error} />}
      {done && <p className="font-body-muted text-body-muted text-status-success">Password updated.</p>}
      <Button disabled={change.busy} type="submit" variant="secondary">
        {change.busy ? "Updating…" : "Update password"}
      </Button>
    </form>
  );
}

/** Account screen: edit the profile and change the password (both already supported by /api/auth). */
export function AccountForm() {
  const { user } = useSession();
  if (!user) return null;
  return (
    <div className="w-full max-w-[720px] mx-auto px-gutter py-space-xl space-y-space-lg">
      <h1 className="font-headline-lg text-headline-lg text-text-primary tracking-tight">Account</h1>
      <ProfileCard key={user.id} user={user} />
      <PasswordCard />
    </div>
  );
}
