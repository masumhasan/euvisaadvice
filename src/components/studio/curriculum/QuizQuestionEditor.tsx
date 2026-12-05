import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { IconButton } from "../common/IconButton";
import { INPUT_CLASS } from "../forms/Field";

export interface QuizQuestion {
  prompt: string;
  options: string[];
  correctIndex: number;
  /** Shown to the learner with the right answer after an attempt. */
  why?: string;
}

export const MIN_OPTIONS = 2;
export const MAX_OPTIONS = 8;

interface Props {
  index: number;
  question: QuizQuestion;
  onChange: (q: QuizQuestion) => void;
  onRemove: () => void;
}

export function QuizQuestionEditor({ index, question, onChange, onRemove }: Props) {
  const { options } = question;
  const setOption = (i: number, text: string) => onChange({ ...question, options: options.map((o, j) => (j === i ? text : o)) });
  const removeOption = (i: number) =>
    onChange({
      ...question,
      options: options.filter((_, j) => j !== i),
      // keep pointing at the same answer; if the correct one was removed fall back to the first
      correctIndex: i === question.correctIndex ? 0 : i < question.correctIndex ? question.correctIndex - 1 : question.correctIndex,
    });

  return (
    <fieldset className="bg-surface-level-1 rounded-lg p-space-md space-y-space-xs">
      <div className="flex items-start gap-space-xs">
        <span className="font-label-code text-label-code text-primary pt-3">Q{index + 1}</span>
        <input aria-label={`Question ${index + 1}`} className={INPUT_CLASS} maxLength={1000} onChange={(e) => onChange({ ...question, prompt: e.target.value })} placeholder="Question" value={question.prompt} />
        <IconButton danger icon="delete" label="Remove question" onClick={onRemove} />
      </div>
      {options.map((option, i) => (
        <div key={i} className="flex items-center gap-space-xs pl-space-lg">
          <input aria-label={`Correct answer for question ${index + 1}: option ${i + 1}`} checked={question.correctIndex === i} className="accent-primary" name={`correct-${index}`} onChange={() => onChange({ ...question, correctIndex: i })} type="radio" />
          <input aria-label={`Option ${i + 1}`} className={INPUT_CLASS} maxLength={500} onChange={(e) => setOption(i, e.target.value)} placeholder={`Option ${i + 1}`} value={option} />
          <IconButton disabled={options.length <= MIN_OPTIONS} icon="close" label="Remove option" onClick={() => removeOption(i)} />
        </div>
      ))}
      <div className="pl-space-lg">
        <textarea aria-label={`Explanation for question ${index + 1}`} className={INPUT_CLASS} maxLength={1000} onChange={(e) => onChange({ ...question, why: e.target.value })} placeholder="Why is that the right answer? (shown after the learner submits)" rows={2} value={question.why ?? ""} />
      </div>
      <div className="pl-space-lg flex items-center gap-space-sm">
        <Button disabled={options.length >= MAX_OPTIONS} onClick={() => onChange({ ...question, options: [...options, ""] })} size="sm" variant="ghost">
          <Icon className="text-[16px]" name="add" /> Add option
        </Button>
        <span className="font-label-code text-[11px] text-text-muted">Select the radio button of the correct answer</span>
      </div>
    </fieldset>
  );
}
