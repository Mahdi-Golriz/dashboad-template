import { Router } from "express";
import { pool } from "../db/pool.js";

export const healthRouter = Router();

healthRouter.get("/health", async (_req, res) => {
  try {
    const result = await pool.query("SELECT NOW()");
    res.json({
      success: true,
      data: {
        status: "ok",
        timestamp: result.rows[0].now,
      },
    });
  } catch {
    res.status(503).json({
      success: false,
      data: null,
      error: "Database connection failed",
    });
  }
});