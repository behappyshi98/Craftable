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

-- Products table: handmade crafts listed by sellers
CREATE TABLE IF NOT EXISTS products (
  product_id  SERIAL PRIMARY KEY,
  seller_id   INTEGER        NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  title       VARCHAR(150)   NOT NULL,
  description TEXT           NOT NULL,
  category    VARCHAR(50)    NOT NULL
              CHECK (category IN (
                'Pottery',
                'Handloom',
                'Jewellery',
                'Woodwork',
                'Masks & Art',
                'Cane & Bamboo',
                'Batik',
                'Other'
              )),
  price       NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
  stock       INTEGER        NOT NULL DEFAULT 0 CHECK (stock >= 0),
  image_url   VARCHAR(255),
  image_alt   VARCHAR(255),
  is_active   BOOLEAN        NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMP      DEFAULT NOW(),
  updated_at  TIMESTAMP      DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_products_seller_id ON products(seller_id);
CREATE INDEX IF NOT EXISTS idx_products_category  ON products(category);

-- Multiple images per product (ordered by sort_order; index 0 is the cover image)
CREATE TABLE IF NOT EXISTS product_images (
  image_id   SERIAL PRIMARY KEY,
  product_id INTEGER      NOT NULL REFERENCES products(product_id) ON DELETE CASCADE,
  image_url  VARCHAR(255) NOT NULL,
  image_alt  VARCHAR(255),
  sort_order INTEGER      NOT NULL DEFAULT 0,
  created_at TIMESTAMP    DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_product_images_product_id ON product_images(product_id);

-- Backfill any existing single-image products into product_images safely
INSERT INTO product_images (product_id, image_url, image_alt, sort_order)
SELECT p.product_id, p.image_url, p.image_alt, 0
FROM products p
WHERE p.image_url IS NOT NULL
  AND NOT EXISTS (
    SELECT 1 FROM product_images pi WHERE pi.product_id = p.product_id
  );
