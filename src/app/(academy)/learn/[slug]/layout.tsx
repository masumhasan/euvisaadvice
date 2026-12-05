import type { ReactNode } from "react";
import { RequireAuth } from "@/components/auth/RequireAuth";
import { LearnShell } from "@/components/layout/LearnShell";
import { LearnProvider } from "@/components/learn/LearnProvider";

interface LayoutProps {
  children: ReactNode;
  params: Promise<{ slug: string }>;
}

export default async function LearnLayout({ children, params }: LayoutProps) {
  const { slug } = await params;
  return (
    <RequireAuth>
      <LearnProvider key={slug} slug={slug}>
        <LearnShell>{children}</LearnShell>
      </LearnProvider>
    </RequireAuth>
  );
}
