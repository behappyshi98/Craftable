// Run once with: npm run db:init
// 1. Creates the database tables from schema.sql
// 2. Creates the first admin account (admins cannot sign up from the website)

import fs from "fs";
import bcrypt from "bcrypt";
import { pool } from "./db.js";

const initDb = async () => {
  try {
    const schema = fs.readFileSync(new URL("./schema.sql", import.meta.url), "utf8");
    await pool.query(schema);
    console.log("Tables created");

    const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;

    const existing = await pool.query("SELECT user_id FROM users WHERE email = $1", [
      ADMIN_EMAIL,
    ]);

    if (existing.rows.length > 0) {
      console.log("Admin already exists:", ADMIN_EMAIL);
    } else {
      const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, 10);
      await pool.query(
        "INSERT INTO users (full_name, email, password_hash, role) VALUES ($1, $2, $3, 'admin')",
        [ADMIN_NAME, ADMIN_EMAIL, hashedPassword]
      );
      console.log("Admin created:", ADMIN_EMAIL);
    }
  } catch (error) {
    console.error("Database setup failed:", error.message);
  } finally {
    await pool.end();
  }
};

initDb();
