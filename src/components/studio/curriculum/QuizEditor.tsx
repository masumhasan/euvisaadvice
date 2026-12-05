"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { admin, useAdmin } from "@/lib/studio";
import type { AdminQuiz } from "@/types/academy";
import { ErrorState, InlineError, Loading } from "../common/AsyncState";
import { useAction } from "../common/useAction";
import { Field, INPUT_CLASS } from "../forms/Field";
import { QuizQuestionEditor, type QuizQuestion } from "./QuizQuestionEditor";

const BLANK: QuizQuestion = { prompt: "", options: ["", ""], correctIndex: 0 };

function QuizForm({ lessonId, initial }: { lessonId: string; initial: AdminQuiz | null }) {
  const [passMark, setPassMark] = useState(String(initial?.passMarkPct ?? 70));
  const [questions, setQuestions] = useState<QuizQuestion[]>(initial?.questions ?? [BLANK]);
  const [problem, setProblem] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const { run, busy, error } = useAction();

  async function save() {
    const pass = Number(passMark);
    if (!Number.isInteger(pass) || pass < 1 || pass > 100) return setProblem("Pass mark must be a whole number from 1 to 100.");
    if (questions.length === 0) return setProblem("Add at least one question.");
    for (const [i, q] of questions.entries()) {
      if (!q.prompt.trim()) return setProblem(`Question ${i + 1} needs text.`);
      if (q.options.some((o) => !o.trim())) return setProblem(`Question ${i + 1} has an empty option.`);
    }
    setProblem(null);
    const body = { passMarkPct: pass, questions: questions.map((q) => ({ ...q, prompt: q.prompt.trim(), options: q.options.map((o) => o.trim()), why: (q.why ?? "").trim() })) };
    setSaved((await run(() => admin(`/lessons/${lessonId}/quiz`, { method: "PATCH", body }))) !== undefined);
  }

  const edit = (fn: () => void) => { setSaved(false); fn(); };
  return (
    <div className="space-y-space-sm border-t border-border-neutral pt-space-md">
      <h4 className="font-title-card text-title-card text-text-primary">Quiz</h4>
      <div className="max-w-[12rem]">
        <Field htmlFor={`pm-${lessonId}`} label="Pass mark (%)">
          <input className={INPUT_CLASS} id={`pm-${lessonId}`} inputMode="numeric" onChange={(e) => edit(() => setPassMark(e.target.value))} value={passMark} />
        </Field>
      </div>
      {questions.map((q, i) => (
        <QuizQuestionEditor
          key={i}
          index={i}
          onChange={(next) => edit(() => setQuestions(questions.map((x, j) => (j === i ? next : x))))}
          onRemove={() => edit(() => setQuestions(questions.filter((_, j) => j !== i)))}
          question={q}
        />
      ))}
      <Button onClick={() => edit(() => setQuestions([...questions, BLANK]))} size="sm" variant="secondary">Add question</Button>
      <InlineError message={problem ?? error} />
      {saved && <p className="font-body-muted text-body-muted text-status-success" role="status">Quiz saved.</p>}
      <div>
        <Button disabled={busy} onClick={() => void save()}>{busy ? "Saving…" : "Save quiz"}</Button>
      </div>
    </div>
  );
}

/** Loads the quiz (a 404 means "no quiz yet") and mounts the form once the answer is known. */
export function QuizEditor({ lessonId }: { lessonId: string }) {
  const { data, error, loading, reload } = useAdmin<{ quiz: AdminQuiz }>(`/lessons/${lessonId}/quiz`);
  if (error && error.status !== 404) return <ErrorState error={error} onRetry={reload} />;
  if (!error && (loading || !data)) return <Loading label="Loading quiz…" />;
  return <QuizForm initial={error ? null : (data?.quiz ?? null)} lessonId={lessonId} />;
}
