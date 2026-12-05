"use client";

import Link from "next/link";
import { useLearn } from "@/components/learn/LearnProvider";
import { EnrolPanel, ErrorPanel, LoadingPanel, NotFoundPanel } from "@/components/learn/StatePanels";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { ROUTES } from "@/constants/routes";
import { formatDate } from "@/lib/format";
import { useApi } from "@/lib/useApi";
import type { Certificate } from "@/types/academy";

/** Shown after the last lesson. Asks the backend for the certificate only once every lesson is done. */
export function CompletionView() {
  const { slug, curriculum, error, loading, reload } = useLearn();
  const finished = !!curriculum && curriculum.course.lessonCount > 0 && curriculum.course.completedCount === curriculum.course.lessonCount;
  const cert = useApi<{ certificate: Certificate }>(finished ? `/academy/learn/${slug}/certificate` : null);

  if (loading) return <LoadingPanel label="Checking your progress…" />;
  if (error?.status === 403) return <EnrolPanel slug={slug} />;
  if (error?.status === 404) return <NotFoundPanel what="Course" />;
  if (error && !curriculum) return <ErrorPanel error={error} onRetry={reload} />;
  if (!curriculum) return null;

  if (!finished) {
    const { course } = curriculum;
    return (
      <div className="max-w-xl mx-auto mt-space-2xl bg-surface-level-1 rounded-2xl p-space-xl text-center shadow-xl space-y-space-sm">
        <Icon className="text-primary text-[40px]" name="flag" />
        <h1 className="font-headline-md text-headline-md text-text-primary">Almost there</h1>
        <p className="font-body-muted text-body-muted text-text-secondary">
          You have completed {course.completedCount} of {course.lessonCount} lessons. Finish the rest to get your certificate.
        </p>
        <Button href={ROUTES.courseOverview(slug)}>Back to the course</Button>
      </div>
    );
  }

  const c = cert.data?.certificate;
  return (
    <div className="max-w-3xl mx-auto mt-space-xl space-y-space-lg">
      <div className="text-center space-y-space-xs print:hidden">
        <Icon className="text-primary text-[44px]" name="celebration" />
        <h1 className="font-headline-lg text-headline-lg text-text-primary">Course complete</h1>
        <p className="font-body-muted text-body-muted text-text-secondary">You finished every lesson of {curriculum.course.title}.</p>
      </div>

      {cert.error ? (
        <ErrorPanel error={cert.error} onRetry={cert.reload} />
      ) : !c ? (
        <LoadingPanel label="Preparing your certificate…" />
      ) : (
        <section aria-label="Certificate of completion" className="bg-surface-level-1 border-2 border-gold-hairline-bright rounded-2xl p-space-2xl text-center space-y-space-md shadow-xl print:shadow-none">
          <p className="font-label-caps text-label-caps text-primary uppercase tracking-widest">EUVisaAdvice Academy</p>
          <h2 className="font-headline-md text-headline-md text-text-primary">Certificate of completion</h2>
          <p className="font-body-muted text-body-muted text-text-secondary">This certifies that</p>
          <p className="font-display-hero text-headline-lg text-text-primary">{c.studentName}</p>
          <p className="font-body-muted text-body-muted text-text-secondary">has successfully completed</p>
          <p className="font-title-card text-title-card text-text-primary">{c.courseTitle}</p>
          <p className="font-label-code text-[0.75rem] text-text-muted">
            {c.completedAt ? `${formatDate(c.completedAt)} · ` : ""}Certificate no. {c.certificateId}
          </p>
        </section>
      )}

      <div className="flex flex-wrap justify-center gap-space-sm print:hidden">
        {c && (
          <Button onClick={() => window.print()}>
            <Icon className="text-[18px]" name="print" />
            <span>Print or save as PDF</span>
          </Button>
        )}
        <Button href={ROUTES.myLearning} variant="secondary">
          My Learning
        </Button>
        <Link className="self-center font-body-muted text-body-muted text-text-secondary hover:text-primary" href={ROUTES.courses}>
          Browse more courses
        </Link>
      </div>
    </div>
  );
}
