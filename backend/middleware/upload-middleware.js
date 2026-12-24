import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import multer from "multer";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const UPLOADS_ROOT = path.resolve(__dirname, "..", "uploads");
const PRODUCTS_UPLOAD_DIR = path.join(UPLOADS_ROOT, "products");

export const MAX_PRODUCT_IMAGES = 6;

// Ensure the upload directory exists on startup
fs.mkdirSync(PRODUCTS_UPLOAD_DIR, { recursive: true });

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);

const MIME_TO_EXT = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
};

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB per image

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, PRODUCTS_UPLOAD_DIR);
  },
  filename: (req, file, cb) => {
    const ext =
      MIME_TO_EXT[file.mimetype] ||
      path.extname(file.originalname).toLowerCase() ||
      ".jpg";
    const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
    cb(null, uniqueName);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: MAX_FILE_SIZE, files: MAX_PRODUCT_IMAGES },
  fileFilter: (req, file, cb) => {
    if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
      return cb(new Error("Only JPG, PNG, WebP, or GIF images are allowed"));
    }
    cb(null, true);
  },
});

// Accepts multiple files under "images" (and keeps legacy single "image" field working)
const multiUpload = upload.fields([
  { name: "images", maxCount: MAX_PRODUCT_IMAGES },
  { name: "image", maxCount: 1 },
]);

export const uploadProductImages = (req, res, next) => {
  multiUpload(req, res, (err) => {
    if (!err) {
      const fromImages = req.files?.images || [];
      const fromLegacy = req.files?.image || [];
      req.uploadedFiles = [...fromImages, ...fromLegacy];
      return next();
    }

    if (err instanceof multer.MulterError) {
      if (err.code === "LIMIT_FILE_SIZE") {
        return res.status(400).json({
          success: false,
          message: "Each image must be smaller than 5 MB",
        });
      }
      if (err.code === "LIMIT_FILE_COUNT" || err.code === "LIMIT_UNEXPECTED_FILE") {
        return res.status(400).json({
          success: false,
          message: `You can upload up to ${MAX_PRODUCT_IMAGES} images per product`,
        });
      }
      return res.status(400).json({ success: false, message: err.message });
    }

    return res.status(400).json({ success: false, message: err.message });
  });
};

// Safely remove a previously uploaded image given its stored URL (e.g. /uploads/products/abc.jpg)
export const deleteUploadedFile = (imageUrl) => {
  if (!imageUrl || !imageUrl.startsWith("/uploads/")) return;

  const relativePath = imageUrl.replace(/^\/uploads\//, "");
  const fullPath = path.resolve(UPLOADS_ROOT, relativePath);

  // Guard against path traversal outside UPLOADS_ROOT
  if (!fullPath.startsWith(UPLOADS_ROOT + path.sep)) return;

  fs.unlink(fullPath, (err) => {
    if (err && err.code !== "ENOENT") {
      console.error("Failed to delete uploaded file:", err.message);
    }
  });
};

export const deleteUploadedFiles = (urls = []) => {
  for (const url of urls) {
    deleteUploadedFile(url);
  }
};
