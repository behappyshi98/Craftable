import express from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { pool } from "../db/db.js";
import { requireAuth } from "../middleware/auth-middleware.js";

const authRouter = express.Router();

const SALT_ROUNDS = 10;

// Creates a JWT that holds the user's id and role. Valid for 1 day.
const createToken = (user) => {
  return jwt.sign({ userId: user.user_id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: "1d",
  });
};

// POST /api/auth/signup  -> create a buyer or seller account
authRouter.post("/signup", async (req, res) => {
  try {
    const { fullName, email, password, role } = req.body;

    if (!fullName || !email || !password) {
      return res.status(400).json({ success: false, message: "All fields are required" });
    }

    if (password.length < 6) {
      return res
        .status(400)
        .json({ success: false, message: "Password must be at least 6 characters" });
    }

    // Only buyer and seller can sign up. Admins are created with "npm run db:init".
    if (role !== "buyer" && role !== "seller") {
      return res.status(400).json({ success: false, message: "Role must be buyer or seller" });
    }

    const cleanEmail = email.trim().toLowerCase();

    const existing = await pool.query("SELECT user_id FROM users WHERE email = $1", [cleanEmail]);
    if (existing.rows.length > 0) {
      return res.status(400).json({ success: false, message: "Email is already registered" });
    }

    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

    const result = await pool.query(
      `INSERT INTO users (full_name, email, password_hash, role)
       VALUES ($1, $2, $3, $4)
       RETURNING user_id, full_name, email, role`,
      [fullName.trim(), cleanEmail, hashedPassword, role]
    );

    const user = result.rows[0];
    const token = createToken(user);

    return res.status(201).json({ success: true, message: "Account created", token, user });
  } catch (error) {
    console.error("Signup error:", error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
});

// POST /api/auth/login
authRouter.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: "Email and password are required" });
    }

    const result = await pool.query("SELECT * FROM users WHERE email = $1", [
      email.trim().toLowerCase(),
    ]);
    const user = result.rows[0];

    // Same message for wrong email or wrong password, so attackers can't guess which emails exist
    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(401).json({ success: false, message: "Invalid email or password" });
    }

    const token = createToken(user);

    return res.json({
      success: true,
      message: "Logged in",
      token,
      user: { user_id: user.user_id, full_name: user.full_name, email: user.email, role: user.role },
    });
  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
});

// GET /api/auth/me -> returns the logged-in user (the frontend calls this on page load)
authRouter.get("/me", requireAuth, async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT user_id, full_name, email, role FROM users WHERE user_id = $1",
      [req.user.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    return res.json({ success: true, user: result.rows[0] });
  } catch (error) {
    console.error("Me error:", error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
});

export default authRouter;
