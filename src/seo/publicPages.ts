import { articles, rentalGuide } from "../data/editorialArticles.ts";

import { ENGLISH_HOME } from "./publicPath.ts";
const guideSlug = "kinh-nghiem-thue-xe-may-dien-ninh-binh";

const homepage = {
  lastmod: "2026-11-30",
  sources: ["src/page/HomePage.tsx", "src/data/ebikeShared.ts", "src/data/vi.ts", "src/data/en.ts"],
};

const staticPages = [
  { path: "/", ...homepage },
  { path: ENGLISH_HOME, ...homepage },
  { path: "/booking", lastmod: "2026-11-30", sources: ["src/page/BookingPage.tsx", "src/data/bookingVehicles.ts", "src/data/vehicles.ts", "src/data/bookingDates.ts"] },
  { path: "/pricing", lastmod: "2026-11-30", sources: ["src/page/PricingPage.tsx", "src/data/bookingVehicles.ts", "src/data/vehicles.ts", "src/data/bookingDates.ts"] },
  { path: "/news", lastmod: "2026-11-25", sources: ["src/page/NewsPage.tsx"] },
  { path: "/contact", lastmod: "2026-11-27", sources: ["src/page/ContactPage.tsx", "src/data/business.ts"] },
  { path: "/doi-pin", lastmod: "2026-11-25", sources: ["src/page/BatterySwapPage.tsx", "public/ebike/data/vinfast-battery-swap.json"] },
  { path: "/faq", lastmod: "2026-10-15", sources: ["src/page/FaqPage.tsx"] },
  { path: "/policy", lastmod: "2026-11-25", sources: ["src/page/PolicyPage.tsx"] },
  { path: "/privacy", lastmod: "2026-10-15", sources: ["src/page/PrivacyPage.tsx"] },
];

export function publicPages() {
  const today = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Ho_Chi_Minh" }).format(new Date());
  const posts = [...articles, { ...rentalGuide, slug: guideSlug }]
    .filter(({ date }) => date <= today)
    .map(({ slug, modified, date }) => ({ path: `/news/${slug}`, lastmod: modified || date, sources: [] }));
  const latestPost = posts.reduce((latest, post) => post.lastmod > latest ? post.lastmod : latest, "");
  return [
    ...staticPages.map((page) => page.path === "/news" && latestPost > page.lastmod ? { ...page, lastmod: latestPost } : page),
    ...posts,
  ];
}
