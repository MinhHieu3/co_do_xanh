import { lazy, Suspense, useEffect } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import Header from "./component/Header";
import Footer from "./component/Footer";
import RouteLoadBoundary from "./component/RouteLoadBoundary";
import PricingPage from "./page/PricingPage";
import { loadArticlePage, loadBookingPage, loadNewsPage } from "./routeChunks";
import { LanguageProvider, useLanguage } from "./context/LanguageContext";
import { Toaster } from 'react-hot-toast';
import { getRouteMeta, type RouteMeta } from "./seo/routeMeta";
import { ENGLISH_HOME, publicPath } from "./seo/publicPath";

const HomePage = lazy(() => import("./page/HomePage"));
const BookingPage = lazy(loadBookingPage);
const ContactPage = lazy(() => import("./page/ContactPage"));
const NewsPage = lazy(loadNewsPage);
const AdminLayout = lazy(() => import("./page/Admin/AdminLayout"));
const KinhNghiemThueXe = lazy(() => import("./page/EditorialGuidePage"));
const ArticlePage = lazy(loadArticlePage);
const PolicyPage = lazy(() => import("./page/PolicyPage"));
const FaqPage = lazy(() => import("./page/FaqPage"));
const BatterySwapPage = lazy(() => import("./page/BatterySwapPage"));
const PrivacyPage = lazy(() => import("./page/PrivacyPage"));

function applyRouteMetadata(meta: RouteMeta, isEnglish: boolean) {
  document.title = meta.title;
  document.documentElement.lang = isEnglish ? "en" : "vi";

  const tags = [
    ["name", "description", meta.description],
    ["property", "og:title", meta.title],
    ["property", "og:description", meta.description],
    ["property", "og:image", meta.image],
    ["property", "og:url", meta.canonical],
  ];
  for (const [attribute, key, value] of tags) {
    let element = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
    if (!element) {
      element = document.createElement("meta");
      element.setAttribute(attribute, key);
      document.head.appendChild(element);
    }
    element.content = value;
  }

  let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement("link");
    canonical.rel = "canonical";
    document.head.appendChild(canonical);
  }
  canonical.href = meta.canonical;

  document.head.querySelectorAll("script[data-route-schema]").forEach((script) => script.remove());
  for (const schema of meta.schemas) {
    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.dataset.routeSchema = "";
    script.text = JSON.stringify(schema);
    document.head.appendChild(script);
  }
}

function RouteMetadata() {
  const { pathname } = useLocation();
  const { language } = useLanguage();

  useEffect(() => {
    const isEnglish = language === "EN";
    const path = publicPath(pathname);
    if (!path.startsWith("/news/")) {
      applyRouteMetadata(getRouteMeta(path, isEnglish), isEnglish);
      return;
    }

    let active = true;
    void import("./seo/editorialRouteMeta").then(
      ({ getEditorialRouteMeta }) => {
        if (active) applyRouteMetadata(getEditorialRouteMeta(path, isEnglish), isEnglish);
      },
      () => {
        if (active) applyRouteMetadata(getRouteMeta(path, isEnglish), isEnglish);
      },
    );
    return () => { active = false; };
  }, [language, pathname]);

  return null;
}

function RouteScroll() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    const target = hash && document.getElementById(hash.slice(1));
    if (target) target.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [pathname, hash]);

  return null;
}

function RouteLoading() {
  const { language } = useLanguage();
  return <p className="wrap notfound" role="status">{language === "EN" ? "Loading page…" : "Đang tải trang…"}</p>;
}

function NotFound() {
  const { language } = useLanguage();
  const english = language === "EN";
  return (
    <div className="wrap notfound">
      <h1>{english ? "Page not found" : "Không tìm thấy trang"}</h1>
      <p><a className="btn" href={english ? ENGLISH_HOME : "/"}>{english ? "Home" : "Về trang chủ"}</a></p>
    </div>
  );
}

function App({ initialLanguage }: { initialLanguage?: "VI" | "EN" } = {}) {
  const { pathname } = useLocation();
  const isAdminRoute = pathname === "/admin" || pathname.startsWith("/admin/");

  if (isAdminRoute) {
    return (
      <RouteLoadBoundary pathname={pathname}>
        <Suspense fallback={<p className="wrap notfound" role="status">Đang tải trang quản trị…</p>}>
          <Routes>
            <Route path="/admin/*" element={<AdminLayout />} />
          </Routes>
          <RouteScroll />
        </Suspense>
      </RouteLoadBoundary>
    );
  }

  return (
    <LanguageProvider initialLanguage={initialLanguage}>
      <RouteMetadata />
      <Toaster position="top-center" toastOptions={{ duration: 4000, style: { borderRadius: '16px', fontWeight: 'bold' } }} />
      <div className="eb min-h-screen flex flex-col w-full relative">
        <Header />
        <main id="main" className="flex-1 w-full min-h-[100vh] relative z-10">
          <RouteLoadBoundary pathname={pathname}>
            <Suspense fallback={<RouteLoading />}>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path={ENGLISH_HOME} element={<HomePage />} />
                <Route path="/index-en.html" element={<HomePage />} />
                <Route path="/booking" element={<BookingPage />} />
                <Route path="/pricing" element={<PricingPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/news" element={<NewsPage />} />
                <Route path="/news/kinh-nghiem-thue-xe-may-dien-ninh-binh" element={<KinhNghiemThueXe />} />
                <Route path="/news/:slug" element={<ArticlePage />} />
                <Route path="/doi-pin" element={<BatterySwapPage />} />
                <Route path="/faq" element={<FaqPage />} />
                <Route path="/policy" element={<PolicyPage />} />
                <Route path="/privacy" element={<PrivacyPage />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
              <RouteScroll />
            </Suspense>
          </RouteLoadBoundary>
        </main>
        <div className="relative z-10">
          <Footer />
        </div>
      </div>
    </LanguageProvider>
  );
}

export default App;
