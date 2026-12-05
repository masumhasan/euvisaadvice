import { ROUTES } from "@/constants/routes";

export interface StudioNavItem {
  label: string;
  icon: string;
  href: string;
  /** Returns true when the current pathname belongs to this nav item. */
  isActive: (pathname: string) => boolean;
}

const startsWith = (base: string) => (pathname: string) => pathname.startsWith(base);

export const STUDIO_NAV: StudioNavItem[] = [
  { label: "Dashboard", icon: "grid_view", href: ROUTES.studio.dashboard, isActive: (p) => p === ROUTES.studio.dashboard },
  { label: "Courses", icon: "auto_stories", href: ROUTES.studio.courses, isActive: startsWith(ROUTES.studio.courses) },
  { label: "Books", icon: "menu_book", href: ROUTES.studio.books, isActive: startsWith(ROUTES.studio.books) },
  { label: "Students & Orders", icon: "group", href: ROUTES.studio.students, isActive: startsWith(ROUTES.studio.students) },
  { label: "Assignments", icon: "assignment", href: ROUTES.studio.submissions, isActive: startsWith(ROUTES.studio.submissions) },
];
