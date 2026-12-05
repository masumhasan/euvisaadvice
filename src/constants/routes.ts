/** Main-site pages live in this same app now, so links are relative. */
export const MAIN_SITE_URL = "";

export const ROUTES = {
  home: "/",
  courses: "/courses",
  course: (slug: string) => `/courses/${slug}`,
  courseOverview: (slug: string) => `/learn/${slug}`,
  myLearning: "/my-learning",
  /** Students sign in here; admins use the same page and land in the studio. */
  login: "/login",
  register: "/register",
  forgotPassword: "/forgot-password",
  account: "/account",
  orders: "/my-learning/orders",
  book: (slug: string) => `/books/${slug}`,
  complete: (course: string) => `/learn/${course}/complete`,
  /** Convenience link for administrators: sign in, then open the studio. */
  adminLogin: "/login?next=/studio",
  lesson: (course: string, lesson: string) => `/learn/${course}/${lesson}`,
  paymentSuccess: "/payment/success",
  studio: {
    dashboard: "/studio",
    courses: "/studio/courses",
    newCourse: "/studio/courses/new",
    editCourse: (id: string) => `/studio/courses/${id}/edit`,
    books: "/studio/books",
    curriculum: (id: string) => `/studio/courses/${id}/curriculum`,
    upload: (id: string) => `/studio/courses/${id}/upload`,
    students: "/studio/students",
    submissions: "/studio/submissions",
  },
} as const;

export const MAIN_SITE_LINKS = {
  aiVisaAdvice: `${MAIN_SITE_URL}/legalchat`,
  services: `${MAIN_SITE_URL}/services`,
  howItWorks: `${MAIN_SITE_URL}/how-it-works`,
  about: `${MAIN_SITE_URL}/about-us`,
  terms: `${MAIN_SITE_URL}/terms-of-service`,
  privacy: `${MAIN_SITE_URL}/privacy-policy`,
  imprint: `${MAIN_SITE_URL}/imprint`,
} as const;
