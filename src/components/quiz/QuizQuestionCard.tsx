import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";

interface Props {
  index: number;
  question: { prompt: string; options: string[] };
  selected: number | undefined;
  disabled: boolean;
  onSelect: (optionIndex: number) => void;
  /** Present after an attempt: the right answer and why. */
  review?: { correctIndex: number; why: string | null };
}

export function QuizQuestionCard({ index, question, selected, disabled, onSelect, review }: Props) {
  const answered = selected !== undefined;
  const label = `Question ${index + 1}`;

  return (
    <div className="bg-surface-level-1 p-space-xl rounded-xl shadow-xl flex flex-col gap-space-lg">
      <div className="flex items-center justify-between pb-space-xs">
        <span className={cn("font-label-code text-label-code uppercase tracking-wide", answered ? "text-primary" : "text-text-muted")}>
          {label}
        </span>
        <span className="font-label-code text-[11px] text-text-secondary bg-surface-base px-2 py-0.5 rounded-full">
          {answered ? "Answer selected" : "Pending selection"}
        </span>
      </div>
      <h3 className="font-headline-sm text-headline-sm text-text-primary leading-snug">{question.prompt}</h3>
      <div aria-label={`${label} options`} className="flex flex-col gap-space-sm" role="radiogroup">
        {question.options.map((option, optionIndex) => {
          const active = selected === optionIndex;
          const right = review?.correctIndex === optionIndex;
          const wrong = !!review && active && !right;
          return (
            <button
              key={optionIndex}
              aria-checked={active}
              className={cn(
                "p-space-md rounded-lg flex items-center justify-between gap-space-md text-left transition-colors disabled:cursor-not-allowed",
                right
                  ? "bg-status-success-bg text-text-primary ring-1 ring-status-success"
                  : wrong
                    ? "bg-status-danger-bg text-text-primary ring-1 ring-status-danger"
                    : active
                      ? "bg-gold-subtle-fill text-text-primary shadow-md"
                      : "bg-surface-level-2 text-on-surface-variant hover:bg-surface-elevated",
              )}
              disabled={disabled}
              onClick={() => onSelect(optionIndex)}
              role="radio"
              type="button"
            >
              <span className="flex items-center gap-space-md min-w-0">
                <span
                  className={cn(
                    "w-7 h-7 rounded font-label-code text-label-code flex items-center justify-center flex-shrink-0",
                    active ? "bg-primary text-on-primary font-bold" : "bg-surface-base text-text-muted",
                  )}
                >
                  {String.fromCharCode(65 + optionIndex)}
                </span>
                <span className={cn("font-body-default text-body-default", active && "font-medium")}>{option}</span>
              </span>
              <Icon
                className={cn("text-[20px] flex-shrink-0", active ? "text-primary" : "text-text-muted")}
                name={right ? "check_circle" : wrong ? "cancel" : active ? "radio_button_checked" : "radio_button_unchecked"}
              />
            </button>
          );
        })}
      </div>
      {review?.why && (
        <p className="font-body-muted text-body-muted text-text-secondary border-l-2 border-primary pl-space-sm">
          <span className="font-semibold text-text-primary">Why: </span>
          {review.why}
        </p>
      )}
    </div>
  );
}
