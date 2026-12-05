import { Button } from "@/components/ui/Button";

interface Props {
  page: number;
  limit: number;
  total: number;
  onPage: (page: number) => void;
}

export function Pager({ page, limit, total, onPage }: Props) {
  const pages = Math.max(1, Math.ceil(total / limit));
  if (total <= limit) return null;
  return (
    <div className="flex items-center justify-between pt-space-sm font-label-code text-label-code text-text-muted">
      <span>
        Page {page} of {pages} ({total} total)
      </span>
      <div className="flex gap-space-xs">
        <Button disabled={page <= 1} onClick={() => onPage(page - 1)} size="sm" variant="secondary">
          Previous
        </Button>
        <Button disabled={page >= pages} onClick={() => onPage(page + 1)} size="sm" variant="secondary">
          Next
        </Button>
      </div>
    </div>
  );
}
