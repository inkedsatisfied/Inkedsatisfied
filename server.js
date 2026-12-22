const express = require("express");
const path = require("path");
const { Pool } = require("pg");

const app = express();
const PORT = process.env.PORT || 10000;
const publicDir = path.join(__dirname, "public");
const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  console.error("DATABASE_URL is missing. Add it in the Render web service environment variables.");
  process.exit(1);
}

const pool = new Pool({
  connectionString: databaseUrl,
  // Render's internal database URL is on its private network; TLS is not required.
  // If using an external URL instead, configure SSL according to Render's instructions.
});

app.disable("x-powered-by");
app.use(express.json({ limit: "30kb" }));
app.use(express.urlencoded({ extended: false, limit: "30kb" }));
app.use(express.static(publicDir, { extensions: ["html"] }));

async function initializeDatabase() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS bookings (
      id TEXT PRIMARY KEY,
      name VARCHAR(180) NOT NULL,
      email VARCHAR(180) NOT NULL,
      phone VARCHAR(180) NOT NULL,
      placement VARCHAR(180),
      size VARCHAR(180),
      style VARCHAR(180),
      preferred_date VARCHAR(180),
      budget VARCHAR(180),
      idea TEXT NOT NULL,
      received_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
  console.log("PostgreSQL booking table is ready.");
}

app.get("/health", async (_req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ status: "ok", database: "connected" });
  } catch (error) {
    console.error("Health check database error:", error.message);
    res.status(503).json({ status: "error", database: "unavailable" });
  }
});

app.post("/api/bookings", async (req, res) => {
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

  const id = `IS-${Date.now()}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;

  try {
    await pool.query(
      `INSERT INTO bookings
        (id, name, email, phone, placement, size, style, preferred_date, budget, idea)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
      [id, booking.name, booking.email, booking.phone, booking.placement, booking.size,
       booking.style, booking.date, booking.budget, booking.idea]
    );

    return res.status(201).json({
      message: "Your appointment request has been received.",
      reference: id
    });
  } catch (error) {
    console.error("Could not save booking to PostgreSQL:", error.message);
    return res.status(500).json({ message: "We could not save your request. Please try again." });
  }
});

app.get("*", (_req, res) => res.sendFile(path.join(publicDir, "index.html")));

initializeDatabase()
  .then(() => {
    app.listen(PORT, "0.0.0.0", () => console.log(`INKED SATISFIED listening on ${PORT}`));
  })
  .catch((error) => {
    console.error("Could not initialize PostgreSQL:", error.message);
    process.exit(1);
  });

process.on("SIGTERM", async () => {
  await pool.end();
  process.exit(0);
});
