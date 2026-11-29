// Change these values here. Nothing else in the code needs to be touched.

export const SITE = {
  name: "Tadabbur Trust",
  // International format: no "+", no leading 0. (03400407708 becomes 923400407708)
  whatsappNumber: "923400407708",
  whatsappDisplay: "0340 0407708",
  instagram: "https://www.instagram.com/whoo.zaifaa",
  facebook: "https://www.facebook.com/huzaifashabirofficial",
};

// The donation counter is changed by hand. Change this number when more
// Qurans have really been donated.
export const DONATED_COUNT = 1;

// IMPROVEMENT: remove a "/" at the end. "https://x.com/" + "/api/requests"
// would give "//api/requests", which breaks on some hosts.
export const API_URL = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");

// Shown on Home and About so visitors know a real person runs this.
// Set it to "" to hide that line.
export const ORGANIZER_NAME = "Huzaifa Shabir";
