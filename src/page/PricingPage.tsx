import { Link } from "react-router-dom";
import { SHOW_PRICE, contactLabel } from "../config";
import { useLanguage } from "../context/LanguageContext";
import { usesCalendarDay } from "../data/bookingDates";
import { bookingAreaLabel, bookingLink, bookingModels, bookingMoney } from "../data/bookingDisplay";
import { loadBookingPage, warmRoute } from "../routeChunks";

const warmBooking = warmRoute(loadBookingPage);

export default function PricingPage() {
  const { language } = useLanguage();
  const english = language === "EN";
  const label = (vi: string, en: string) => english ? en : vi;

  return (
    <>
      <div className="page-head">
        <div className="wrap">
          <h1>{label("Bảng giá thuê xe điện Ninh Bình", "Electric scooter and e-bike rental prices in Ninh Binh")}</h1>
          <p className="lead">
            {label(
              "Chọn giá theo khu vực nhận xe. Bạn có thể lấy xe tại cửa hàng ở Hoa Lư hoặc hẹn giao đến khách sạn, homestay.",
              "Choose a rate for your pickup area. Collect your ride at our shop in Hoa Lu or arrange delivery to your hotel or homestay.",
            )}
          </p>
        </div>
      </div>
      <div className="wrap py-8 pb-20">
        <div className="grid gap-4 sm:grid-cols-2">
          {bookingModels.map((model) => {
            const modelName = english ? model.nameEn : model.name;
            return (
              <article key={model.id} className="flex flex-col gap-3 rounded-xl border-2 border-[var(--line)] bg-[var(--card)] p-4">
                <div className="flex items-center gap-3">
                  <img src={model.image} width={78} height={62} alt="" decoding="async" className="h-[62px] w-[78px] shrink-0 rounded-md bg-white object-contain" />
                  <div>
                    <h2 className="text-xl">{modelName}</h2>
                    <p className="hint">{model.requiresLicense ? label("Cần bằng lái", "Licence required") : label("Không cần bằng lái", "No licence required")}</p>
                  </div>
                </div>
                <p className="hint">
                  {usesCalendarDay(model.id)
                    ? label("Trả chậm nhất lúc 23:59 ngày thuê cuối.", "Return by 23:59 on your last rental day.")
                    : label("Mỗi ngày thuê là 24 giờ kể từ giờ nhận xe.", "Each rental day is 24 hours from pickup.")}
                </p>
                <ul className="mt-auto grid gap-2">
                  {model.options.map((option) => {
                    const area = option.area ? bookingAreaLabel(option.area, english) : undefined;
                    const action = label("Đặt xe", "Book now");
                    return (
                      <li key={option.id} className="flex items-center justify-between gap-3 rounded-lg border border-[var(--line)] bg-white p-3">
                        <div className="text-sm">
                          {area && <span className="block">{area}</span>}
                          <strong>{SHOW_PRICE ? `${bookingMoney(option.dailyPrice, english)}${label("/ngày", "/day")}` : contactLabel(language)}</strong>
                        </div>
                        <Link to={bookingLink(option.id)} onPointerEnter={warmBooking} onFocus={warmBooking} className="btn btn-sm shrink-0" aria-label={`${action} ${modelName}${area ? ` · ${area}` : ""}`}>
                          {action}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </article>
            );
          })}
        </div>
      </div>
    </>
  );
}
