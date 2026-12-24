import { Link } from "react-router";
import { formatPrice, getImageUrl, getStockBadge } from "../utils/products";

const ProductCard = ({ product }) => {
  const imageSrc = getImageUrl(product.image_url);
  const photoCount = product.images?.length || (product.image_url ? 1 : 0);
  const stockBadge = getStockBadge(product.stock);

  return (
    <article className="card !p-0 overflow-hidden flex flex-col transition-all hover:border-clay/50 hover:shadow-md">
      <Link
        to={`/products/${product.product_id}`}
        className="relative block aspect-[4/3] w-full bg-clay-soft overflow-hidden group"
      >
        {imageSrc ? (
          <img
            src={imageSrc}
            alt={product.image_alt || product.title}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            loading="lazy"
          />
        ) : (
          <div
            className="flex h-full w-full flex-col items-center justify-center gap-2 text-clay-dark/70"
            aria-hidden="true"
          >
            <svg
              className="h-12 w-12"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={1.5}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M3.75 19.5h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5z"
              />
            </svg>
            <span className="text-xs font-medium">No photo yet</span>
          </div>
        )}

        {photoCount > 1 && (
          <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-ink/75 px-2.5 py-0.5 text-xs font-semibold text-white backdrop-blur-xs">
            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M3.75 19.5h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5z" />
            </svg>
            {photoCount} photos
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="rounded-full bg-teal-soft px-2.5 py-0.5 font-semibold text-teal">
            {product.category}
          </span>
          <span className={`rounded-full px-2.5 py-0.5 font-semibold ${stockBadge.className}`}>
            {stockBadge.label}
          </span>
        </div>

        <h2 className="mt-3 text-lg font-bold leading-snug">
          <Link
            to={`/products/${product.product_id}`}
            className="text-teal hover:text-clay focus-visible:rounded"
          >
            {product.title}
          </Link>
        </h2>

        <p className="mt-1 line-clamp-2 text-sm text-muted flex-1">
          {product.description}
        </p>

        <div className="mt-4 pt-3 border-t border-line flex items-end justify-between gap-2">
          <div>
            <p className="font-display text-xl font-bold text-clay">
              {formatPrice(product.price)}
            </p>
            {product.seller_name && (
              <p className="text-xs text-muted">
                By {product.seller_name}
                {product.seller_city ? ` · ${product.seller_city}` : ""}
              </p>
            )}
          </div>

          <Link
            to={`/products/${product.product_id}`}
            className="text-sm font-semibold text-teal underline underline-offset-2 hover:text-clay"
          >
            View
          </Link>
        </div>
      </div>
    </article>
  );
};

export default ProductCard;
