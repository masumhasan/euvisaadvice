/**
 * Shapes returned by the academy API (mathias_b/src/academy). One file, matching the backend:
 * public and learner responses use `id`, studio responses are raw documents and use `_id`.
 * Money is always integer minor units (cents). Media URLs are relative; wrap with mediaUrl().
 */

export type CourseFormat = "video" | "ebook";
export type LessonKind = "video" | "article" | "quiz" | "assignment";
export type PublishStatus = "draft" | "published";
export type OrderStatus = "pending" | "paid" | "refunded" | "failed" | "disputed";
export type ItemKind = "course" | "book";
export type AssetKind = "video" | "pdf" | "image" | "audio";

export interface Paged<T> {
  items: T[];
  total: number;
}

export interface AuthUser {
  id: string;
  email: string;
  role: "user" | "admin" | "client";
  firstName: string;
  lastName: string;
  country?: string;
  phone?: string;
}

// ── catalog (public) ─────────────────────────────────────────────────────────
export interface CourseLanding {
  overline?: string;
  subtitle?: string;
  lead?: string;
  language?: string;
  specs?: string[];
  outcomes?: { title: string; text: string }[];
  prerequisites?: { label: string; text: string }[];
  faqs?: { question: string; answer: string }[];
  instructor?: { name: string; title?: string; location?: string; bio?: string };
  legalNotice?: string;
}

export interface CourseCard {
  id: string;
  slug: string;
  title: string;
  categories: string[];
  format: CourseFormat;
  featured: boolean;
  priceCents: number;
  listPriceCents: number | null;
  currency: string;
  coverUrl: string | null;
  overline: string | null;
  subtitle: string | null;
  lessonCount: number;
  durationSec: number;
}

export interface PublicLesson {
  id: string;
  kind: LessonKind;
  title: string;
  order: number;
  freePreview: boolean;
  durationSec: number;
}

export interface PublicModule {
  id: string;
  /** "00", "01"... shown as "Module 00". */
  number: string;
  title: string;
  promise: string | null;
  order: number;
  freePreview: boolean;
  lessons: PublicLesson[];
}

export interface CourseDetail {
  id: string;
  slug: string;
  title: string;
  categories: string[];
  format: CourseFormat;
  priceCents: number;
  listPriceCents: number | null;
  currency: string;
  coverUrl: string | null;
  landing: CourseLanding;
  moduleCount: number;
  lessonCount: number;
  durationSec: number;
  modules: PublicModule[];
}

export interface BookItem {
  id: string;
  slug: string;
  title: string;
  description: string;
  chapters: { title: string; summary?: string }[];
  exhibits: { title: string }[];
  priceCents: number;
  currency: string;
  coverUrl: string | null;
}

// ── learner ──────────────────────────────────────────────────────────────────
export interface MyCourse {
  id: string;
  slug: string;
  title: string;
  categories: string[];
  format: CourseFormat;
  coverUrl: string | null;
  lessonCount: number;
  completedCount: number;
  progressPct: number;
  resumeLessonId: string | null;
  enrolledAt: string;
}

export interface MyBook {
  id: string;
  slug: string;
  title: string;
  coverUrl: string | null;
  /** Signed, ready-to-use link (no Authorization header needed). Null until the PDF is attached. */
  downloadUrl: string | null;
  enrolledAt: string;
}

export interface MyEnrollments {
  courses: MyCourse[];
  books: MyBook[];
}

export interface LearnLesson {
  /** Set for quiz lessons ("Module check · 3 questions"). */
  questionCount: number | null;
  id: string;
  kind: LessonKind;
  title: string;
  order: number;
  durationSec: number;
  freePreview: boolean;
  completed: boolean;
  positionSec: number;
}

export interface LearnModule {
  id: string;
  number: string;
  title: string;
  promise: string | null;
  order: number;
  /** Teaching lessons only: the module check is counted separately. */
  lessonCount: number;
  minutes: number;
  lessons: LearnLesson[];
}

export interface LearnCurriculum {
  course: {
    id: string;
    slug: string;
    title: string;
    lessonCount: number;
    completedCount: number;
    progressPct: number;
    resumeLessonId: string | null;
    legalNotice: string | null;
  };
  modules: LearnModule[];
}

export interface LessonQuiz {
  id: string;
  passMarkPct: number;
  /** No answer key: grading happens on the server. */
  questions: { prompt: string; options: string[] }[];
  /** This learner's last attempts, newest first. */
  attempts: { scorePct: number; passed: boolean; createdAt: string }[];
}

export interface LessonSubmission {
  text: string;
  status: "submitted" | "reviewed";
  feedback: string | null;
  updatedAt: string;
}

export interface LessonSource {
  title: string;
  url: string;
}

export interface LessonContent {
  id: string;
  courseId: string;
  moduleId: string;
  kind: LessonKind;
  title: string;
  freePreview: boolean;
  durationSec: number;
  body: string | null;
  /** Structured lesson layout: all optional. Points, mistake and checklist items are inline Markdown. */
  hook: string | null;
  points: string[];
  mistake: string | null;
  checklist: string[];
  sources: LessonSource[];
  /** PDF files to save. url is signed and relative: wrap with mediaUrl(). */
  downloads: { title: string; size: number; url: string }[];
  /** Signed URL for a <video> element; relative, wrap with mediaUrl(). */
  video: { url: string } | null;
  /** Signed URL of the narration, for an <audio> element. */
  audio: { url: string } | null;
  /** Where this lesson sits: "Module 00 · title · Lesson 2 of 3". position is null for the module check. */
  module: { number: string; title: string; position: number | null; lessonCount: number } | null;
  quiz: LessonQuiz | null;
  /** Assignment lessons only: the learner's own answer, once submitted. */
  submission: LessonSubmission | null;
  progress: { completed: boolean; positionSec: number; checks: number[] };
  prevLessonId: string | null;
  nextLessonId: string | null;
  nextLessonKind: LessonKind | null;
}

