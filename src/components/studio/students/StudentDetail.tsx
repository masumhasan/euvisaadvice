"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { formatDate, formatPrice } from "@/lib/format";
import { admin, useAdmin } from "@/lib/studio";
import type { StudentDetail as Detail } from "@/types/academy";
import { ErrorState, InlineError, Loading } from "../common/AsyncState";
import { ConfirmDialog } from "../common/ConfirmDialog";
import { Panel } from "../common/PageHeader";
import { StatusBadge } from "../common/StatusBadge";
import { useAction } from "../common/useAction";

type Enrollment = Detail["enrollments"][number];

export function StudentDetail({ id, onClose }: { id: string; onClose: () => void }) {
  const { data, error, loading, reload } = useAdmin<Detail>(`/students/${id}`);
  const [revoking, setRevoking] = useState<Enrollment | null>(null);
  const revoke = useAction();
  const ban = useAction();

  async function confirmRevoke() {
    if (!revoking) return;
    if ((await revoke.run(() => admin(`/enrollments/${revoking.id}`, { method: "DELETE" }))) !== undefined) {
      setRevoking(null);
      reload();
    }
  }

  async function toggleBan(banned: boolean) {
    if ((await ban.run(() => admin(`/students/${id}/ban`, { method: "POST", body: { banned } }))) !== undefined) reload();
  }

  return (
    <Panel className="space-y-space-md">
      <div className="flex items-start justify-between gap-space-sm">
        <h2 className="font-title-card text-title-card text-text-primary">Student</h2>
        <Button onClick={onClose} size="sm" variant="ghost">Close</Button>
      </div>
      {error ? (
        <ErrorState error={error} onRetry={reload} />
      ) : !data || loading ? (
        <Loading label="Loading student…" />
      ) : (
        <>
          <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-space-md font-body-muted text-body-muted">
            {[
              ["Name", `${data.user.firstName} ${data.user.lastName}`.trim() || "-"],
              ["Email", data.user.email],
              ["Country", data.user.country || "-"],
              ["Joined", formatDate(data.user.createdAt)],
            ].map(([k, v]) => (
              <div key={k}>
                <dt className="font-label-caps text-label-caps text-text-muted uppercase">{k}</dt>
                <dd className="text-text-primary break-words">{v}</dd>
              </div>
            ))}
          </dl>
          {data.user.banned && <InlineError message="This account is suspended and cannot sign in." />}
          <InlineError message={ban.error} />
          <Button disabled={ban.busy} onClick={() => void toggleBan(!data.user.banned)} size="sm" variant="secondary">
            {data.user.banned ? "Restore account" : "Suspend account"}
          </Button>
          <section>
            <h3 className="font-label-interactive text-label-interactive text-text-primary mb-space-xs">Enrolments</h3>
            {data.enrollments.length === 0 ? (
              <p className="font-body-muted text-body-muted text-text-muted">No enrolments.</p>
            ) : (
              <ul className="divide-y divide-border-neutral/60">
                {data.enrollments.map((e) => (
                  <li key={e.id} className="py-space-sm flex items-center justify-between gap-space-sm flex-wrap">
                    <div className="min-w-0">
                      <div className="font-label-interactive text-label-interactive text-text-primary">{e.title}</div>
                      <div className="font-label-code text-label-code text-text-muted capitalize">
                        {e.kind} · {e.source === "admin" ? "granted by admin" : "purchase"} · {formatDate(e.grantedAt)}
                        {e.progressPct !== null && ` · ${e.progressPct}% complete`}
                      </div>
                    </div>
                    {e.revokedAt ? (
                      <span className="font-label-code text-label-code text-text-muted">Revoked {formatDate(e.revokedAt)}</span>
                    ) : (
                      <Button onClick={() => { revoke.setError(null); setRevoking(e); }} size="sm" variant="secondary">Revoke access</Button>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>
          <section>
            <h3 className="font-label-interactive text-label-interactive text-text-primary mb-space-xs">Orders</h3>
            {data.orders.length === 0 ? (
              <p className="font-body-muted text-body-muted text-text-muted">No orders.</p>
            ) : (
              <ul className="divide-y divide-border-neutral/60">
                {data.orders.map((o) => (
                  <li key={o._id} className="py-space-sm flex items-center justify-between gap-space-sm flex-wrap">
                    <div className="font-body-muted text-body-muted text-text-secondary">
                      {o.items.map((i) => i.title).join(", ")} · {formatDate(o.createdAt)}
                    </div>
                    <div className="flex items-center gap-space-sm">
                      <span className="font-label-code text-label-code text-text-primary">{formatPrice(o.amountCents, o.currency)}</span>
                      <StatusBadge status={o.status} />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
      {revoking && (
        <ConfirmDialog
          busy={revoke.busy}
          confirmLabel="Revoke"
          error={revoke.error}
          message={`Remove access to "${revoking.title}"? Progress is kept if access is granted again.`}
          onCancel={() => setRevoking(null)}
          onConfirm={() => void confirmRevoke()}
          title="Revoke access"
        />
      )}
    </Panel>
  );
}
