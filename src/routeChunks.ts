export const loadBookingPage = () => import("./page/BookingPage");
export const loadNewsPage = () => import("./page/NewsPage");
export const loadArticlePage = () => import("./page/ArticlePage");

export function warmRoute(load: () => Promise<unknown>) {
  return () => { void load().catch(() => undefined); };
}
