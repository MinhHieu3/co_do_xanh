import { EVO_LITE_ID, vehicles, type Vehicle } from "./vehicles.ts";

export const EVO_LITE_TAM_COC_ID = "vinfast-evo-lite-tam-coc-trang-an";

type BookingVehicle = Vehicle & { modelId: string; modelName: string };

function bookingPriority(modelId: string) {
  if (modelId === EVO_LITE_ID) return 0;
  return modelId.startsWith("xe-dap-phoenix-") ? 1 : 2;
}

export const bookingVehicles = vehicles.flatMap((vehicle): BookingVehicle[] => {
  const option = { ...vehicle, modelId: vehicle.id, modelName: vehicle.name };
  if (vehicle.id !== EVO_LITE_ID) return [option];

  return [
    {
      ...option,
      name: `${vehicle.name} (Trung tâm Thành Phố <5km)`,
      nameEn: `${vehicle.name} (City Centre <5 km)`,
    },
    {
      ...option,
      id: EVO_LITE_TAM_COC_ID,
      name: `${vehicle.name} (Khu vực Tam Cốc, Tràng An)`,
      nameEn: `${vehicle.name} (Tam Coc, Trang An Area)`,
      pricing: { day1: "200.000đ/ngày" },
      pricingEn: { day1: "200,000 VND/day" },
    },
  ];
}).sort((a, b) => bookingPriority(a.modelId) - bookingPriority(b.modelId));

export function bookingDayPrice(vehicle: BookingVehicle) {
  return Number(vehicle.pricing.day1.split("/")[0].replace(/\D/g, ""));
}
