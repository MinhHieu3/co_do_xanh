import { MapPin } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { useLanguage } from "../context/LanguageContext";
import { ebikeContent, BRAND } from "../data/ebikeContent";
import { ENGLISH_HOME, publicPath } from "../seo/publicPath";
import { loadBookingPage, loadNewsPage, warmRoute } from "../routeChunks";

const warmBooking = warmRoute(loadBookingPage);
const warmNews = warmRoute(loadNewsPage);

export function BrandMark() {
  return (
    <img src="/logo.webp" alt={`${BRAND.top} ${BRAND.sub}`} style={{ height: 56, width: "auto", objectFit: "contain" }} />
  );
}

export default function Header() {
  const { language, setLanguage } = useLanguage();
  const c = ebikeContent[language as "VI" | "EN"].nav;
  const { pathname, hash } = useLocation();

  const swapLabel = language === "VI" ? "Bản đồ đổi pin" : "Battery swap map";

  // Xác định link nào đang active
  const activeHash = hash || "";
  const path = publicPath(pathname);
  const isHome = path === "/" || path === ENGLISH_HOME;
  const home = language === "EN" ? ENGLISH_HOME : "/";
  const nextLanguage = language === "VI" ? "EN" : "VI";

  const hashActive = (h: string) =>
    isHome && activeHash === h ? "page" : undefined;
  const pathActive = (p: string) =>
    pathname.startsWith(p) ? "page" : undefined;

  return (
    <header className="site-head">
      <div className="wrap">
        <Link className="brand" to={home} aria-label={`${BRAND.top} ${BRAND.sub}`}><BrandMark /></Link>
        <nav className="nav" aria-label="Main menu">
          <Link to={`${home}#day`} aria-current={hashActive("#day")}>{c.day}</Link>
          <Link to={`${home}#rides`} aria-current={hashActive("#rides")}>{c.rides}</Link>
          <Link to={`${home}#reach`} aria-current={hashActive("#reach")}>{c.reach}</Link>
          <Link to="/doi-pin" aria-current={pathActive("/doi-pin")}>{swapLabel}</Link>
          <Link to="/faq" aria-current={pathActive("/faq")}>{c.faq}</Link>
          <Link to="/news" aria-current={pathActive("/news")} onPointerEnter={warmNews} onFocus={warmNews}>{language === "VI" ? "Tin tức" : "News"}</Link>
          <Link to="/contact" aria-current={pathActive("/contact")}>{language === "VI" ? "Liên hệ" : "Contact"}</Link>
        </nav>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <Link className="text-inherit p-2 min-[860px]:hidden" to="/doi-pin" aria-label={swapLabel} aria-current={pathActive("/doi-pin")}>
            <MapPin size={20} aria-hidden="true" />
          </Link>
          {isHome ? (
            <Link
              className="btn btn-sm lang-btn"
              to={{ pathname: nextLanguage === "EN" ? ENGLISH_HOME : "/", hash }}
              onClick={() => setLanguage(nextLanguage)}
              aria-label="Switch language"
            >
              {nextLanguage}
            </Link>
          ) : (
            <button type="button" className="btn btn-sm lang-btn" onClick={() => setLanguage(nextLanguage)} aria-label="Switch language">
              {nextLanguage}
            </button>
          )}
          <Link className="btn btn-sm" to="/booking" onPointerEnter={warmBooking} onFocus={warmBooking}>{c.cta}</Link>
        </div>
      </div>
    </header>
  );
}
