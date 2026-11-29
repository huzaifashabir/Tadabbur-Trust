import { Router } from "express";
import rateLimit from "express-rate-limit";
import QuranRequest from "../models/QuranRequest.js";

const router = Router();

// Spam protection: 5 requests per hour for each visitor (IP address).
const limiter = rateLimit({
  windowMs: 60 * 60 * 1000, // one hour, in milliseconds
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  // IMPROVEMENT: requests that fail (wrong data, status 400 or more) do NOT use up
  // the 5. Many people in Pakistan share one mobile-network address, so we only
  // count real, successful requests. Otherwise one person's typos could block others.
  skipFailedRequests: true,
  message: {
    message:
      "Aap ne bohat zyada requests bhej di hain. Barah-e-meherbani thori der baad dobara koshish karein.",
  },
});

const MAX_QUANTITY = 100000; // only a guard against typing mistakes

// IMPROVEMENT: only accept real text. The original used String(value), so a
// sneaky {"address": {"a":1}} became "[object Object]" (15 letters) and passed the
// check. Now anything that is not a string becomes "" and fails.
const text = (v) => (typeof v === "string" ? v.trim() : "");

function validate(body) {
  const errors = {};
  const name = text(body.name);
  const phone =
    typeof body.phone === "string" ? body.phone.replace(/[\s-]/g, "") : "";
  const address = text(body.address);
  const additionalDetails = text(body.additionalDetails);
  const quantity = body.quantity;

  // \p{L} = any letter in any language (so Urdu names work), \p{M} = marks on letters
  if (
    name.length < 2 ||
    name.length > 100 ||
    !/^[\p{L}\p{M}\s.'-]+$/u.test(name)
  ) {
    errors.name = "Barah-e-meherbani apna sahi naam likhein.";
  }

  // "+" then 8 to 15 digits. Pakistan (+92) must be exactly 10 digits after it.
  const phoneOk =
    /^\+\d{8,15}$/.test(phone) &&
    (!phone.startsWith("+92") || /^\+92\d{10}$/.test(phone));
  if (!phoneOk) errors.phone = "Barah-e-meherbani sahi phone number likhein.";

  if (address.length < 10 || address.length > 500) {
    errors.address =
      "Barah-e-meherbani mukammal address likhein (10 se 500 huroof).";
  }

  if (additionalDetails.length > 500) {
    errors.additionalDetails =
      "Additional details 500 huroof se zyada nahi ho sakte.";
  }

  if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QUANTITY) {
    errors.quantity = "Quran ki tadaad kam az kam 1 honi chahiye.";
  }

  if (body.agreementAccepted !== true) {
    errors.agreementAccepted = "Request bhejne ke liye wada karna zaroori hai.";
  }

  return {
    errors,
    clean: {
      name,
      phone,
      address,
      additionalDetails,
      quantity,
      agreementAccepted: true,
    },
  };
}

// POST /api/requests  (the limiter runs first, then our function)
router.post("/", limiter, async (req, res, next) => {
  try {
    const { errors, clean } = validate(req.body || {});
    if (Object.keys(errors).length > 0) {
      return res
        .status(422)
        .json({ message: "Form mein kuch ghalatiyan hain.", errors });
    }

    // Duplicate protection: the same request in the last 2 minutes
    // (double tap, two tabs) is not saved twice. We just say "saved".
    const twoMinutesAgo = new Date(Date.now() - 2 * 60 * 1000);
    const duplicate = await QuranRequest.findOne({
      phone: clean.phone,
      address: clean.address,
      quantity: clean.quantity,
      createdAt: { $gte: twoMinutesAgo },
    });
    if (duplicate) {
      return res
        .status(200)
        .json({
          message: "Request already saved.",
          id: duplicate._id,
          duplicate: true,
        });
    }

    const saved = await QuranRequest.create(clean);
    res.status(201).json({ message: "Request saved.", id: saved._id });
  } catch (err) {
    next(err); // sends the problem to the error handler in index.js
  }
});

export default router;
