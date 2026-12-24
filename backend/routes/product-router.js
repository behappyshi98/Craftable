import express from "express";
import { pool } from "../db/db.js";
import { optionalAuth, requireAuth, requireRole } from "../middleware/auth-middleware.js";
import {
  MAX_PRODUCT_IMAGES,
  deleteUploadedFiles,
  uploadProductImages,
} from "../middleware/upload-middleware.js";

const productRouter = express.Router();

export const PRODUCT_CATEGORIES = [
  "Pottery",
  "Handloom",
  "Jewellery",
  "Woodwork",
  "Masks & Art",
  "Cane & Bamboo",
  "Batik",
  "Other",
];

const SORT_OPTIONS = {
  newest: "p.created_at DESC",
  price_asc: "p.price ASC, p.created_at DESC",
  price_desc: "p.price DESC, p.created_at DESC",
};

const parseProductId = (rawId) => {
  const id = Number(rawId);
  return Number.isInteger(id) && id > 0 ? id : null;
};

const parseBoolean = (val, defaultValue = true) => {
  if (val === undefined || val === null || val === "") return defaultValue;
  if (typeof val === "boolean") return val;
  if (val === "true") return true;
  if (val === "false") return false;
  return defaultValue;
};

const parseJsonArray = (raw, fallback = null) => {
  if (raw === undefined || raw === null || raw === "") return fallback;
  if (Array.isArray(raw)) return raw;
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
};

const cleanAlt = (val) => {
  if (typeof val !== "string") return null;
  const trimmed = val.trim().slice(0, 255);
  return trimmed || null;
};

const validateProductBody = (body) => {
  const title = typeof body.title === "string" ? body.title.trim() : "";
  const description = typeof body.description === "string" ? body.description.trim() : "";
  const category = typeof body.category === "string" ? body.category.trim() : "";
  const imageAlt = typeof body.imageAlt === "string" ? body.imageAlt.trim() : "";

  if (!title) return { error: "Product title is required" };
  if (title.length > 150) return { error: "Product title must be 150 characters or fewer" };
  if (!description) return { error: "Product description is required" };
  if (!PRODUCT_CATEGORIES.includes(category)) {
    return { error: "Please select a valid category" };
  }
  if (imageAlt.length > 255) {
    return { error: "Image description must be 255 characters or fewer" };
  }

  const price = Number(body.price);
  if (body.price === undefined || body.price === "" || !Number.isFinite(price) || price < 0) {
    return { error: "Price must be a valid amount of 0 or more" };
  }
  if (price >= 100000000) {
    return { error: "Price exceeds maximum allowed value" };
  }

  const stock = Number(body.stock);
  if (body.stock === undefined || body.stock === "" || !Number.isInteger(stock) || stock < 0) {
    return { error: "Stock must be a whole number of 0 or more" };
  }

  const isActive = parseBoolean(body.isActive, true);

  return {
    data: {
      title,
      description,
      category,
      price: Number(price.toFixed(2)),
      stock,
      imageAlt: imageAlt || null,
      isActive,
    },
  };
};

// Attaches ordered `images` array to a list of product rows in one query
const attachImages = async (products, dbClient = pool) => {
  if (!products.length) return products;

  const ids = products.map((p) => p.product_id);
  const imgResult = await dbClient.query(
    `SELECT image_id, product_id, image_url, image_alt, sort_order
     FROM product_images
     WHERE product_id = ANY($1::int[])
     ORDER BY sort_order ASC, image_id ASC`,
    [ids]
  );

  const byProduct = new Map();
  for (const row of imgResult.rows) {
    if (!byProduct.has(row.product_id)) byProduct.set(row.product_id, []);
    byProduct.get(row.product_id).push({
      image_id: row.image_id,
      image_url: row.image_url,
      image_alt: row.image_alt,
      sort_order: row.sort_order,
    });
  }

  return products.map((p) => {
    const list = byProduct.get(p.product_id) || [];
    if (list.length === 0 && p.image_url) {
      list.push({
        image_id: null,
        image_url: p.image_url,
        image_alt: p.image_alt,
        sort_order: 0,
      });
    }
    return {
      ...p,
      image_url: list[0]?.image_url ?? p.image_url ?? null,
      image_alt: list[0]?.image_alt ?? p.image_alt ?? null,
      images: list,
    };
  });
};

