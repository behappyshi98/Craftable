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

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const SERVER_ORIGIN = API_BASE.replace(/\/api\/?$/, "");

export const getImageUrl = (imageUrl) => {
  if (!imageUrl) return null;
  if (imageUrl.startsWith("http://") || imageUrl.startsWith("https://")) {
    return imageUrl;
  }
  return `${SERVER_ORIGIN}${imageUrl}`;
};

export const formatPrice = (price) => {
  const amount = Number(price);
  if (!Number.isFinite(amount)) return "Rs. 0.00";
  return `Rs. ${amount.toLocaleString("en-LK", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

export const getStockBadge = (stock) => {
  const qty = Number(stock);
  if (qty <= 0) {
    return { label: "Out of stock", className: "bg-danger-soft text-danger" };
  }
  if (qty <= 5) {
    return { label: `Only ${qty} left`, className: "bg-clay-soft text-clay-dark" };
  }
  return { label: "In stock", className: "bg-success-soft text-success" };
};
