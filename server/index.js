import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import mongoose from "mongoose";
import requestRoutes from "./routes/requests.js";

const app = express();
const PORT = process.env.PORT || 5000;

// Remove a trailing "/" from each allowed website address
const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
  .split(",")
  .map((s) => s.trim().replace(/\/+$/, ""))
  .filter(Boolean);

// IMPROVEMENT: connect to MongoDB once and REUSE the connection.
// On Vercel a copy of the server may start fresh or may be reused, so every
// request first makes sure the database is connected (and does not reconnect if it is).
let connecting = null;
function connectDb() {
  if (mongoose.connection.readyState === 1) return Promise.resolve(); // already connected
  if (!process.env.MONGODB_URI) {
    return Promise.reject(
      new Error(
        'MONGODB_URI is missing (add it to "server/.env" or to Vercel).',
      ),
    );
  }
  if (!connecting) {
    connecting = mongoose
      .connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 8000 })
      .catch((err) => {
        connecting = null; // allow a new try on the next request
        throw err;
      });
  }
  return connecting;
}

app.disable("x-powered-by");
app.set("trust proxy", 1);
app.use(helmet());
app.use(cors({ origin: allowedOrigins }));
app.use(express.json({ limit: "10kb" }));

// Health check: does not need the database
app.get("/api/health", (req, res) => res.json({ ok: true }));

// Every other request waits until the database is connected
app.use(async (req, res, next) => {
  try {
    await connectDb();
    next();
  } catch (err) {
    next(err);
  }
});

app.use("/api/requests", requestRoutes);

app.use((req, res) => res.status(404).json({ message: "Not found" }));

// Error handler (it MUST have exactly these 4 inputs)
app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed")
    return res.status(400).json({ message: "Invalid data sent." });
  if (err.type === "entity.too.large")
    return res.status(413).json({ message: "Data is too big." });
  if (err.name === "ValidationError")
    return res.status(422).json({ message: "Form mein kuch ghalatiyan hain." });
  console.error(err);
  res.status(500).json({ message: "Server error. Please try again." });
});

// Vercel looks for this export and runs the app itself
export default app;

// On YOUR computer there is no Vercel, so we start the server ourselves.
// (Vercel sets the VERCEL variable, so this part is skipped there.)
if (!process.env.VERCEL) {
  connectDb()
    .then(() => {
      console.log("MongoDB connected");
      app.listen(PORT, () =>
        console.log(`Server running on http://localhost:${PORT}`),
      );
    })
    .catch((err) => {
      console.error("Could not start the server:", err.message);
      process.exit(1);
    });
}
