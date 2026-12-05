"use client";

import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { ROUTES } from "@/constants/routes";

/** Last-resort screen for a crashed academy page, e.g. the API being down while the catalog renders. */
export default function AcademyError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center gap-space-md px-gutter text-center">
      <Icon className="text-status-danger text-[40px]" name="error" />
      <h1 className="font-headline-md text-headline-md text-text-primary">Something went wrong</h1>
      <p className="font-body-muted text-body-muted text-text-secondary max-w-md">
        We could not load this page. Check your connection and try again in a moment.
      </p>
      <div className="flex gap-space-sm">
        <Button onClick={reset}>Try again</Button>
        <Button href={ROUTES.courses} variant="secondary">
          Browse courses
        </Button>
      </div>
    </div>
  );
}
