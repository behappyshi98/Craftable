import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import Alert from "../components/Alert";
import ProductForm from "../components/ProductForm";
import GuidedProductWizard, { GUIDED_DRAFT_KEY } from "../components/GuidedProductWizard";

const MODE_STORAGE_KEY = "craftable_seller_form_mode";

const SellerProductForm = () => {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { user } = useAuth();

  const [mode, setMode] = useState(() => {
    try {
      return localStorage.getItem(MODE_STORAGE_KEY) === "guided" ? "guided" : "standard";
    } catch {
      return "standard";
    }
  });

  const [initialValues, setInitialValues] = useState(null);
  const [loading, setLoading] = useState(isEdit);
  const [loadError, setLoadError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleModeChange = (nextMode) => {
    setMode(nextMode);
    setSubmitError("");
    try {
      localStorage.setItem(MODE_STORAGE_KEY, nextMode);
    } catch {
      // Ignore
    }
  };

  useEffect(() => {
    if (!isEdit) return undefined;

    let cancelled = false;
    setLoading(true);
    setLoadError("");

    api
      .get(`/products/${id}`)
      .then((res) => {
        if (cancelled) return;
        const product = res.data.product;
        if (product.seller_id !== user.user_id) {
          setLoadError("You can only edit your own products.");
          return;
        }
        setInitialValues(product);
      })
      .catch((err) => {
        if (!cancelled) {
          setLoadError(err.response?.data?.message || "Could not load product");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id, isEdit, user.user_id]);

  const handleSubmit = async (formData) => {
    setSubmitting(true);
    setSubmitError("");

    try {
      if (isEdit) {
        await api.put(`/products/${id}`, formData);
        navigate("/seller", { state: { notice: "Product updated successfully." } });
      } else {
        await api.post("/products", formData);
        localStorage.removeItem(GUIDED_DRAFT_KEY);
        navigate("/seller", { state: { notice: "Product listed successfully." } });
      }
    } catch (err) {
      setSubmitError(err.response?.data?.message || "Could not save product");
      setSubmitting(false);
    }
  };

  if (loading) {
    return <p className="p-8 text-center text-muted">Loading product...</p>;
  }

  if (loadError) {
    return (
      <div className="card space-y-4">
        <h1 className="text-2xl font-bold">Cannot edit product</h1>
        <Alert type="error" message={loadError} />
        <div>
          <Link to="/seller" className="btn btn-primary">
            Back to my products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="card">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-6">
          <div>
            <h1 className="text-3xl font-bold">
              {isEdit ? "Edit product" : "Add a new product"}
            </h1>
            <p className="mt-1 text-muted">
              {isEdit
                ? "Update your listing details, reorder photos, or adjust stock."
                : "Share your handmade craft with CraftAble buyers. Upload up to 6 photos."}
            </p>
          </div>

          {!isEdit && (
            <div
              role="group"
              aria-label="Choose listing form mode"
              className="inline-flex rounded-xl border border-line bg-cream p-1 self-start shrink-0"
            >
              <button
                type="button"
                aria-pressed={mode === "standard"}
                onClick={() => handleModeChange("standard")}
                className={`rounded-lg px-3 py-1.5 text-xs sm:text-sm font-semibold transition-colors ${
                  mode === "standard"
                    ? "bg-white text-teal shadow-xs"
                    : "text-muted hover:text-ink"
                }`}
              >
                Standard form
              </button>
              <button
                type="button"
                aria-pressed={mode === "guided"}
                onClick={() => handleModeChange("guided")}
                className={`rounded-lg px-3 py-1.5 text-xs sm:text-sm font-semibold transition-colors ${
                  mode === "guided"
                    ? "bg-clay text-white shadow-xs"
                    : "text-muted hover:text-ink"
                }`}
              >
                Guided mode
              </button>
            </div>
          )}
        </div>

        {!isEdit && mode === "guided" ? (
          <GuidedProductWizard
            onSubmit={handleSubmit}
            submitting={submitting}
            error={submitError}
            onClearError={() => setSubmitError("")}
            cancelTo="/seller"
          />
        ) : (
          <ProductForm
            initialValues={initialValues}
            onSubmit={handleSubmit}
            submitLabel={isEdit ? "Save changes" : "Publish product"}
            submitting={submitting}
            error={submitError}
            onClearError={() => setSubmitError("")}
            cancelTo="/seller"
          />
        )}
      </div>
    </div>
  );
};

export default SellerProductForm;
