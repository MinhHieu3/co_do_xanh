import { Link } from "react-router-dom";
import { useLanguage } from "../context/LanguageContext";
import { articles } from "../data/articles";
import { rentalGuide } from "../data/editorialArticles";

export default function NewsPage() {
  const { language } = useLanguage();
  const english = language === "EN";
  const lang = english ? "EN" : "VI";
  const guide = english ? rentalGuide.EN : rentalGuide;

  return (
    <>
      <div className="page-head">
        <div className="wrap">
          <p className="eyebrow">{lang === "EN" ? "Rental guides" : "Cẩm nang thuê xe"}</p>
          <h1>{lang === "EN" ? "Electric motorbike rental in Ninh Binh – travel guides & tips" : "Thuê xe máy điện Ninh Bình – cẩm nang & kinh nghiệm"}</h1>
          <p className="lead">
            {lang === "EN"
              ? "Routes, prices and itineraries for renting an electric motorbike and exploring Ninh Binh."
              : "Lịch trình, giá thuê và kinh nghiệm khi thuê xe máy điện khám phá Ninh Bình."}
          </p>
          <p>
            <Link className="link-arrow" to="/news/kinh-nghiem-thue-xe-may-dien-ninh-binh">
              {guide.title}
            </Link>
          </p>
        </div>
      </div>
      <section style={{ paddingTop: 36 }}>
        <div className="wrap">
          <div className="rides">
            {articles.map((a) => (
              <article className="ride" key={a.slug}>
                <Link to={`/news/${a.slug}`} className="ride-link">
                  <img
                    src={a.thumbnail.path}
                    srcSet={`${a.thumbnail.path} ${a.thumbnail.width}w, ${a.image} ${a.imageWidth}w`}
                    sizes="(min-width: 820px) 520px, 92vw"
                    width={a.imageWidth}
                    height={a.imageHeight}
                    alt={a[lang].title}
                    loading="lazy"
                    decoding="async"
                  />
                  <div className="ride-body">
                    <span className="kind">{a.category[lang]} · {new Date(a.date).toLocaleDateString(lang === "VI" ? "vi-VN" : "en-GB")}</span>
                    <h3>{a[lang].title}</h3>
                    <p className="pitch">{a[lang].desc}</p>
                  </div>
                  <div className="ride-foot">
                    <span className="link-arrow">{lang === "EN" ? "Read more" : "Đọc tiếp"}</span>
                  </div>
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
