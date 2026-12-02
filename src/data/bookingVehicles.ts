import { EVO_LITE_ID, vehicles, type Vehicle } from "./vehicles.ts";

export const PHOENIX_BOOKING_ID = "xe-dap-phoenix";
export const PHOENIX_MODEL_NAME = "Xe đạp trợ lực Phoenix";

type BookingArea = "city" | "tam-coc-trang-an";
type BookingVehicle = Vehicle & { modelId: string; modelName: string; modelNameEn?: string; area?: BookingArea };

function bookingPriority(modelId: string) {
  if (modelId === EVO_LITE_ID) return 0;
  return modelId === PHOENIX_BOOKING_ID ? 1 : 2;
}

function regionalRates(option: BookingVehicle): BookingVehicle[] {
  const nameEn = option.nameEn ?? option.name;
  return [
    {
      ...option,
      area: "city",
      name: `${option.name} (Trung tâm Thành Phố <5km)`,
      nameEn: `${nameEn} (City Centre <5 km)`,
    },
    {
      ...option,
      area: "tam-coc-trang-an",
      id: `${option.id}-tam-coc-trang-an`,
      name: `${option.name} (Khu vực Tam Cốc, Tràng An)`,
      nameEn: `${nameEn} (Tam Coc, Trang An Area)`,
      pricing: { day1: "200.000đ/ngày" },
      pricingEn: { day1: "200,000 VND/day" },
    },
  ];
}

export const bookingVehicles = vehicles.flatMap((vehicle): BookingVehicle[] => {
  const option = { ...vehicle, modelId: vehicle.id, modelName: vehicle.name, modelNameEn: vehicle.nameEn };
  if (vehicle.id === "xe-dap-phoenix-nu") return [];
  if (vehicle.id === "xe-dap-phoenix-nam") {
    return regionalRates({
      ...option,
      id: PHOENIX_BOOKING_ID,
      modelId: PHOENIX_BOOKING_ID,
      modelName: PHOENIX_MODEL_NAME,
      modelNameEn: "Phoenix E-Bike",
      name: PHOENIX_MODEL_NAME,
      nameEn: "Phoenix E-Bike",
      pricingEn: { day1: "120,000 VND/day" },
    });
  }
  return vehicle.id === EVO_LITE_ID ? regionalRates(option) : [option];
}).sort((a, b) => bookingPriority(a.modelId) - bookingPriority(b.modelId));

export function findBookingVehicle(id: unknown) {
  const optionId = id === "xe-dap-phoenix-nam" || id === "xe-dap-phoenix-nu" ? PHOENIX_BOOKING_ID : id;
  return bookingVehicles.find((option) => option.id === optionId);
}

export function bookingDayPrice(vehicle: BookingVehicle) {
  return Number(vehicle.pricing.day1.split("/")[0].replace(/\D/g, ""));
}
