import mongoose from "mongoose";

const quranRequestSchema = new mongoose.Schema(
  {
    // trim: true removes spaces at the start and end
    name: { type: String, required: true, trim: true, maxlength: 100 },

    // IMPROVEMENT: the original had no maximum for phone. Without one, someone
    // could save a huge text here. +92 plus 10 digits is 13 characters; 16 is a safe top.
    phone: { type: String, required: true, trim: true, maxlength: 16 },

    address: { type: String, required: true, trim: true, maxlength: 500 },

    additionalDetails: {
      type: String,
      trim: true,
      default: "",
      maxlength: 500,
    },

    // IMPROVEMENT: the original only had min: 1, so 2.5 was allowed.
    // Now it must be a whole number from 1 to 100000.
    quantity: {
      type: Number,
      required: true,
      min: 1,
      max: 100000,
      validate: {
        validator: Number.isInteger,
        message: "Quantity must be a whole number.",
      },
    },

    // IMPROVEMENT: "required: true" on a true/false field still accepts false!
    // This extra rule makes sure only true is allowed (the promise must be accepted).
    agreementAccepted: {
      type: Boolean,
      required: true,
      validate: {
        validator: (v) => v === true,
        message: "Agreement must be accepted.",
      },
    },
  },
  // Mongoose fills "createdAt" for us when the request is saved
  { timestamps: { createdAt: true, updatedAt: false } },
);

// IMPROVEMENT: an index makes the "same request in the last 2 minutes?" search
// (Step 6) fast, even when there are thousands of requests.
quranRequestSchema.index({ phone: 1, createdAt: -1 });

export default mongoose.model("QuranRequest", quranRequestSchema);
