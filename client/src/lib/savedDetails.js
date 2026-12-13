// Remembers the visitor's details on THEIR device (localStorage).
// Every call is wrapped in try/catch, because some private modes block storage.
const KEY = "tt_saved_details";
const LIMITS = { name: 100, countryCode: 5, phoneNumber: 20, address: 500 };

export function loadDetails() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    // Never trust stored data: take only the fields we expect, only as text, only up to the limit
    const clean = {};
    for (const [field, max] of Object.entries(LIMITS)) {
      if (typeof data[field] === "string")
        clean[field] = data[field].slice(0, max);
    }
    return Object.keys(clean).length > 0 ? clean : null;
  } catch {
    return null; // blocked, empty, or broken data: just start with an empty form
  }
}

export function saveDetails(details) {
  try {
    localStorage.setItem(KEY, JSON.stringify(details));
  } catch {
    /* storage not available: ignore */
  }
}

export function clearDetails() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}
