-- Users table: every account (admin, seller, buyer) lives here.
-- "users" is used instead of "user" because USER is a reserved word in PostgreSQL.
CREATE TABLE IF NOT EXISTS users (
  user_id       SERIAL PRIMARY KEY,
  full_name     VARCHAR(100) NOT NULL,
  email         VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role          VARCHAR(10)  NOT NULL DEFAULT 'buyer'
                CHECK (role IN ('admin', 'seller', 'buyer')),
  created_at    TIMESTAMP DEFAULT NOW()
);

-- Profile fields (added later; IF NOT EXISTS makes it safe to run again)
ALTER TABLE users ADD COLUMN IF NOT EXISTS phone   VARCHAR(20);
ALTER TABLE users ADD COLUMN IF NOT EXISTS address VARCHAR(255);
ALTER TABLE users ADD COLUMN IF NOT EXISTS city    VARCHAR(50);
