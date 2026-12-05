"use client";

import { useState } from "react";
import { useLearn } from "@/components/learn/LearnProvider";
import { nextHref } from "@/components/lesson/CompleteBar";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { LessonContent, QuizResult } from "@/types/academy";
import { QuizQuestionCard } from "./QuizQuestionCard";

export function QuizView({ slug, lesson }: { slug: string; lesson: LessonContent }) {
  const { reload } = useLearn();
  const quiz = lesson.quiz;
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [result, setResult] = useState<QuizResult | null>(null);
  const [attempts, setAttempts] = useState(quiz?.attempts ?? []);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!quiz || quiz.questions.length === 0) {
    return (
      <div className="bg-surface-level-1 rounded-xl p-space-xl shadow-xl max-w-3xl">
        <p className="font-body-default text-body-default text-text-secondary">Quiz not ready yet.</p>
      </div>
    );
  }

  const allAnswered = quiz.questions.every((_, i) => answers[i] !== undefined);

  async function submit() {
    if (!quiz) return;
    setBusy(true);
    setError(null);
    try {
      const res = await api<{ result: QuizResult }>(`/academy/quizzes/${quiz.id}/attempts`, {
        body: { answers: quiz.questions.map((_, i) => answers[i]) },
      });
      setResult(res.result);
      setAttempts((a) => [{ scorePct: res.result.scorePct, passed: res.result.passed, createdAt: new Date().toISOString() }, ...a].slice(0, 5));
      if (res.result.passed) reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not submit your answers.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="w-full max-w-[820px] flex flex-col gap-space-xl">
      <div className="bg-surface-level-2 p-space-lg rounded-xl flex items-start gap-space-md shadow-md relative overflow-hidden">
        <div className="w-1.5 absolute left-0 top-0 bottom-0 bg-primary" />
        <div className="w-10 h-10 rounded-lg bg-gold-subtle-fill flex items-center justify-center text-primary flex-shrink-0">
          <Icon className="text-[24px]" name="fact_check" />
        </div>
        <p className="font-body-default text-body-default text-on-surface-variant leading-relaxed">
          Module check: answer all {quiz.questions.length} questions, then submit. Every answer comes with the reason, so a wrong pick is worth more than a right one. You need {quiz.passMarkPct}% to pass.
        </p>
      </div>

      {quiz.questions.map((question, index) => (
        <QuizQuestionCard
          key={index}
          disabled={busy || result !== null}
          index={index}
          onSelect={(option) => setAnswers((current) => ({ ...current, [index]: option }))}
          question={question}
          review={result?.review[index]}
          selected={answers[index]}
        />
      ))}

      {result && (
        <div
          aria-live="polite"
          className={`p-space-lg rounded-xl flex items-start gap-space-md ${result.passed ? "bg-status-success-bg" : "bg-status-danger-bg"}`}
        >
          <Icon
            className={`text-[28px] ${result.passed ? "text-status-success" : "text-status-danger"}`}
            name={result.passed ? "check_circle" : "cancel"}
          />
          <div>
            <p className="font-title-card text-title-card text-text-primary">
              {result.passed ? "Passed" : "Not passed"}: you scored {result.scorePct}%
            </p>
            <p className="font-body-muted text-body-muted text-text-secondary">Pass mark: {result.passMarkPct}%</p>
          </div>
        </div>
      )}

      {error && <p className="font-body-muted text-body-muted text-status-danger">{error}</p>}

      {attempts.length > 0 && (
        <section aria-label="Previous attempts" className="bg-surface-level-1 rounded-xl p-space-md">
          <h3 className="font-title-card text-title-card text-text-primary mb-space-xs">Your attempts</h3>
          <ul className="divide-y divide-border-neutral/60 font-label-code text-[0.8125rem]">
            {attempts.map((a, i) => (
              <li key={`${a.createdAt}-${i}`} className="py-1.5 flex justify-between gap-space-sm">
                <span className="text-text-muted">{formatDate(a.createdAt, true)}</span>
                <span className={a.passed ? "text-status-success" : "text-status-danger"}>
                  {a.scorePct}% · {a.passed ? "passed" : "not passed"}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="flex flex-wrap items-center justify-end gap-space-md pb-space-2xl">
        {result ? (
          <>
            {!result.passed && (
              <Button
                onClick={() => {
                  setAnswers({});
                  setResult(null);
                }}
                variant="secondary"
              >
                Try again
              </Button>
            )}
            {result.passed && (
              <Button className="gap-2" href={nextHref(slug, lesson)}>
                <span>Continue</span>
                <Icon className="text-[18px]" name="arrow_forward" />
              </Button>
            )}
          </>
        ) : (
          <Button disabled={!allAnswered || busy} onClick={submit}>
            {busy ? "Submitting…" : allAnswered ? "Submit answers" : "Answer all questions"}
          </Button>
        )}
      </div>
    </div>
  );
}