// GET /api/products/categories -> list allowed handicraft categories
productRouter.get("/categories", (req, res) => {
  return res.json({ success: true, categories: PRODUCT_CATEGORIES });
});

// GET /api/products/mine -> logged-in seller's own products (including hidden)
productRouter.get("/mine", requireAuth, requireRole("seller"), async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT product_id, seller_id, title, description, category, price, stock,
              image_url, image_alt, is_active, created_at, updated_at
       FROM products
       WHERE seller_id = $1
       ORDER BY created_at DESC`,
      [req.user.userId]
    );

    const products = await attachImages(result.rows);
    return res.json({ success: true, products });
  } catch (error) {
    console.error("Get seller products error:", error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
});

// GET /api/products -> public browse of active products with search/filter/sort
productRouter.get("/", async (req, res) => {
  try {
    const { search, category, minPrice, maxPrice, inStock, sort } = req.query;

    const conditions = ["p.is_active = TRUE"];
    const values = [];

    if (search && typeof search === "string" && search.trim()) {
      values.push(`%${search.trim()}%`);
      conditions.push(`(p.title ILIKE $${values.length} OR p.description ILIKE $${values.length})`);
    }

    if (category && category !== "All" && PRODUCT_CATEGORIES.includes(category)) {
      values.push(category);
      conditions.push(`p.category = $${values.length}`);
    }

    if (minPrice !== undefined && minPrice !== "" && Number.isFinite(Number(minPrice))) {
      values.push(Number(minPrice));
      conditions.push(`p.price >= $${values.length}`);
    }

    if (maxPrice !== undefined && maxPrice !== "" && Number.isFinite(Number(maxPrice))) {
      values.push(Number(maxPrice));
      conditions.push(`p.price <= $${values.length}`);
    }

    if (inStock === "true") {
      conditions.push("p.stock > 0");
    }

    const orderBy = SORT_OPTIONS[sort] || SORT_OPTIONS.newest;

    const result = await pool.query(
      `SELECT p.product_id, p.seller_id, p.title, p.description, p.category,
              p.price, p.stock, p.image_url, p.image_alt, p.is_active,
              p.created_at, p.updated_at,
              u.full_name AS seller_name, u.city AS seller_city
       FROM products p
       JOIN users u ON p.seller_id = u.user_id
       WHERE ${conditions.join(" AND ")}
       ORDER BY ${orderBy}`,
      values
    );

    const products = await attachImages(result.rows);
    return res.json({ success: true, products });
  } catch (error) {
    console.error("Browse products error:", error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
});

// GET /api/products/:id -> single product detail with ordered images
productRouter.get("/:id", optionalAuth, async (req, res) => {
  try {
    const productId = parseProductId(req.params.id);
    if (!productId) {
      return res.status(400).json({ success: false, message: "Invalid product ID" });
    }

    const result = await pool.query(
      `SELECT p.product_id, p.seller_id, p.title, p.description, p.category,
              p.price, p.stock, p.image_url, p.image_alt, p.is_active,
              p.created_at, p.updated_at,
              u.full_name AS seller_name, u.city AS seller_city
       FROM products p
       JOIN users u ON p.seller_id = u.user_id
       WHERE p.product_id = $1`,
      [productId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

    const [product] = await attachImages(result.rows);
    const isOwner = req.user && req.user.userId === product.seller_id;
    const isAdmin = req.user && req.user.role === "admin";

    if (!product.is_active && !isOwner && !isAdmin) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

    return res.json({ success: true, product });
  } catch (error) {
    console.error("Get product error:", error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
});

// POST /api/products -> seller creates a new product with up to 6 images
productRouter.post(
  "/",
  requireAuth,
  requireRole("seller"),
  uploadProductImages,
  async (req, res) => {
    const uploadedFiles = req.uploadedFiles || [];
    const uploadedUrls = uploadedFiles.map((f) => `/uploads/products/${f.filename}`);

    const { data, error } = validateProductBody(req.body);
    if (error) {
      deleteUploadedFiles(uploadedUrls);
      return res.status(400).json({ success: false, message: error });
    }

    if (uploadedUrls.length > MAX_PRODUCT_IMAGES) {
      deleteUploadedFiles(uploadedUrls);
      return res.status(400).json({
        success: false,
        message: `You can upload up to ${MAX_PRODUCT_IMAGES} images per product`,
      });
    }

    const newImageAlts = parseJsonArray(req.body.newImageAlts, []) || [];
    const imageEntries = uploadedUrls.map((url, idx) => ({
      image_url: url,
      image_alt: cleanAlt(newImageAlts[idx]) ?? (idx === 0 ? data.imageAlt : null),
      sort_order: idx,
    }));

    const coverUrl = imageEntries[0]?.image_url ?? null;
    const coverAlt = imageEntries[0]?.image_alt ?? data.imageAlt;

    const client = await pool.connect();
    try {
      await client.query("BEGIN");

      const result = await client.query(
        `INSERT INTO products
           (seller_id, title, description, category, price, stock, image_url, image_alt, is_active)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
         RETURNING product_id, seller_id, title, description, category, price, stock,
                   image_url, image_alt, is_active, created_at, updated_at`,
        [
          req.user.userId,
          data.title,
          data.description,
          data.category,
          data.price,
          data.stock,
          coverUrl,
          coverAlt,
          data.isActive,
        ]
      );

      const created = result.rows[0];

      for (const img of imageEntries) {
        await client.query(
          `INSERT INTO product_images (product_id, image_url, image_alt, sort_order)
           VALUES ($1, $2, $3, $4)`,
          [created.product_id, img.image_url, img.image_alt, img.sort_order]
        );
      }

      const [productWithImages] = await attachImages([created], client);
      await client.query("COMMIT");

      return res.status(201).json({
        success: true,
        message: "Product created",
        product: productWithImages,
      });
    } catch (err) {
      await client.query("ROLLBACK");
      deleteUploadedFiles(uploadedUrls);
      console.error("Create product error:", err);
      return res.status(500).json({ success: false, message: "Server error" });
    } finally {
      client.release();
    }
  }
);

// PUT /api/products/:id -> seller updates product and manages multiple images
productRouter.put(
  "/:id",
  requireAuth,
  requireRole("seller"),
  uploadProductImages,
  async (req, res) => {
    const uploadedFiles = req.uploadedFiles || [];
    const uploadedUrls = uploadedFiles.map((f) => `/uploads/products/${f.filename}`);

    const productId = parseProductId(req.params.id);
    if (!productId) {
      deleteUploadedFiles(uploadedUrls);
      return res.status(400).json({ success: false, message: "Invalid product ID" });
    }

    const { data, error } = validateProductBody(req.body);
    if (error) {
      deleteUploadedFiles(uploadedUrls);
      return res.status(400).json({ success: false, message: error });
    }

    const client = await pool.connect();
    try {
      await client.query("BEGIN");

      const existingResult = await client.query(
        "SELECT product_id, seller_id, image_url, image_alt FROM products WHERE product_id = $1",
        [productId]
      );

      if (existingResult.rows.length === 0) {
        await client.query("ROLLBACK");
        deleteUploadedFiles(uploadedUrls);
        return res.status(404).json({ success: false, message: "Product not found" });
      }

      const existing = existingResult.rows[0];
      if (existing.seller_id !== req.user.userId) {
        await client.query("ROLLBACK");
        deleteUploadedFiles(uploadedUrls);
        return res.status(403).json({ success: false, message: "You can only edit your own products" });
      }

      const currentImagesResult = await client.query(
        `SELECT image_id, image_url, image_alt, sort_order
         FROM product_images
         WHERE product_id = $1
         ORDER BY sort_order ASC, image_id ASC`,
        [productId]
      );
      const currentImages = currentImagesResult.rows;
      const currentById = new Map(currentImages.map((img) => [img.image_id, img]));

      const newImageAlts = parseJsonArray(req.body.newImageAlts, []) || [];
      const existingPayload = parseJsonArray(req.body.existingImages, null);
      const imageOrderPayload = parseJsonArray(req.body.imageOrder, null);

      let finalList = [];
      const urlsToDelete = [];

      if (imageOrderPayload) {
        // Explicit unified ordering of kept existing images and newly uploaded files:
        // entries: { type: "existing", image_id, image_alt } | { type: "new", fileIndex, image_alt }
        const keptIds = new Set();
        const usedNewIndexes = new Set();

        for (const entry of imageOrderPayload) {
          if (entry?.type === "existing") {
            const id = Number(entry.image_id);
            const found = currentById.get(id);
            if (found && !keptIds.has(id)) {
              keptIds.add(id);
              finalList.push({
                image_url: found.image_url,
                image_alt: cleanAlt(entry.image_alt),
              });
            }
          } else if (entry?.type === "new") {
            const idx = Number(entry.fileIndex);
            if (
              Number.isInteger(idx) &&
              idx >= 0 &&
              idx < uploadedUrls.length &&
              !usedNewIndexes.has(idx)
            ) {
              usedNewIndexes.add(idx);
              finalList.push({
                image_url: uploadedUrls[idx],
                image_alt: cleanAlt(entry.image_alt),
              });
            }
          }
        }

        // Append any uploaded files not explicitly referenced in imageOrder
        uploadedUrls.forEach((url, idx) => {
          if (!usedNewIndexes.has(idx)) {
            finalList.push({
              image_url: url,
              image_alt: cleanAlt(newImageAlts[idx]),
            });
          }
        });

        for (const img of currentImages) {
          if (!keptIds.has(img.image_id)) {
            urlsToDelete.push(img.image_url);
          }
        }
      } else if (existingPayload !== null) {
        // Existing images list followed by newly uploaded files
        const keptIds = new Set();
        for (const entry of existingPayload) {
          const id = Number(entry.image_id);
          const found = currentById.get(id);
          if (found && !keptIds.has(id)) {
            keptIds.add(id);
            finalList.push({
              image_url: found.image_url,
              image_alt: cleanAlt(entry.image_alt),
            });
          }
        }
        uploadedUrls.forEach((url, idx) => {
          finalList.push({
            image_url: url,
            image_alt: cleanAlt(newImageAlts[idx]),
          });
        });
        for (const img of currentImages) {
          if (!keptIds.has(img.image_id)) {
            urlsToDelete.push(img.image_url);
          }
        }
      } else {
        // Backward-compatible mode (if removeImage or single upload used without metadata)
        const removeImage = parseBoolean(req.body.removeImage, false);
        if (removeImage) {
          for (const img of currentImages) urlsToDelete.push(img.image_url);
          if (existing.image_url && currentImages.length === 0) {
            urlsToDelete.push(existing.image_url);
          }
        } else {
          finalList = currentImages.map((img) => ({
            image_url: img.image_url,
            image_alt: img.image_alt,
          }));
        }
        uploadedUrls.forEach((url, idx) => {
          finalList.push({
            image_url: url,
            image_alt: cleanAlt(newImageAlts[idx]) ?? data.imageAlt,
          });
        });
      }

      if (finalList.length > MAX_PRODUCT_IMAGES) {
        await client.query("ROLLBACK");
        deleteUploadedFiles(uploadedUrls);
        return res.status(400).json({
          success: false,
          message: `A product can have at most ${MAX_PRODUCT_IMAGES} images`,
        });
      }

      const coverUrl = finalList[0]?.image_url ?? null;
      const coverAlt = finalList[0]?.image_alt ?? data.imageAlt;

      const updatedResult = await client.query(
        `UPDATE products
         SET title = $1,
             description = $2,
             category = $3,
             price = $4,
             stock = $5,
             image_url = $6,
             image_alt = $7,
             is_active = $8,
             updated_at = NOW()
         WHERE product_id = $9
         RETURNING product_id, seller_id, title, description, category, price, stock,
                   image_url, image_alt, is_active, created_at, updated_at`,
        [
          data.title,
          data.description,
          data.category,
          data.price,
          data.stock,
          coverUrl,
          coverAlt,
          data.isActive,
          productId,
        ]
      );

      // Replace product_images rows in order
      await client.query("DELETE FROM product_images WHERE product_id = $1", [productId]);
      for (let i = 0; i < finalList.length; i += 1) {
        await client.query(
          `INSERT INTO product_images (product_id, image_url, image_alt, sort_order)
           VALUES ($1, $2, $3, $4)`,
          [productId, finalList[i].image_url, finalList[i].image_alt, i]
        );
      }

      const [productWithImages] = await attachImages([updatedResult.rows[0]], client);
      await client.query("COMMIT");

      deleteUploadedFiles(urlsToDelete);

      return res.json({
        success: true,
        message: "Product updated",
        product: productWithImages,
      });
    } catch (err) {
      await client.query("ROLLBACK");
      deleteUploadedFiles(uploadedUrls);
      console.error("Update product error:", err);
      return res.status(500).json({ success: false, message: "Server error" });
    } finally {
      client.release();
    }
  }
);

// PATCH /api/products/:id/toggle -> seller toggles active/hidden visibility
productRouter.patch("/:id/toggle", requireAuth, requireRole("seller"), async (req, res) => {
  try {
    const productId = parseProductId(req.params.id);
    if (!productId) {
      return res.status(400).json({ success: false, message: "Invalid product ID" });
    }

    const existingResult = await pool.query(
      "SELECT product_id, seller_id FROM products WHERE product_id = $1",
      [productId]
    );

    if (existingResult.rows.length === 0) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

    if (existingResult.rows[0].seller_id !== req.user.userId) {
      return res.status(403).json({ success: false, message: "You can only update your own products" });
    }

    const result = await pool.query(
      `UPDATE products
       SET is_active = NOT is_active, updated_at = NOW()
       WHERE product_id = $1
       RETURNING product_id, seller_id, title, description, category, price, stock,
                 image_url, image_alt, is_active, created_at, updated_at`,
      [productId]
    );

    const [updated] = await attachImages(result.rows);
    return res.json({
      success: true,
      message: updated.is_active ? "Product is now visible to buyers" : "Product hidden from buyers",
      product: updated,
    });
  } catch (error) {
    console.error("Toggle product error:", error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
});

// DELETE /api/products/:id -> seller deletes their own product (admin can also moderate)
productRouter.delete("/:id", requireAuth, requireRole("seller", "admin"), async (req, res) => {
  try {
    const productId = parseProductId(req.params.id);
    if (!productId) {
      return res.status(400).json({ success: false, message: "Invalid product ID" });
    }

    const existingResult = await pool.query(
      "SELECT product_id, seller_id, image_url FROM products WHERE product_id = $1",
      [productId]
    );

    if (existingResult.rows.length === 0) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

    const existing = existingResult.rows[0];
    if (req.user.role === "seller" && existing.seller_id !== req.user.userId) {
      return res.status(403).json({ success: false, message: "You can only delete your own products" });
    }

    const imagesResult = await pool.query(
      "SELECT image_url FROM product_images WHERE product_id = $1",
      [productId]
    );

    const urlsToRemove = new Set(imagesResult.rows.map((r) => r.image_url));
    if (existing.image_url) urlsToRemove.add(existing.image_url);

    await pool.query("DELETE FROM products WHERE product_id = $1", [productId]);

    deleteUploadedFiles([...urlsToRemove]);

    return res.json({ success: true, message: "Product deleted" });
  } catch (error) {
    console.error("Delete product error:", error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
});

export default productRouter;