export interface ProgressResult {
  completedCount: number;
  lessonCount: number;
  progressPct: number;
}

export interface QuizResult {
  attemptId: string;
  scorePct: number;
  passed: boolean;
  passMarkPct: number;
  /** The right answer and its explanation for every question, in order. */
  review: { correctIndex: number; why: string | null }[];
}

export interface OrderView {
  id: string;
  status: OrderStatus;
  /** What was actually charged once paid (list price while pending). */
  amountCents: number;
  /** Promo-code discount already deducted from amountCents; 0 when none. */
  discountCents: number;
  currency: string;
  items: { kind: ItemKind; itemId: string; title: string; priceCents: number }[];
  paidAt: string | null;
  createdAt: string;
  /** A Stripe PDF invoice exists for this order. */
  hasInvoice: boolean;
}

// ── studio (admin) ───────────────────────────────────────────────────────────
export interface AdminCourseRow {
  id: string;
  slug: string;
  title: string;
  status: PublishStatus;
  format: CourseFormat;
  priceCents: number;
  currency: string;
  lessonCount: number;
  studentCount: number;
  updatedAt: string;
}

export interface AdminCourse {
  _id: string;
  slug: string;
  title: string;
  categories: string[];
  format: CourseFormat;
  priceCents: number;
  listPriceCents?: number;
  currency: string;
  status: PublishStatus;
  featured: boolean;
  coverAssetId?: string;
  landing: CourseLanding;
  createdAt: string;
  updatedAt: string;
}

export interface AdminLesson {
  _id: string;
  courseId: string;
  moduleId: string;
  kind: LessonKind;
  title: string;
  order: number;
  freePreview: boolean;
  durationSec: number;
  body?: string;
  assetId?: string;
  audioAssetId?: string;
  hook?: string;
  points?: string[];
  mistake?: string;
  checklist?: string[];
  sources?: LessonSource[];
  downloads?: { title: string; assetId: string }[];
  hasQuiz: boolean;
}

export interface AdminModule {
  _id: string;
  courseId: string;
  number?: string;
  promise?: string;
  title: string;
  order: number;
  freePreview: boolean;
  lessons: AdminLesson[];
}

export interface AdminCourseDetail {
  course: AdminCourse;
  modules: AdminModule[];
}

export interface AdminQuiz {
  _id: string;
  lessonId: string;
  courseId: string;
  passMarkPct: number;
  /** Studio only: includes the answer key. */
  questions: { prompt: string; options: string[]; correctIndex: number; why?: string }[];
}

export interface Asset {
  id: string;
  kind: AssetKind;
  originalName: string;
  mime: string;
  size: number;
  status: "uploaded" | "ready" | "published";
  createdAt: string;
  /** Signed for video/PDF, plain path for images. Wrap with mediaUrl(). */
  previewUrl: string;
}

export interface AdminBook {
  _id: string;
  slug: string;
  title: string;
  description: string;
  chapters: { title: string; summary?: string }[];
  exhibits: { title: string }[];
  priceCents: number;
  currency: string;
  status: PublishStatus;
  coverAssetId?: string;
  pdfAssetId?: string;
}

export interface StudentRow {
  _id: string;
  email: string;
  firstName: string;
  lastName: string;
  country?: string;
  createdAt: string;
  banned: boolean;
  enrollments: number;
  lastGrantedAt: string;
}

export interface AdminOrder {
  _id: string;
  userId: string;
  items: { kind: ItemKind; itemId: string; title: string; priceCents: number }[];
  amountCents: number;
  currency: string;
  provider: "stripe";
  status: OrderStatus;
  paidAt?: string;
  createdAt: string;
  customer?: { email: string; firstName: string; lastName: string } | null;
}

export interface StudentDetail {
  user: Omit<StudentRow, "enrollments" | "lastGrantedAt">;
  enrollments: {
    id: string;
    kind: ItemKind;
    itemId: string;
    title: string;
    source: "purchase" | "admin" | "free";
    grantedAt: string;
    revokedAt: string | null;
    progressPct: number | null;
  }[];
  orders: AdminOrder[];
}

export interface Dashboard {
  currency: string;
  revenue: { totalCents: number; last30DaysCents: number; monthly: { month: string; cents: number }[] };
  orders: { paid: number; pending: number; refunded: number; failed: number };
  students: { active: number };
  courses: { published: number; draft: number };
  topCourses: { id: string; title: string; slug: string | null; students: number }[];
  recentOrders: {
    id: string;
    status: OrderStatus;
    title: string;
    amountCents: number;
    currency: string;
    customerEmail: string | null;
    customerName: string | null;
    createdAt: string;
  }[];
}

export interface AdminSubmission {
  id: string;
  text: string;
  status: "submitted" | "reviewed";
  feedback: string | null;
  updatedAt: string;
  studentEmail: string | null;
  studentName: string | null;
  lessonTitle: string;
  courseTitle: string;
}
