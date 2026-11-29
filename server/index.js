import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import mongoose from "mongoose";
import requestRoutes from "./routes/requests.js";

const app = express();
const PORT = process.env.PORT || 5000;

// IMPROVEMENT: remove a trailing "/" from each address. "https://site.com/" would
// never match the browser's "https://site.com" (a very common deploy mistake).
const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
  .split(",")
  .map((s) => s.trim().replace(/\/+$/, ""))
  .filter(Boolean);

app.disable("x-powered-by");
app.set("trust proxy", 1); // online hosts sit behind a proxy; this gives the real visitor IP
app.use(helmet()); // IMPROVEMENT: safe security headers
app.use(cors({ origin: allowedOrigins })); // only OUR website may call this server
app.use(express.json({ limit: "10kb" })); // read JSON bodies, refuse big ones

app.get("/api/health", (req, res) => res.json({ ok: true }));
app.use("/api/requests", requestRoutes);

// Unknown address
app.use((req, res) => res.status(404).json({ message: "Not found" }));

// Error handler. It MUST have exactly these 4 inputs, or Express ignores it.
app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed")
    return res.status(400).json({ message: "Invalid data sent." });
  if (err.type === "entity.too.large")
    return res.status(413).json({ message: "Data is too big." });
  // IMPROVEMENT: a model rule failing is the visitor's mistake (422), not a server crash (500)
  if (err.name === "ValidationError")
    return res.status(422).json({ message: "Form mein kuch ghalatiyan hain." });
  console.error(err);
  res.status(500).json({ message: "Server error. Please try again." });
});

async function start() {
  if (!process.env.MONGODB_URI) {
    console.error('MONGODB_URI is missing. Add it to "server/.env".');
    process.exit(1);
  }
  await mongoose.connect(process.env.MONGODB_URI);
  console.log("MongoDB connected");
  app.listen(PORT, () =>
    console.log(`Server running on http://localhost:${PORT}`),
  );
}

start().catch((err) => {
  console.error("Could not start the server:", err.message);
  process.exit(1);
});
