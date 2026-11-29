import "dotenv/config";
import mongoose from "mongoose";
import QuranRequest from "./models/QuranRequest.js";
import RateHit from "./models/RateHit.js";

const URL = "http://localhost:5000/api/requests";
const base = {
  name: "Test Person",
  phone: "+923001234567",
  address: "TEST House 1, Street 2, Islamabad",
  additionalDetails: "",
  agreementAccepted: true,
};

// 7 different requests: the first 5 must be saved, the last 2 must be blocked
for (let q = 1; q <= 7; q++) {
  const res = await fetch(URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...base, quantity: q }),
  });
  const data = await res.json().catch(() => ({}));
  console.log(res.status, "quantity", q, data.message || "");
}

// Clean up (only run this BEFORE the site is live, it clears all rate counters)
await mongoose.connect(process.env.MONGODB_URI);
console.log(
  "Deleted test requests:",
  (await QuranRequest.deleteMany({ address: /^TEST / })).deletedCount,
);
console.log(
  "Deleted rate records:",
  (await RateHit.deleteMany({})).deletedCount,
);
await mongoose.disconnect();
