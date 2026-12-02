import { bookingDayPrice, bookingVehicles, PHOENIX_BOOKING_ID } from "./bookingVehicles";
import { EVO_LITE_ID } from "./vehicles";

const thumbnailFiles: Record<string, string> = {
  [EVO_LITE_ID]: "ride-evo-lite",
  [PHOENIX_BOOKING_ID]: "phoenix-pair",
  "vinfast-evo": "ride-evo",
  "vinfast-feliz-2": "ride-feliz2",
};

export const bookingModels = bookingVehicles.filter((vehicle) => vehicle.id === vehicle.modelId).map((vehicle) => ({
  id: vehicle.id,
  name: vehicle.modelName,
  nameEn: vehicle.modelNameEn ?? vehicle.modelName,
  image: thumbnailFiles[vehicle.id] ? `/ebike/img/${thumbnailFiles[vehicle.id]}-180.webp` : vehicle.image,
  requiresLicense: vehicle.requiresLicense,
  options: bookingVehicles.filter((option) => option.modelId === vehicle.id).map((option) => ({
    id: option.id,
    area: option.area,
    dailyPrice: bookingDayPrice(option),
  })),
}));

const areas = {
  city: { VI: "Trung tâm thành phố (dưới 5 km)", EN: "City centre (under 5 km)" },
  "tam-coc-trang-an": { VI: "Tam Cốc, Tràng An", EN: "Tam Coc, Trang An" },
};

export function bookingAreaLabel(area: keyof typeof areas, english: boolean) {
  return areas[area][english ? "EN" : "VI"];
}

const vietnameseNumber = new Intl.NumberFormat("vi-VN");
const englishNumber = new Intl.NumberFormat("en-GB");

export function bookingMoney(amount: number, english: boolean) {
  return english ? `${englishNumber.format(amount)} VND` : `${vietnameseNumber.format(amount)}đ`;
}

export function bookingLink(vehicleId: string) {
  return `/booking?vehicle=${encodeURIComponent(vehicleId)}`;
}
