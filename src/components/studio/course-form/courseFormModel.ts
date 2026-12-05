import { centsToEuros, eurosToCents } from "@/lib/studio";
import type { AdminCourse, CourseFormat } from "@/types/academy";

/** Everything the course form edits, as strings so inputs stay controlled. Money is in euros here. */
export interface CourseFormState {
  title: string;
  slug: string;
  categories: string[];
  format: CourseFormat;
  price: string;
  listPrice: string;
  currency: string;
  featured: boolean;
  coverAssetId: string | null;
  overline: string;
  subtitle: string;
  lead: string;
  language: string;
  specs: string[];
  outcomes: { title: string; text: string }[];
  prerequisites: { label: string; text: string }[];
  faqs: { question: string; answer: string }[];
  instructorName: string;
  instructorTitle: string;
  instructorLocation: string;
  instructorBio: string;
  legalNotice: string;
}

export const EMPTY_COURSE_FORM: CourseFormState = {
  title: "", slug: "", categories: [], format: "video", price: "", listPrice: "", currency: "eur", featured: false, coverAssetId: null,
  overline: "", subtitle: "", lead: "", language: "", specs: [], outcomes: [], prerequisites: [], faqs: [],
  instructorName: "", instructorTitle: "", instructorLocation: "", instructorBio: "", legalNotice: "",
};

export function formFromCourse(c: AdminCourse): CourseFormState {
  const l = c.landing ?? {};
  return {
    title: c.title, slug: c.slug, categories: c.categories, format: c.format, price: centsToEuros(c.priceCents), listPrice: centsToEuros(c.listPriceCents),
    currency: c.currency, featured: c.featured, coverAssetId: c.coverAssetId ?? null,
    overline: l.overline ?? "", subtitle: l.subtitle ?? "", lead: l.lead ?? "", language: l.language ?? "",
    specs: l.specs ?? [], outcomes: l.outcomes ?? [], prerequisites: l.prerequisites ?? [], faqs: l.faqs ?? [],
    instructorName: l.instructor?.name ?? "", instructorTitle: l.instructor?.title ?? "", instructorLocation: l.instructor?.location ?? "",
    instructorBio: l.instructor?.bio ?? "", legalNotice: l.legalNotice ?? "",
  };
}

const clean = (v: string) => v.trim();

/** Request body for POST/PATCH /admin/courses, or an error message. */
export function courseFormPayload(f: CourseFormState): { body: Record<string, unknown> } | { error: string } {
  if (!clean(f.title)) return { error: "Title is required." };
  const priceCents = eurosToCents(f.price);
  if (priceCents === null) return { error: "Enter a price in euros (0 for free drafts)." };
  const listPriceCents = f.listPrice.trim() === "" ? null : eurosToCents(f.listPrice);
  if (f.listPrice.trim() !== "" && listPriceCents === null) return { error: "List price must be a number." };
  if (f.currency.trim().length !== 3) return { error: "Currency must be a 3-letter code, e.g. eur." };

  const instructor = clean(f.instructorName)
    ? { name: clean(f.instructorName), title: clean(f.instructorTitle), location: clean(f.instructorLocation), bio: clean(f.instructorBio) }
    : undefined;
  const landing = {
    overline: clean(f.overline), subtitle: clean(f.subtitle), lead: clean(f.lead), language: clean(f.language),
    specs: f.specs.map(clean).filter(Boolean),
    outcomes: f.outcomes.filter((o) => clean(o.title)),
    prerequisites: f.prerequisites.filter((p) => clean(p.label)),
    faqs: f.faqs.filter((q) => clean(q.question) && clean(q.answer)),
    instructor, legalNotice: clean(f.legalNotice),
  };
  return {
    body: {
      title: clean(f.title),
      // Create may omit the slug (backend derives it from the title); editing never blanks it.
      ...(clean(f.slug) ? { slug: clean(f.slug).toLowerCase() } : {}),
      categories: f.categories, format: f.format, priceCents, listPriceCents, currency: clean(f.currency).toLowerCase(),
      coverAssetId: f.coverAssetId, featured: f.featured, landing,
    },
  };
}

export const slugFromTitle = (title: string): string =>
  title.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);
