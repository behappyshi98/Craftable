import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import Alert from "../components/Alert";
import ProductImageGallery from "../components/ProductImageGallery";
import ReadAloudButton from "../components/ReadAloudButton";
import { formatPrice, getStockBadge } from "../utils/products";

const ProductDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showHiddenBanner, setShowHiddenBanner] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");
    setShowHiddenBanner(true);

    api
      .get(`/products/${id}`)
      .then((res) => {
        if (!cancelled) {
          setProduct(res.data.product);
          document.title = `${res.data.product.title} — CraftAble`;
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.response?.data?.message || "Could not load this product");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) {
    return <p className="p-8 text-center text-muted">Loading product...</p>;
  }

  if (error || !product) {
    return (
      <div className="card max-w-lg mx-auto text-center space-y-4">
        <h1 className="text-2xl font-bold">Product unavailable</h1>
        <Alert type="error" message={error || "Product not found"} />
        <div>
          <Link to="/products" className="btn btn-primary">
            Back to marketplace
          </Link>
        </div>
      </div>
    );
  }

  const stockBadge = getStockBadge(product.stock);
  const isOwner = user && user.user_id === product.seller_id;

  const speechSummary = [
    `${product.title}.`,
    `Category: ${product.category}.`,
    `Price: ${Number(product.price).toLocaleString("en-LK")} Sri Lankan Rupees.`,
    product.stock > 0
      ? `In stock, ${product.stock} available.`
      : "Currently out of stock.",
    product.description,
    `Crafted by ${product.seller_name}${product.seller_city ? ` from ${product.seller_city}` : ""}.`,
  ].join(" ");

  return (
    <div className="space-y-6">
      <nav aria-label="Breadcrumb">
        <Link to="/products" className="link text-sm">
          &larr; Back to marketplace
        </Link>
      </nav>

      {!product.is_active && showHiddenBanner && (
        <Alert
          type="info"
          message="This listing is currently hidden from buyers. Publish it from your seller dashboard when ready."
          onClose={() => setShowHiddenBanner(false)}
        />
      )}

      <div className="card grid gap-8 lg:grid-cols-2 lg:items-start">
        {/* Slide-scroll image gallery */}
        <ProductImageGallery
          images={product.images || []}
          fallbackUrl={product.image_url}
          fallbackAlt={product.image_alt}
          title={product.title}
        />

        {/* Details */}
        <div className="flex flex-col space-y-5">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-full bg-teal-soft px-3 py-1 font-semibold text-teal">
              {product.category}
            </span>
            <span className={`rounded-full px-3 py-1 font-semibold ${stockBadge.className}`}>
              {product.stock > 0 ? `${stockBadge.label} (${product.stock} available)` : stockBadge.label}
            </span>
          </div>

          <div>
            <h1 className="text-3xl font-bold">{product.title}</h1>
            <p className="mt-2 font-display text-3xl font-bold text-clay">
              {formatPrice(product.price)}
            </p>
          </div>

          <ReadAloudButton text={speechSummary} label="Listen to this craft" />

          <div>
            <h2 className="text-base font-bold mb-1.5">About this craft</h2>
            <p className="text-ink/90 whitespace-pre-line leading-relaxed">
              {product.description}
            </p>
          </div>

          {/* Maker box */}
          <div className="rounded-xl bg-cream border border-line p-4 space-y-1 text-sm">
            <p className="font-semibold text-teal">Crafted by {product.seller_name}</p>
            {product.seller_city && (
              <p className="text-muted">Location: {product.seller_city}</p>
            )}
            <p className="text-muted">
              Listed on {new Date(product.created_at).toLocaleDateString()}
            </p>
          </div>

          {isOwner && (
            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                to={`/seller/products/${product.product_id}/edit`}
                className="btn btn-primary"
              >
                Edit product
              </Link>
              <Link to="/seller" className="btn btn-outline">
                Back to seller dashboard
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;
