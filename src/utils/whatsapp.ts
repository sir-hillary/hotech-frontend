import { contactConfig } from "../config/contact";

export const createWhatsAppLink = (message?: string): string => {
  const text = message || contactConfig.whatsapp.defaultMessage;

  return `https://wa.me/${contactConfig.whatsapp.number}?text=${encodeURIComponent(
    text
  )}`;
};