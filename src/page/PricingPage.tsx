import { Link } from "react-router-dom";
import { SHOW_PRICE, contactLabel } from "../config";
import { useLanguage } from "../context/LanguageContext";
import { usesCalendarDay } from "../data/bookingDates";
import { bookingVehicles } from "../data/bookingVehicles";

export default function PricingPage() {
  const { language } = useLanguage();
  const isEnglish = language === "EN";
  const label = (vi: string, en: string) => isEnglish ? en : vi;

  return (
    <>
      <div className="page-head">
        <div className="wrap">
          <h1>{label("Bảng giá thuê xe điện Ninh Bình", "Electric scooter and e-bike rental prices in Ninh Binh")}</h1>
          <p className="lead">
            {label(
              "Xem giá theo khu vực nhận xe ở trung tâm thành phố, Tam Cốc và Tràng An. Bạn có thể nhận tại cửa hàng ở Hoa Lư hoặc hẹn giao đến khách sạn, homestay.",
              "Compare daily rates for Ninh Binh city centre, Tam Coc and Trang An. Pick up at our shop in Hoa Lu or arrange delivery to your hotel or homestay.",
            )}
          </p>
        </div>
      </div>
      <div className="wrap prose">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-current">
                <th scope="col" className="p-3">{label("Xe", "Vehicle")}</th>
                <th scope="col" className="p-3">{label("Giá thuê", "Rate")}</th>
                <th scope="col" className="p-3">{label("Thời gian thuê một ngày", "One-day rental period")}</th>
              </tr>
            </thead>
            <tbody>
              {bookingVehicles.map((vehicle) => (
                <tr key={vehicle.id} className="border-b border-black/10">
                  <th scope="row" className="p-3 font-semibold">
                    {isEnglish ? vehicle.nameEn ?? vehicle.name : vehicle.name}
                    <small className="block font-normal">
                      {vehicle.requiresLicense
                        ? label("Cần giấy phép lái xe", "Driving licence required")
                        : label("Không yêu cầu giấy phép lái xe", "No driving licence required")}
                    </small>
                  </th>
                  <td className="p-3">
                    {SHOW_PRICE ? (isEnglish ? vehicle.pricingEn.day1 : vehicle.pricing.day1) : contactLabel(language)}
                  </td>
                  <td className="p-3">
                    {usesCalendarDay(vehicle.id)
                      ? label("Trả chậm nhất lúc 23:59 ngày thuê cuối", "Return by 23:59 on your last rental day")
                      : label("24 giờ kể từ lúc nhận xe", "24 hours from pickup")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-6">
          <Link className="btn" to="/booking">{label("Đặt xe ngay", "Book your ride")}</Link>
        </p>
      </div>
    </>
  );
}
