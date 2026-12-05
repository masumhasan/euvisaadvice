import type { ReactNode } from "react";
import { RequireAuth } from "@/components/auth/RequireAuth";

export default function PaymentLayout({ children }: { children: ReactNode }) {
  return <RequireAuth>{children}</RequireAuth>;
}
