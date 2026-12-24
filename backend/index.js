import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import authRouter from "./routes/auth-router.js";
import adminRouter from "./routes/admin-router.js";
import profileRouter from "./routes/profile-router.js";
import productRouter from "./routes/product-router.js";
import { UPLOADS_ROOT } from "./middleware/upload-middleware.js";

dotenv.config();

const app = express();
const port = process.env.PORT || 5000;

// Allow the React app to call this API
app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json());
app.use("/uploads", express.static(UPLOADS_ROOT));

app.get("/", (req, res) => {
  res.send("CraftAble API is running");
});

app.use("/api/auth", authRouter);
app.use("/api/admin", adminRouter);
app.use("/api/profile", profileRouter);
app.use("/api/products", productRouter);

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
