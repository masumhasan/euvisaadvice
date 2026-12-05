"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Page, PageHeader } from "../common/PageHeader";
import { OrdersTab } from "./OrdersTab";
import { StudentsTab } from "./StudentsTab";

type Tab = "students" | "orders";

export function StudentsView() {
  const [tab, setTab] = useState<Tab>("students");
  return (
    <Page>
      <PageHeader eyebrow="Academy Studio" text="Everyone who owns a course or book, and every order." title="Students & orders" />
      <div className="flex gap-space-xs" role="tablist">
        {(["students", "orders"] as const).map((t) => (
          <Button key={t} aria-selected={tab === t} className="capitalize" onClick={() => setTab(t)} role="tab" variant={tab === t ? "primary" : "secondary"}>
            {t}
          </Button>
        ))}
      </div>
      {tab === "students" ? <StudentsTab /> : <OrdersTab />}
    </Page>
  );
}
