const configuredWhatsAppNumber = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "").replace(/\D/g, "");
export const WHATSAPP_NUMBER = /^[1-9]\d{7,14}$/.test(configuredWhatsAppNumber) ? configuredWhatsAppNumber : "2348063559368";
export const WHATSAPP_MESSAGE = "Hello, I want a website.";
export const WHATSAPP_LINK = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`;
