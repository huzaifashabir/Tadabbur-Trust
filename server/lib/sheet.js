// Sends a copy of a saved request to the Google Sheet.
// IMPORTANT: this function NEVER throws an error, and it gives up after 5 seconds,
// so a Google problem can never stop a request from being saved.
export async function appendToSheet(request) {
  const url = process.env.SHEET_WEBHOOK_URL;
  const secret = process.env.SHEET_SECRET;
  if (!url || !secret) return; // not set up: the sheet feature is simply off

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        secret,
        name: request.name,
        phone: request.phone,
        address: request.address,
        additionalDetails: request.additionalDetails,
        quantity: request.quantity,
      }),
      signal: AbortSignal.timeout(5000), // stop waiting after 5 seconds
    });
    const result = await res.json().catch(() => ({}));
    if (!res.ok || !result.ok) {
      console.error(
        "Google Sheet did not accept the row:",
        res.status,
        result.error || "",
      );
    }
  } catch (err) {
    console.error("Could not send to Google Sheet:", err.message);
  }
}
