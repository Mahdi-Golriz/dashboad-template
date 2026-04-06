import pg from "pg";
import { env } from "../config/env.js";

const { Pool } = pg;

export const pool = new Pool({
  connectionString: env.DATABASE_URL,
});

// Test the connection on startup
pool.query("SELECT NOW()").then(() => {
  console.log("✓ Database connected");
}).catch((err) => {
  console.error("✗ Database connection failed:", err.message);
});