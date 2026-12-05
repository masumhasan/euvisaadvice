/** What the builder hands to its child components. */
export interface CurriculumOps {
  /** Runs a studio write, shows a failure in the page banner, reloads on success. Resolves true on success. */
  mutate: (fn: () => Promise<unknown>) => Promise<boolean>;
  busy: boolean;
  editingId: string | null;
  setEditingId: (id: string | null) => void;
  askDelete: (target: { kind: "module" | "lesson"; id: string; title: string }) => void;
}

/** New id order after moving item `index` one step. Null at the ends. */
export function movedIds(ids: string[], index: number, dir: -1 | 1): string[] | null {
  const to = index + dir;
  if (to < 0 || to >= ids.length) return null;
  const next = [...ids];
  [next[index], next[to]] = [next[to], next[index]];
  return next;
}
