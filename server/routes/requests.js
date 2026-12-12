import { Router } from "express";
import { createHash } from "node:crypto";
import QuranRequest from "../models/QuranRequest.js";
import RateHit from "../models/RateHit.js";
import { appendToSheet } from "../lib/sheet.js";

const router = Router();

const LIMIT = 5; // requests allowed...
const WINDOW_MS = 60 * 60 * 1000; // ...per hour, per visitor
const MAX_QUANTITY = 100000; // only a guard against typing mistakes

// A scrambled code of the visitor's IP address. We never store the real address.
const visitorKey = (req) =>
  createHash("sha256")
    .update("tt:" + req.ip)
    .digest("hex");

// Spam limit: stop a visitor who already had 5 requests saved in the last hour.
async function limiter(req, res, next) {
  try {
    const since = new Date(Date.now() - WINDOW_MS);
    const used = await RateHit.countDocuments({
      key: visitorKey(req),
      createdAt: { $gte: since },
    });
    if (used >= LIMIT) {
      return res.status(429).json({
        message:
          "Aap ne bohat zyada requests bhej di hain. Barah-e-meherbani thori der baad dobara koshish karein.",
      });
    }
    next();
  } catch (err) {
    next(err);
  }
}

// Only accept real text (an object or a number becomes "" and fails the checks)
const text = (v) => (typeof v === "string" ? v.trim() : "");

function validate(body) {
  const errors = {};
  const name = text(body.name);
  const phone =
    typeof body.phone === "string" ? body.phone.replace(/[\s-]/g, "") : "";
  const address = text(body.address);
  const additionalDetails = text(body.additionalDetails);
  const quantity = body.quantity;

  if (
    name.length < 2 ||
    name.length > 100 ||
    !/^[\p{L}\p{M}\s.'-]+$/u.test(name)
  ) {
    errors.name = "Barah-e-meherbani apna sahi naam likhein.";
  }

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

// POST /api/requests
router.post("/", limiter, async (req, res, next) => {
  try {
    const { errors, clean } = validate(req.body || {});
    if (Object.keys(errors).length > 0) {
      return res
        .status(422)
        .json({ message: "Form mein kuch ghalatiyan hain.", errors });
    }

    // Duplicate protection: the same request in the last 2 minutes is not saved twice.
    const twoMinutesAgo = new Date(Date.now() - 2 * 60 * 1000);
    const duplicate = await QuranRequest.findOne({
      phone: clean.phone,
      address: clean.address,
      quantity: clean.quantity,
      createdAt: { $gte: twoMinutesAgo },
    });
    if (duplicate) {
      return res.status(200).json({
        message: "Request already saved.",
        id: duplicate._id,
        duplicate: true,
      });
    }

    const saved = await QuranRequest.create(clean);

    // Count this saved request against the visitor's limit. If counting fails,
    // the request is still saved, so we only log the problem.
    try {
      await RateHit.create({ key: visitorKey(req) });
    } catch (err) {
      console.error("Could not record rate hit:", err.message);
    }
    await appendToSheet(clean);

    res.status(201).json({ message: "Request saved.", id: saved._id });
  } catch (err) {
    next(err);
  }
});

export default router;
