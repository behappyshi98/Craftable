import { useEffect, useState } from "react";
import { Link } from "react-router";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import ProductCard from "../components/ProductCard";
import Alert from "../components/Alert";
import VoiceInputButton from "../components/VoiceInputButton";
import { PRODUCT_CATEGORIES } from "../utils/products";

const Products = () => {
  const { user } = useAuth();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState("newest");
  const [inStockOnly, setInStockOnly] = useState(false);

  // Debounce search typing so the API is not called on every single keystroke
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 250);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");

    const params = { sort };
    if (debouncedSearch.trim()) params.search = debouncedSearch.trim();
    if (category !== "All") params.category = category;
    if (inStockOnly) params.inStock = "true";

    api
      .get("/products", { params })
      .then((res) => {
        if (!cancelled) setProducts(res.data.products);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.response?.data?.message || "Could not load products");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [debouncedSearch, category, sort, inStockOnly]);

  const hasActiveFilters =
    search.trim() !== "" || category !== "All" || inStockOnly || sort !== "newest";

  const clearFilters = () => {
    setSearch("");
    setDebouncedSearch("");
    setCategory("All");
    setSort("newest");
    setInStockOnly(false);
  };

  return (
    <div className="space-y-8">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold">Handcrafted Marketplace</h1>
          <p className="mt-1 text-muted">
            Discover authentic handmade goods from Sri Lankan artisans.
          </p>
        </div>

        {user?.role === "seller" && (
          <Link to="/seller/products/new" className="btn btn-primary self-start sm:self-auto">
            + List a craft
          </Link>
        )}
      </div>

      {/* Search & Filter controls */}
      <section className="card space-y-5" aria-label="Search and filter products">
        <div className="grid gap-4 md:grid-cols-12">
          <div className="md:col-span-6">
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <label htmlFor="product-search" className="label !mb-0">
                Search crafts
              </label>
              <VoiceInputButton
                label="Search crafts by voice"
                onTranscript={(spoken) => setSearch(spoken)}
              />
            </div>
            <input
              id="product-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search pottery, batik, handloom..."
              className="input"
            />
          </div>

          <div className="md:col-span-3">
            <label htmlFor="product-sort" className="label">
              Sort by
            </label>
            <select
              id="product-sort"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="input"
            >
              <option value="newest">Newest first</option>
              <option value="price_asc">Price: Low to high</option>
              <option value="price_desc">Price: High to low</option>
            </select>
          </div>

          <div className="md:col-span-3 flex items-end">
            <label className="flex items-center gap-2.5 cursor-pointer py-2.5 text-sm font-semibold text-ink">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => setInStockOnly(e.target.checked)}
                className="h-4 w-4 accent-clay rounded"
              />
              In stock only
            </label>
          </div>
        </div>

        {/* Category chips */}
        <div>
          <p className="label mb-2">Category</p>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
            {["All", ...PRODUCT_CATEGORIES].map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setCategory(cat)}
                  className={`rounded-full px-3.5 py-1.5 text-sm font-semibold transition-colors ${
                    active
                      ? "bg-clay text-white"
                      : "bg-cream text-ink border border-line hover:border-clay/60"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Live status & Clear Filters */}
      <div className="flex items-center justify-between gap-4">
        <p aria-live="polite" className="text-sm font-medium text-muted">
          {loading
            ? "Loading crafts..."
            : `Showing ${products.length} ${products.length === 1 ? "craft" : "crafts"}`}
        </p>

        {hasActiveFilters && (
          <button type="button" onClick={clearFilters} className="link text-sm">
            Clear all filters
          </button>
        )}
      </div>

      <Alert type="error" message={error} onClose={() => setError("")} />

      {/* Results grid */}
      {!loading && !error && products.length === 0 ? (
        <section className="card text-center py-12">
          <h2 className="text-2xl font-bold">No crafts found</h2>
          <p className="mt-2 text-muted">
            {hasActiveFilters
              ? "Try adjusting your search or clearing the filters."
              : "Sellers have not listed any crafts yet. Check back soon!"}
          </p>
          {hasActiveFilters && (
            <button type="button" onClick={clearFilters} className="btn btn-outline mt-6">
              Clear filters
            </button>
          )}
        </section>
      ) : (
        <section
          aria-label="Product listings"
          className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          {products.map((product) => (
            <ProductCard key={product.product_id} product={product} />
          ))}
        </section>
      )}
    </div>
  );
};

export default Products;
