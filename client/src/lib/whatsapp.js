import { SITE } from "../config.js";

// Builds the ready-made WhatsApp message. The person sends it by hand.
export function buildWhatsAppUrl(data) {
  const lines = [
    "Hello Tadabbur Trust,",
    "I want to request free copies of Bayan-ul-Quran.",
    `*Name:* ${data.name}`, // *text* makes bold text in WhatsApp
    `*Phone:* ${data.phone}`,
    `*Address:* ${data.address}`,
    `*Quantity:* ${data.quantity}`,
    `*Additional Details:* ${data.additionalDetails || "None"}`,
    "I agree to take care of the Quran after receiving it.",
    "Thank you.",
  ];
  // encodeURIComponent turns spaces, new lines and symbols into link-safe text
  return `https://wa.me/${SITE.whatsappNumber}?text=${encodeURIComponent(lines.join("\n"))}`;
}
