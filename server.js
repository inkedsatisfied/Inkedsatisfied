const express = require("express");
const path = require("path");
const fs = require("fs");

const app = express();
const PORT = process.env.PORT || 10000;
const publicDir = path.join(__dirname, "public");
const dataDir = path.join(__dirname, "data");
const bookingsFile = path.join(dataDir, "bookings.json");

app.disable("x-powered-by");
app.use(express.json({ limit: "30kb" }));
app.use(express.urlencoded({ extended: false, limit: "30kb" }));
app.use(express.static(publicDir, { extensions: ["html"] }));

app.get("/health", (_req, res) => res.json({ status: "ok" }));

app.post("/api/bookings", (req, res) => {
  const fields = ["name", "email", "phone", "placement", "size", "style", "date", "budget", "idea"];
  const booking = {};
  for (const field of fields) {
    const value = typeof req.body[field] === "string" ? req.body[field].trim() : "";
    booking[field] = value.slice(0, field === "idea" ? 2000 : 180);
  }
  if (!booking.name || !booking.email || !booking.phone || !booking.idea || !req.body.consent) {
    return res.status(400).json({ message: "Please complete the required fields and consent box." });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(booking.email)) {
    return res.status(400).json({ message: "Please enter a valid email address." });
  }
  booking.id = `IS-${Date.now()}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
  booking.receivedAt = new Date().toISOString();
  try {
    fs.mkdirSync(dataDir, { recursive: true });
    const current = fs.existsSync(bookingsFile) ? JSON.parse(fs.readFileSync(bookingsFile, "utf8")) : [];
    current.push(booking);
    fs.writeFileSync(bookingsFile, JSON.stringify(current, null, 2));
    return res.status(201).json({ message: "Your appointment request has been received.", reference: booking.id });
  } catch (error) {
    console.error("Could not save booking:", error.message);
    return res.status(500).json({ message: "We could not save your request. Please try again." });
  }
});

app.get("*", (_req, res) => res.sendFile(path.join(publicDir, "index.html")));
app.listen(PORT, "0.0.0.0", () => console.log(`INKED SATISFIED listening on ${PORT}`));
