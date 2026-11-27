import express from "express";
import bcrypt from "bcrypt";
import { pool } from "../db/db.js";
import { requireAuth } from "../middleware/auth-middleware.js";

const profileRouter = express.Router();

// Every route here needs a logged-in user (any role)
profileRouter.use(requireAuth);

// GET /api/profile -> the logged-in user's profile
profileRouter.get("/", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT user_id, full_name, email, role, phone, address, city, created_at
       FROM users WHERE user_id = $1`,
      [req.user.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    return res.json({ success: true, profile: result.rows[0] });
  } catch (error) {
    console.error("Get profile error:", error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
});

// PUT /api/profile -> update name, phone, address, city
profileRouter.put("/", async (req, res) => {
  try {
    const { fullName, phone, address, city } = req.body;

    if (!fullName || !fullName.trim()) {
      return res.status(400).json({ success: false, message: "Full name is required" });
    }

    const result = await pool.query(
      `UPDATE users
       SET full_name = $1, phone = $2, address = $3, city = $4
       WHERE user_id = $5
       RETURNING user_id, full_name, email, role, phone, address, city, created_at`,
      [fullName.trim(), phone || null, address || null, city || null, req.user.userId]
    );

    return res.json({ success: true, message: "Profile updated", profile: result.rows[0] });
  } catch (error) {
    console.error("Update profile error:", error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
});

// PUT /api/profile/password -> change password (must know the current one)
profileRouter.put("/password", async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ success: false, message: "Both passwords are required" });
    }

    if (newPassword.length < 6) {
      return res
        .status(400)
        .json({ success: false, message: "New password must be at least 6 characters" });
    }

    const result = await pool.query("SELECT password_hash FROM users WHERE user_id = $1", [
      req.user.userId,
    ]);

    const isMatch = await bcrypt.compare(currentPassword, result.rows[0].password_hash);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: "Current password is wrong" });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await pool.query("UPDATE users SET password_hash = $1 WHERE user_id = $2", [
      hashedPassword,
      req.user.userId,
    ]);

    return res.json({ success: true, message: "Password changed" });
  } catch (error) {
    console.error("Change password error:", error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
});

export default profileRouter;
