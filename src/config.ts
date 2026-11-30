import { BUSINESS } from "./data/business";

// VITE_SHOW_PRICE=true (default) shows prices; false replaces every price with "Contact".
export const SHOW_PRICE = String(import.meta.env.VITE_SHOW_PRICE ?? "true").trim().toLowerCase() !== "false";

export const contactLabel = (lang: string) => (lang === "EN" ? "Contact us" : "Liên hệ ngay");

const configuredPhones: string[] = (import.meta.env.VITE_PHONE_NUMBER || "")
  .split(/[|,;]/)
  .map((label: string) => label.trim())
  .filter((label: string) => /^\+?\d{7,15}$/.test(label.replace(/[\s().-]/g, "")));

export const phoneNumbers = configuredPhones.length ? [...new Set(configuredPhones)] : [BUSINESS.phone];
export const dial = (number: string) => `tel:${number.replace(/[^\d+]/g, "")}`;

export const PRIMARY_PHONE_LINK = dial(phoneNumbers[0]);
