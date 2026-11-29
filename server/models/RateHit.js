import mongoose from "mongoose";

// One small record for each request that was saved. We count them per visitor
// to apply the "5 per hour" rule. IMPROVEMENT: this lives in MongoDB, because
// on Vercel the server's own memory is thrown away between requests.
const rateHitSchema = new mongoose.Schema({
  key: { type: String, required: true }, // a scrambled code of the visitor's IP
  createdAt: { type: Date, default: Date.now },
});

rateHitSchema.index({ key: 1, createdAt: -1 }); // fast counting
rateHitSchema.index({ createdAt: 1 }, { expireAfterSeconds: 3600 }); // TTL: MongoDB deletes each record after 1 hour

export default mongoose.model("RateHit", rateHitSchema);
