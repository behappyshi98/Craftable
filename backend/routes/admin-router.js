import express from "express";
import { pool } from "../db/db.js";
import { requireAuth, requireRole } from "../middleware/auth-middleware.js";

const adminRouter = express.Router();

// Every route in this file needs a logged-in admin
adminRouter.use(requireAuth, requireRole("admin"));

adminRouter.get("/users", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT user_id, full_name, email, role, created_at FROM users ORDER BY created_at DESC"
    );
    return res.json({ success: true, users: result.rows });
  } catch (error) {
    console.error("Get users error:", error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
});

export default adminRouter;
