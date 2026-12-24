import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import Alert from "../components/Alert";
import { formatPrice, getImageUrl, getStockBadge } from "../utils/products";

const countMissingAlt = (product) => {
  const imgs = product.images?.length
    ? product.images
    : product.image_url
      ? [{ image_url: product.image_url, image_alt: product.image_alt }]
      : [];
  return imgs.filter((img) => img.image_url && !img.image_alt?.trim()).length;
};

const SellerDashboard = () => {
  const { user } = useAuth();
  const location = useLocation();
  const headingRef = useRef(null);

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState(location.state?.notice || "");
  const [busyId, setBusyId] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  useEffect(() => {
    let cancelled = false;
    api
      .get("/products/mine")
      .then((res) => {
        if (!cancelled) setProducts(res.data.products);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.response?.data?.message || "Could not load your products");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const handleToggle = async (productId) => {
    setBusyId(productId);
    setError("");
    setNotice("");

    try {
      const res = await api.patch(`/products/${productId}/toggle`);
      const updated = res.data.product;
      setProducts((prev) =>
        prev.map((p) => (p.product_id === productId ? updated : p))
      );
      setNotice(res.data.message);
    } catch (err) {
      setError(err.response?.data?.message || "Could not update visibility");
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (productId) => {
    setBusyId(productId);
    setError("");
    setNotice("");

    try {
      await api.delete(`/products/${productId}`);
      setProducts((prev) => prev.filter((p) => p.product_id !== productId));
      setConfirmDeleteId(null);
      setNotice("Product deleted.");
      // Restore focus so keyboard users aren't dropped back to <body>
      headingRef.current?.focus();
    } catch (err) {
      setError(err.response?.data?.message || "Could not delete product");
    } finally {
      setBusyId(null);
    }
  };

  const activeCount = products.filter((p) => p.is_active).length;
  const outOfStockCount = products.filter((p) => Number(p.stock) === 0).length;

  const stats = [
    { label: "Total products", value: products.length },
    { label: "Active listings", value: activeCount },
    { label: "Out of stock", value: outOfStockCount },
  ];

  return (
    <div className="space-y-6">
      <section className="card bg-clay-soft border-clay/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Hello, {user.full_name}</h1>
          <p className="mt-1 text-muted">
            Manage your handmade listings, photo galleries, stock, and visibility.
          </p>
        </div>

        <Link to="/seller/products/new" className="btn btn-primary self-start sm:self-auto">
          + Add product
        </Link>
      </section>

      <Alert
        type="success"
        message={notice}
        onClose={() => {
          setNotice("");
          headingRef.current?.focus();
        }}
      />
      <Alert
        type="error"
        message={error}
        onClose={() => {
          setError("");
          headingRef.current?.focus();
        }}
      />

      <section className="grid gap-4 sm:grid-cols-3" aria-label="Shop summary">
        {stats.map((s) => (
          <div key={s.label} className="card !p-5">
            <p className="text-sm font-medium text-muted">{s.label}</p>
            <p className="mt-1 font-display text-4xl font-bold text-clay">{s.value}</p>
          </div>
        ))}
      </section>

      {/* Product management section */}
      <section className="card !p-0 overflow-hidden" aria-labelledby="my-products-heading">
        <div className="px-6 pt-6 pb-4 flex items-center justify-between gap-4 border-b border-line">
          <h2
            id="my-products-heading"
            ref={headingRef}
            tabIndex={-1}
            className="text-xl font-bold focus:outline-none"
          >
            My products
          </h2>
          <Link to="/products" className="link text-sm">
            View public marketplace
          </Link>
        </div>

        {loading ? (
          <p className="px-6 py-8 text-muted">Loading your products...</p>
        ) : products.length === 0 ? (
          <div className="px-6 py-10 text-center space-y-4">
            <p className="text-muted">You haven&apos;t listed any crafts yet.</p>
            <Link to="/seller/products/new" className="btn btn-primary">
              Add your first product
            </Link>
          </div>
        ) : (
          <>
            {/* Mobile stacked cards (< md) so actions are never clipped */}
            <ul className="divide-y divide-line md:hidden">
              {products.map((product) => {
                const thumb = getImageUrl(product.image_url);
                const photoCount = product.images?.length || (product.image_url ? 1 : 0);
                const missingAlt = countMissingAlt(product);
                const stockBadge = getStockBadge(product.stock);
                const isBusy = busyId === product.product_id;
                const isConfirming = confirmDeleteId === product.product_id;

                return (
                  <li key={product.product_id} className="p-4 space-y-3">
                    <div className="flex items-start gap-3">
                      {thumb ? (
                        <img
                          src={thumb}
                          alt={product.image_alt || product.title}
                          className="h-16 w-16 rounded-lg object-cover border border-line shrink-0"
                        />
                      ) : (
                        <div
                          aria-hidden="true"
                          className="flex h-16 w-16 items-center justify-center rounded-lg bg-clay-soft text-xs font-semibold text-clay-dark shrink-0"
                        >
                          No img
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <Link
                          to={`/products/${product.product_id}`}
                          className="font-semibold text-teal hover:text-clay block truncate"
                        >
                          {product.title}
                        </Link>
                        <p className="text-xs text-muted">
                          {product.category}
                          {photoCount > 1 ? ` · ${photoCount} photos` : ""}
                        </p>
                        <p className="mt-1 font-display font-bold text-clay">
                          {formatPrice(product.price)}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${stockBadge.className}`}
                      >
                        {product.stock} in stock
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          product.is_active
                            ? "bg-success-soft text-success"
                            : "bg-cream text-muted border border-line"
                        }`}
                      >
                        {product.is_active ? "Active" : "Hidden"}
                      </span>
                      {missingAlt > 0 && (
                        <Link
                          to={`/seller/products/${product.product_id}/edit`}
                          className="rounded-full bg-clay-soft px-2.5 py-0.5 text-xs font-semibold text-clay-dark hover:underline"
                        >
                          {missingAlt} {missingAlt === 1 ? "photo" : "photos"} missing alt text
                        </Link>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-2 pt-1">
                      {isConfirming ? (
                        <>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleDelete(product.product_id)}
                            className="rounded-lg bg-danger px-3 py-1.5 text-xs font-semibold text-white hover:bg-danger/90 disabled:opacity-60"
                          >
                            {isBusy ? "Deleting..." : "Confirm delete"}
                          </button>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => setConfirmDeleteId(null)}
                            className="rounded-lg border border-line bg-white px-3 py-1.5 text-xs font-semibold text-ink hover:bg-cream"
                          >
                            Cancel
                          </button>
                        </>
                      ) : (
                        <>
                          <Link
                            to={`/seller/products/${product.product_id}/edit`}
                            className="rounded-lg border border-line bg-white px-3 py-1.5 text-xs font-semibold text-ink hover:border-clay"
                          >
                            Edit
                          </Link>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleToggle(product.product_id)}
                            className="rounded-lg border border-line bg-white px-3 py-1.5 text-xs font-semibold text-teal hover:border-teal disabled:opacity-60"
                          >
                            {product.is_active ? "Hide" : "Publish"}
                          </button>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => setConfirmDeleteId(product.product_id)}
                            className="rounded-lg border border-danger/30 bg-danger-soft px-3 py-1.5 text-xs font-semibold text-danger hover:bg-danger/15 disabled:opacity-60"
                          >
                            Delete
                          </button>
                        </>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>

            {/* Desktop table (md+) */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-teal-soft text-sm text-teal">
                  <tr>
                    <th scope="col" className="px-5 py-3">Product</th>
                    <th scope="col" className="px-4 py-3">Price</th>
                    <th scope="col" className="px-4 py-3">Stock</th>
                    <th scope="col" className="px-4 py-3">Status</th>
                    <th scope="col" className="px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((product) => {
                    const thumb = getImageUrl(product.image_url);
                    const photoCount = product.images?.length || (product.image_url ? 1 : 0);
                    const stockBadge = getStockBadge(product.stock);
                    const isBusy = busyId === product.product_id;
                    const isConfirming = confirmDeleteId === product.product_id;

                    return (
                      <tr
                        key={product.product_id}
                        className="border-t border-line hover:bg-cream/60"
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3 min-w-[180px]">
                            <div className="relative shrink-0">
                              {thumb ? (
                                <img
                                  src={thumb}
                                  alt={product.image_alt || product.title}
                                  className="h-12 w-12 rounded-lg object-cover border border-line"
                                />
                              ) : (
                                <div
                                  aria-hidden="true"
                                  className="flex h-12 w-12 items-center justify-center rounded-lg bg-clay-soft text-xs font-semibold text-clay-dark"
                                >
                                  No img
                                </div>
                              )}
                              {photoCount > 1 && (
                                <span
                                  className="absolute -bottom-1 -right-1 rounded-full bg-teal px-1.5 py-0.5 text-[10px] font-bold text-white leading-none"
                                  title={`${photoCount} photos`}
                                >
                                  {photoCount}
                                </span>
                              )}
                            </div>
                            <div className="min-w-0">
                              <Link
                                to={`/products/${product.product_id}`}
                                className="font-semibold text-teal hover:text-clay block truncate max-w-[220px]"
                              >
                                {product.title}
                              </Link>
                              <p className="text-xs text-muted">{product.category}</p>
                              {countMissingAlt(product) > 0 && (
                                <Link
                                  to={`/seller/products/${product.product_id}/edit`}
                                  className="inline-block mt-1 text-xs font-semibold text-clay-dark underline underline-offset-2"
                                >
                                  Add alt text ({countMissingAlt(product)} photo{countMissingAlt(product) === 1 ? "" : "s"})
                                </Link>
                              )}
                            </div>
                          </div>
                        </td>

                        <td className="px-4 py-4 font-semibold whitespace-nowrap">
                          {formatPrice(product.price)}
                        </td>

                        <td className="px-4 py-4 whitespace-nowrap">
                          <span
                            className={`rounded-full px-2.5 py-1 text-xs font-semibold ${stockBadge.className}`}
                          >
                            {product.stock} in stock
                          </span>
                        </td>

                        <td className="px-4 py-4 whitespace-nowrap">
                          <span
                            className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                              product.is_active
                                ? "bg-success-soft text-success"
                                : "bg-cream text-muted border border-line"
                            }`}
                          >
                            {product.is_active ? "Active" : "Hidden"}
                          </span>
                        </td>

                        <td className="px-5 py-4 text-right whitespace-nowrap">
                          {isConfirming ? (
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleDelete(product.product_id)}
                                className="rounded-lg bg-danger px-3 py-1.5 text-xs font-semibold text-white hover:bg-danger/90 disabled:opacity-60"
                              >
                                {isBusy ? "Deleting..." : "Confirm delete"}
                              </button>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => setConfirmDeleteId(null)}
                                className="rounded-lg border border-line bg-white px-3 py-1.5 text-xs font-semibold text-ink hover:bg-cream"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <div className="inline-flex items-center gap-2">
                              <Link
                                to={`/seller/products/${product.product_id}/edit`}
                                className="rounded-lg border border-line bg-white px-3 py-1.5 text-xs font-semibold text-ink hover:border-clay"
                              >
                                Edit
                              </Link>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleToggle(product.product_id)}
                                className="rounded-lg border border-line bg-white px-3 py-1.5 text-xs font-semibold text-teal hover:border-teal disabled:opacity-60"
                              >
                                {product.is_active ? "Hide" : "Publish"}
                              </button>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => setConfirmDeleteId(product.product_id)}
                                className="rounded-lg border border-danger/30 bg-danger-soft px-3 py-1.5 text-xs font-semibold text-danger hover:bg-danger/15 disabled:opacity-60"
                              >
                                Delete
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>
    </div>
  );
};

export default SellerDashboard;
