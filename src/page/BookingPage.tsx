import { useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { Link, useLocation } from "react-router-dom";
import { stockOf } from "../data/vehicles";
import { bookingDayPrice, bookingVehicles, findBookingVehicle } from "../data/bookingVehicles";
import { bookingAreaLabel, bookingModels, bookingMoney } from "../data/bookingDisplay";
import { getBookingDates, usesCalendarDay } from "../data/bookingDates";
import { useLanguage } from "../context/LanguageContext";
import { PRIMARY_PHONE_LINK, SHOW_PRICE, contactLabel } from "../config";
import { ENGLISH_HOME } from "../seo/publicPath";

const businessDate = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Ho_Chi_Minh" });
const todayInNinhBinh = () => businessDate.format(new Date());
const noServerDate = () => "";
const subscribeToDate = (notify: () => void) => {
  const timer = window.setInterval(notify, 30_000);
  return () => window.clearInterval(timer);
};
const durations = Array.from({ length: 14 }, (_, index) => index + 1);
const pickupHours = [7, 9, 11, 13, 15, 17];
const hourLabel = (hour: number) => `${String(hour).padStart(2, "0")}:00`;

export default function BookingPage() {
  const { language } = useLanguage();
  const english = language === "EN";
  const label = (vi: string, en: string) => english ? en : vi;
  const { search, state } = useLocation();
  const today = useSyncExternalStore(subscribeToDate, todayInNinhBinh, noServerDate);
  const [selectedId, setSelectedId] = useState<string>();
  const requestedId = today ? new URLSearchParams(search).get("vehicle") ?? state?.selectedVehicle : undefined;
  const vehicle = findBookingVehicle(selectedId ?? requestedId) ?? bookingVehicles[0];
  const [quantity, setQuantity] = useState(1);
  const [chosenDate, setChosenDate] = useState<string>();
  const [days, setDays] = useState(1);
  const [pickupHour, setPickupHour] = useState(7);
  const [delivery, setDelivery] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState<{ orderId?: unknown }>();
  const [error, setError] = useState("");
  const submitInProgress = useRef(false);

  const available = stockOf(vehicle.modelId);
  const count = Math.min(quantity, available);
  const startDate = chosenDate ?? today;
  const dates = getBookingDates(startDate, days, pickupHour, vehicle.id);
  const dailyPrice = bookingDayPrice(vehicle);
  const price = (amount: number) => SHOW_PRICE ? bookingMoney(amount, english) : contactLabel(language);
  const total = price(dailyPrice * days * count);
  const daysLabel = label(`${days} ngày`, `${days} ${days === 1 ? "day" : "days"}`);
  const vehicleName = english ? vehicle.nameEn ?? vehicle.name : vehicle.name;
  const pickupPlace = delivery ? label("Giao tận nơi", "Delivery") : label("Tại cửa hàng", "At the shop");
  const pickupTime = dates ? `${dates.pickupDate} – ${hourLabel(pickupHour + 2)}` : "";
  const orderId = confirmation?.orderId;
  const ready = Boolean(today) && !isSubmitting;

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!ready || submitInProgress.current) return;
    const data = new FormData(event.currentTarget);
    if (data.get("website")) return;
    if (!dates || startDate < todayInNinhBinh() || count < 1) {
      setError(label("Vui lòng kiểm tra lại ngày nhận và số lượng xe.", "Please check your pickup date and the number of vehicles."));
      return;
    }
    const name = String(data.get("name") ?? "").trim();
    const phone = String(data.get("phone") ?? "").trim();
    const deliveryAddress = String(data.get("deliveryAddress") ?? "").trim();
    const invalidField = !name ? "name" : phone.replace(/\D/g, "").length < 7 ? "phone" : delivery && !deliveryAddress ? "deliveryAddress" : null;
    if (invalidField) {
      const field = event.currentTarget.elements.namedItem(invalidField);
      if (field instanceof HTMLInputElement) {
        field.setCustomValidity(invalidField === "phone"
          ? label("Vui lòng nhập số điện thoại có ít nhất 7 chữ số.", "Enter a phone number with at least 7 digits.")
          : label("Vui lòng điền thông tin này.", "Please fill in this field."));
        field.reportValidity();
      }
      return;
    }

    submitInProgress.current = true;
    setIsSubmitting(true);
    setError("");
    const unconfirmed = label(
      "Hệ thống chưa xác nhận đã nhận yêu cầu. Vui lòng gọi cửa hàng để kiểm tra trước khi gửi lại.",
      "We couldn’t confirm receipt. Please call the shop to check before sending again.",
    );
    try {
      const response = await fetch("/api/forms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "booking",
          name,
          phone,
          email: data.get("email") ?? "",
          vehicleId: vehicle.id,
          startDate,
          days,
          windowStart: String(pickupHour),
          quantity: count,
          pickupLocation: delivery ? "Giao tận nơi" : "Tại cửa hàng",
          deliveryAddress,
          notes: data.get("notes") ?? "",
        }),
      });
      const result = await response.json().catch(() => null);
      if (response.ok && result?.success === true) {
        setConfirmation({ orderId: result.orderId });
      } else if (response.status === 400 && result?.success === false) {
        setError(label("Vui lòng kiểm tra ngày thuê, số lượng xe và thông tin liên hệ.", "Please check your rental date, vehicle quantity and contact details."));
      } else {
        setError(unconfirmed);
      }
    } catch {
      setError(unconfirmed);
    } finally {
      submitInProgress.current = false;
      setIsSubmitting(false);
    }
  };

  const clearValidity = (event: FormEvent<HTMLInputElement>) => event.currentTarget.setCustomValidity("");

  if (confirmation) {
    return (
      <div className="wrap prose">
        <div className="page-head">
          <h1 tabIndex={-1} ref={(heading) => { heading?.focus(); }}>
            {label("Đã nhận yêu cầu đặt xe", "Booking request received")}
          </h1>
          <p className="lead">{label("Cửa hàng sẽ liên hệ theo số bạn đã nhập để xác nhận xe và giờ nhận.", "We’ll use the number you provided to confirm your vehicle and pickup time.")}</p>
          {(typeof orderId === "string" || typeof orderId === "number") && <p>{label("Mã đơn", "Booking number")} <strong>#{orderId}</strong></p>}
        </div>
        <div className="ticket mt-6">
          <div className="ticket-top"><b>{vehicleName}</b></div>
          <div className="ticket-body">
            <div className="row"><span>{label("Nhận xe", "Pickup")}</span><span>{pickupTime}</span></div>
            <div className="row"><span>{label("Trả xe", "Return")}</span><span>{dates?.dropoffDate}</span></div>
            <div className="row"><span>{label("Số lượng xe", "Vehicles")}</span><span>{count}</span></div>
          </div>
          <div className="ticket-total"><span>{label("Tổng dự kiến", "Estimated total")}</span><b>{total}</b></div>
        </div>
        <p className="mt-8"><Link className="link-arrow" to={`${english ? ENGLISH_HOME : "/"}#reach`}>{label("Gợi ý điểm đến ở Ninh Bình", "Places to visit in Ninh Binh")}</Link></p>
      </div>
    );
  }

  return (
    <>
      <div className="page-head" id="book-head">
        <div className="wrap">
          <h1>{label("Đặt thuê xe điện Ninh Bình", "Book an electric ride in Ninh Binh")}</h1>
          <p className="lead">{label("Chọn xe, ngày thuê và nơi nhận. Cửa hàng liên hệ xác nhận trước khi giao xe. Bạn thanh toán khi nhận xe.", "Choose your ride, rental dates and pickup location. We’ll contact you to confirm. Pay when you get your ride.")}</p>
        </div>
      </div>

      <section className="book">
        <div className="wrap">
          <form className="book-grid" onSubmit={onSubmit}>
            <div>
              <fieldset disabled={!ready}>
                <legend><i>1</i> {label("Chọn xe và mức giá", "Choose your ride and rate")}</legend>
                <p className="hint mb-4">{label("Nếu giao Evo Lite hoặc Phoenix, chọn giá theo khu vực giao xe.", "For Evo Lite or Phoenix delivery, choose the rate for your drop-off area.")}</p>
                <div className="grid gap-3 min-[660px]:grid-cols-2">
                  {bookingModels.map((model) => {
                    const modelName = english ? model.nameEn : model.name;
                    return (
                      <div key={model.id} className="flex flex-col gap-3 rounded-xl border-2 border-[var(--line)] bg-[var(--card)] p-3">
                        <div className="flex items-center gap-3">
                          <img src={model.image} width={78} height={62} alt="" decoding="async" className="h-[62px] w-[78px] shrink-0 rounded-md bg-white object-contain" />
                          <div>
                            <h2 className="text-lg">{modelName}</h2>
                            <p className="hint">
                              {model.requiresLicense ? label("Cần bằng lái", "Licence required") : label("Không cần bằng lái", "No licence required")}
                            </p>
                          </div>
                        </div>
                        <div className="mt-auto grid gap-2">
                          {model.options.map((option) => {
                            const area = option.area ? bookingAreaLabel(option.area, english) : label("Chọn xe", "Select ride");
                            const optionLabel = `${modelName} · ${area}`;
                            return (
                              <label key={option.id} className={`flex min-h-12 cursor-pointer items-center gap-2 rounded-lg border p-2 ${vehicle.id === option.id ? "border-[var(--jungle)] bg-[var(--sky)]" : "border-[var(--line)] bg-white"}`}>
                                <input
                                  type="radio"
                                  name="vehicle"
                                  value={option.id}
                                  checked={vehicle.id === option.id}
                                  aria-label={optionLabel}
                                  className="m-0 h-4 w-4 shrink-0 accent-[var(--jungle)]"
                                  onChange={() => {
                                    setSelectedId(option.id);
                                    setQuantity(Math.min(count, stockOf(model.id)));
                                  }}
                                />
                                <span className="text-sm">
                                  <span className="block">{area}</span>
                                  <strong>{price(option.dailyPrice)}{SHOW_PRICE && label("/ngày", "/day")}</strong>
                                </span>
                              </label>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <strong id="booking-quantity">{label("Số lượng xe", "Number of vehicles")}</strong>
                  <div className="stepper" role="group" aria-labelledby="booking-quantity">
                    <button type="button" aria-label={label("Giảm số lượng", "Decrease quantity")} disabled={count <= 1} onClick={() => setQuantity(count - 1)}>&minus;</button>
                    <output>{count}</output>
                    <button type="button" aria-label={label("Tăng số lượng", "Increase quantity")} disabled={count >= available} onClick={() => setQuantity(count + 1)}>+</button>
                  </div>
                  <span className="hint">{label(`Tối đa ${available} xe mỗi đơn`, `Up to ${available} per booking`)}</span>
                </div>
              </fieldset>

              <fieldset disabled={!ready}>
                <legend><i>2</i> {label("Chọn ngày và giờ nhận", "Choose your dates and pickup time")}</legend>
                <div className="fields three">
                  <div className="field min-w-0">
                    <label htmlFor="f-date">{label("Ngày nhận xe", "Pickup date")}</label>
                    <input id="f-date" type="date" min={today || undefined} value={startDate} onChange={(event) => setChosenDate(event.currentTarget.value)} className="min-w-0" required />
                  </div>
                  <div className="field">
                    <label htmlFor="f-days">{label("Số ngày thuê", "Rental days")}</label>
                    <select id="f-days" value={days} onChange={(event) => setDays(Number(event.currentTarget.value))} aria-describedby="f-return">
                      {durations.map((duration) => <option key={duration} value={duration}>{label(`${duration} ngày`, `${duration} ${duration === 1 ? "day" : "days"}`)}</option>)}
                    </select>
                  </div>
                  <div className="field">
                    <label htmlFor="f-time">{label("Khung giờ nhận xe", "Pickup window")}</label>
                    <select id="f-time" value={pickupHour} onChange={(event) => setPickupHour(Number(event.currentTarget.value))}>
                      {pickupHours.map((hour) => <option key={hour} value={hour}>{`${hourLabel(hour)} – ${hourLabel(hour + 2)}`}</option>)}
                    </select>
                  </div>
                </div>
                <p className="hint mt-3" id="f-return" role="status">
                  {dates && <><strong>{label("Trả xe", "Return")}</strong>{` · ${dates.dropoffDate}`}</>}
                </p>
                <p className="hint">
                  {usesCalendarDay(vehicle.id)
                    ? label("Xe này tính theo ngày lịch, trả trước hoặc lúc 23:59 ngày thuê cuối.", "This ride is priced by calendar day. Return by 23:59 on your last rental day.")
                    : label("Mỗi ngày thuê là 24 giờ kể từ giờ nhận xe.", "Each rental day is 24 hours from pickup.")}
                </p>
              </fieldset>

              <fieldset disabled={!ready}>
                <legend><i>3</i> {label("Nơi nhận và thông tin liên hệ", "Pickup and contact details")}</legend>
                <div className="fields">
                  <div role="group" aria-label={label("Nơi nhận xe", "Pickup location")} className="grid gap-2 sm:grid-cols-2">
                    <label className="flex min-h-12 cursor-pointer items-center gap-2 rounded-lg border border-[var(--line)] bg-white p-3">
                      <input type="radio" name="pickupMethod" checked={delivery} onChange={() => setDelivery(true)} className="accent-[var(--jungle)]" />
                      {label("Giao tận khách sạn / homestay", "Deliver to my hotel / homestay")}
                    </label>
                    <label className="flex min-h-12 cursor-pointer items-center gap-2 rounded-lg border border-[var(--line)] bg-white p-3">
                      <input type="radio" name="pickupMethod" checked={!delivery} onChange={() => setDelivery(false)} className="accent-[var(--jungle)]" />
                      {label("Nhận tại cửa hàng", "Collect at the shop")}
                    </label>
                  </div>
                  <div className="field" hidden={!delivery}>
                    <label htmlFor="f-hotel">{label("Tên khách sạn / homestay", "Hotel or homestay name")}</label>
                    <input id="f-hotel" name="deliveryAddress" type="text" maxLength={160} required={delivery} disabled={!delivery} onInput={clearValidity} />
                  </div>
                  <div className="fields two">
                    <div className="field">
                      <label htmlFor="f-name">{label("Họ và tên", "Full name")}</label>
                      <input id="f-name" name="name" type="text" autoComplete="name" maxLength={100} required onInput={clearValidity} />
                    </div>
                    <div className="field">
                      <label htmlFor="f-phone">{label("Điện thoại / Zalo / WhatsApp", "Phone / Zalo / WhatsApp")}</label>
                      <input id="f-phone" name="phone" type="tel" autoComplete="tel" maxLength={24} required onInput={clearValidity} />
                    </div>
                  </div>
                  <details className="rounded-lg border border-[var(--line)] bg-[var(--card)] px-3" onInvalid={(event) => { event.currentTarget.open = true; }}>
                    <summary className="cursor-pointer py-3 font-semibold">{label("Thêm email hoặc ghi chú (tùy chọn)", "Add email or a note (optional)")}</summary>
                    <div className="fields pb-3">
                      <div className="field">
                        <label htmlFor="f-email">Email</label>
                        <input id="f-email" name="email" type="email" autoComplete="email" maxLength={120} />
                      </div>
                      <div className="field">
                        <label htmlFor="f-notes">{label("Ghi chú", "Notes")}</label>
                        <textarea id="f-notes" name="notes" maxLength={500} />
                      </div>
                    </div>
                  </details>
                </div>
                <div className="hp" aria-hidden="true"><label>Leave this empty <input name="website" type="text" tabIndex={-1} autoComplete="off" /></label></div>
              </fieldset>
            </div>

            <aside id="booking-review" tabIndex={-1} className="scroll-mt-24 max-[939px]:pb-20">
              <div className="ticket">
                <div className="ticket-top"><small>{label("Yêu cầu đặt xe", "Booking request")}</small><b>{vehicleName}</b></div>
                <div className="ticket-body">
                  <div className="row"><span>{label("Số xe và ngày thuê", "Vehicles and days")}</span><span>{count} × {daysLabel}</span></div>
                  <div className="row"><span>{label("Nơi nhận", "Pickup location")}</span><span>{pickupPlace}</span></div>
                  {dates && <>
                    <div className="row"><span>{label("Nhận xe", "Pickup")}</span><span>{pickupTime}</span></div>
                    <div className="row"><span>{label("Trả xe", "Return")}</span><span>{dates.dropoffDate}</span></div>
                  </>}
                </div>
                <div className="ticket-total"><span>{label("Tổng dự kiến", "Estimated total")}</span><b aria-live="polite">{total}</b></div>
                <p className="ticket-note">{label("Thanh toán bằng tiền mặt khi nhận xe.", "Pay in cash when you get your ride.")}</p>
              </div>
              <div className="mt-5">
                {error && <p className="form-error on" role="alert" tabIndex={-1} ref={(notice) => { notice?.focus(); }}>
                  {error} <a href={PRIMARY_PHONE_LINK} className="underline">{label("Gọi cửa hàng", "Call the shop")}</a>
                </p>}
                <div className="submit-row"><button className="btn" type="submit" disabled={!ready}>{isSubmitting ? label("Đang gửi…", "Sending…") : label("Gửi yêu cầu đặt xe", "Send booking request")}</button></div>
                <p className="agree">{label("Khi gửi yêu cầu, bạn đồng ý với ", "By sending this request, you agree to the ")}<Link to="/policy" target="_blank" rel="noreferrer">{label("điều khoản thuê xe", "rental terms")}</Link>.</p>
              </div>
            </aside>
          </form>
        </div>
      </section>

      <div className="bookbar paybar on" id="paybar">
        <span>{label("Tổng dự kiến", "Estimated total")}<b>{total}</b></span>
        <a className="btn btn-sm" href="#booking-review">{label("Xem đơn", "Review booking")}</a>
      </div>
    </>
  );
}
