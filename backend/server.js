import express from "express";
import helmet from "helmet";
import morgan from "morgan";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";

import productRoutes from "./routes/productRoutes.js";
import { sql } from "./config/db.js";
import { aj } from "./lib/arcjet.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;
const __dirname = path.resolve();

// ✅ Trust reverse proxies (needed for Arcjet & deployment)
app.set("trust proxy", true);

// ✅ Middlewares
app.use(express.json());
app.use(cors());
app.use(
  helmet({
    contentSecurityPolicy: false,
  })
);
app.use(morgan("dev"));

// ✅ Arcjet middleware (NO BOT DETECTION)
app.use(async (req, res, next) => {
  try {
    const decision = await aj.protect(req, { requested: 1 });

    if (decision.isDenied()) {
      if (decision.reason.isRateLimit()) {
        return res.status(429).json({ error: "Too Many Requests" });
      }
      return res.status(403).json({ error: "Forbidden" });
    }

    // ✅ No bot detection logic at all
    next();
  } catch (error) {
    console.log("Arcjet error:", error);
    next();
  }
});

// ✅ Product Routes
app.use("/api/products", productRoutes);

// ✅ Serve React frontend in production
if (process.env.NODE_ENV === "production") {
  app.use(express.static(path.join(__dirname, "/frontend/dist")));

  app.get("*", (req, res) => {
    res.sendFile(path.resolve(__dirname, "frontend", "dist", "index.html"));
  });
}

// ✅ Initialize PostgreSQL table
async function initDB() {
  try {
    await sql`
      CREATE TABLE IF NOT EXISTS products (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        image VARCHAR(255) NOT NULL,
        price DECIMAL(10, 2) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;
    console.log("✅ Database initialized successfully");
  } catch (error) {
    console.log("❌ Error initDB:", error);
  }
}

// ✅ Start server only after DB is ready
initDB().then(() => {
  app.listen(PORT, () => {
    console.log("✅ Server is running on port " + PORT);
  });
});
