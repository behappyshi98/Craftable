import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import Alert from "./Alert";
import VoiceInputButton from "./VoiceInputButton";
import { PRODUCT_CATEGORIES, getImageUrl } from "../utils/products";

const MAX_IMAGES = 6;
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

const buildInitialImages = (initialValues) => {
  if (!initialValues) return [];

  if (Array.isArray(initialValues.images) && initialValues.images.length > 0) {
    return initialValues.images
      .filter((img) => img.image_url)
      .map((img, idx) => ({
        key: img.image_id ? `existing-${img.image_id}` : `legacy-${idx}`,
        type: img.image_id ? "existing" : "legacy",
        image_id: img.image_id,
        previewUrl: getImageUrl(img.image_url),
        alt: img.image_alt || "",
      }));
  }

  if (initialValues.image_url) {
    return [
      {
        key: "legacy-0",
        type: "legacy",
        image_id: null,
        previewUrl: getImageUrl(initialValues.image_url),
        alt: initialValues.image_alt || "",
      },
    ];
  }

  return [];
};

const ProductForm = ({
  initialValues = null,
  onSubmit,
  submitLabel = "Save product",
  submitting = false,
  error = "",
  onClearError,
  cancelTo = "/seller",
}) => {
  const [form, setForm] = useState({
    title: initialValues?.title || "",
    category: initialValues?.category || PRODUCT_CATEGORIES[0],
    price: initialValues?.price !== undefined ? String(initialValues.price) : "",
    stock: initialValues?.stock !== undefined ? String(initialValues.stock) : "1",
    description: initialValues?.description || "",
    isActive: initialValues?.is_active ?? true,
  });

  const [images, setImages] = useState(() => buildInitialImages(initialValues));
  const [fieldErrors, setFieldErrors] = useState({});
  const [fileError, setFileError] = useState("");
  const [isDragging, setIsDragging] = useState(false);

  const fileInputRef = useRef(null);
  const nextUidRef = useRef(1);
  const objectUrlsRef = useRef(new Set());

  // Clean up any blob preview URLs on unmount
  useEffect(() => {
    const urls = objectUrlsRef.current;
    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
      urls.clear();
    };
  }, []);

  const clearFieldError = (name) => {
    setFieldErrors((prev) => {
      if (!prev[name]) return prev;
      const next = { ...prev };
      delete next[name];
      return next;
    });
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
    clearFieldError(name);
  };

  const appendSpokenText = (fieldName, spoken) => {
    setForm((prev) => {
      const current = prev[fieldName]?.trim();
      return {
        ...prev,
        [fieldName]: current ? `${current} ${spoken}` : spoken,
      };
    });
    clearFieldError(fieldName);
  };

  const addFiles = (fileList) => {
    setFileError("");
    const incoming = Array.from(fileList || []);
    if (!incoming.length) return;

    const remainingSlots = MAX_IMAGES - images.length;
    if (remainingSlots <= 0) {
      setFileError(`You can upload up to ${MAX_IMAGES} photos per product.`);
      return;
    }

    const errors = [];
    const accepted = [];

    for (const file of incoming) {
      if (!ALLOWED_TYPES.includes(file.type)) {
        errors.push(`"${file.name}" is not a JPG, PNG, WebP, or GIF image.`);
        continue;
      }
      if (file.size > MAX_IMAGE_BYTES) {
        errors.push(`"${file.name}" is larger than 5 MB.`);
        continue;
      }
      if (accepted.length >= remainingSlots) {
        errors.push(`Only the first ${remainingSlots} photo(s) were added (max ${MAX_IMAGES}).`);
        break;
      }

      const previewUrl = URL.createObjectURL(file);
      objectUrlsRef.current.add(previewUrl);
      accepted.push({
        key: `new-${nextUidRef.current++}`,
        type: "new",
        file,
        previewUrl,
        alt: "",
      });
    }

    if (accepted.length > 0) {
      setImages((prev) => [...prev, ...accepted]);
    }
    if (errors.length > 0) {
      setFileError(errors[0]);
    }
  };

  const handleFileChange = (e) => {
    addFiles(e.target.files);
    e.target.value = "";
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    addFiles(e.dataTransfer.files);
  };

  const handleRemoveImage = (index) => {
    setFileError("");
    setImages((prev) => {
      const target = prev[index];
      if (target?.type === "new" && target.previewUrl) {
        URL.revokeObjectURL(target.previewUrl);
        objectUrlsRef.current.delete(target.previewUrl);
      }
      return prev.filter((_, i) => i !== index);
    });
  };

  const handleMoveImage = (index, delta) => {
    const targetIndex = index + delta;
    setImages((prev) => {
      if (targetIndex < 0 || targetIndex >= prev.length) return prev;
      const copy = [...prev];
      const [moved] = copy.splice(index, 1);
      copy.splice(targetIndex, 0, moved);
      return copy;
    });
  };

  const handleAltChange = (index, value) => {
    setImages((prev) =>
      prev.map((img, i) => (i === index ? { ...img, alt: value } : img))
    );
  };

  const validate = () => {
    const errors = {};
    if (!form.title.trim()) {
      errors.title = "Please enter a product title.";
    } else if (form.title.trim().length > 150) {
      errors.title = "Title must be 150 characters or fewer.";
    }

    const priceNum = Number(form.price);
    if (form.price === "" || !Number.isFinite(priceNum) || priceNum < 0) {
      errors.price = "Enter a valid price of 0 or more.";
    }

    const stockNum = Number(form.stock);
    if (form.stock === "" || !Number.isInteger(stockNum) || stockNum < 0) {
      errors.stock = "Enter a whole number of 0 or more.";
    }

    if (!form.description.trim()) {
      errors.description = "Please describe your craft so buyers know what to expect.";
    }

    setFieldErrors(errors);

    const firstInvalidKey = Object.keys(errors)[0];
    if (firstInvalidKey) {
      document.getElementById(firstInvalidKey)?.focus();
      return false;
    }
    return true;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setFileError("");
    if (!validate()) return;

    const data = new FormData();
    data.append("title", form.title.trim());
    data.append("category", form.category);
    data.append("price", form.price);
    data.append("stock", form.stock);
    data.append("description", form.description.trim());
    data.append("isActive", String(form.isActive));
    data.append("imageAlt", images[0]?.alt?.trim() || "");

    const imageOrder = [];
    const newImageAlts = [];
    let fileIndex = 0;

    for (const item of images) {
      if (item.type === "existing" && item.image_id) {
        imageOrder.push({
          type: "existing",
          image_id: item.image_id,
          image_alt: item.alt.trim(),
        });
      } else if (item.type === "new" && item.file) {
        data.append("images", item.file);
        newImageAlts.push(item.alt.trim());
        imageOrder.push({
          type: "new",
          fileIndex,
          image_alt: item.alt.trim(),
        });
        fileIndex += 1;
      }
    }

    data.append("imageOrder", JSON.stringify(imageOrder));
    data.append("newImageAlts", JSON.stringify(newImageAlts));

    onSubmit(data);
  };

  const remainingSlots = MAX_IMAGES - images.length;

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      <Alert
        type="error"
        message={fileError || error}
        onClose={() => {
          setFileError("");
          if (onClearError) onClearError();
        }}
      />

      <div>
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <label htmlFor="title" className="label !mb-0">
            Product title
          </label>
          <VoiceInputButton
            label="Dictate product title"
            onTranscript={(spoken) => appendSpokenText("title", spoken)}
          />
        </div>
        <input
          id="title"
          name="title"
          value={form.title}
          onChange={handleChange}
          maxLength={150}
          required
          aria-invalid={Boolean(fieldErrors.title)}
          aria-describedby={fieldErrors.title ? "title-error" : undefined}
          placeholder="e.g. Handwoven Dumbara Cotton Table Runner"
          className="input"
        />
        {fieldErrors.title && (
          <p id="title-error" role="alert" className="field-error">
            {fieldErrors.title}
          </p>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="category" className="label">
            Category
          </label>
          <select
            id="category"
            name="category"
            value={form.category}
            onChange={handleChange}
            required
            className="input"
          >
            {PRODUCT_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="price" className="label">
            Price (LKR)
          </label>
          <input
            id="price"
            name="price"
            type="number"
            min="0"
            step="0.01"
            value={form.price}
            onChange={handleChange}
            required
            aria-invalid={Boolean(fieldErrors.price)}
            aria-describedby={fieldErrors.price ? "price-error" : undefined}
            placeholder="2500.00"
            className="input"
          />
          {fieldErrors.price && (
            <p id="price-error" role="alert" className="field-error">
              {fieldErrors.price}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="stock" className="label">
            Stock quantity
          </label>
          <input
            id="stock"
            name="stock"
            type="number"
            min="0"
            step="1"
            value={form.stock}
            onChange={handleChange}
            required
            aria-invalid={Boolean(fieldErrors.stock)}
            aria-describedby={fieldErrors.stock ? "stock-error" : undefined}
            className="input"
          />
          {fieldErrors.stock && (
            <p id="stock-error" role="alert" className="field-error">
              {fieldErrors.stock}
            </p>
          )}
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <label htmlFor="description" className="label !mb-0">
            Description
          </label>
          <VoiceInputButton
            label="Dictate product description"
            onTranscript={(spoken) => appendSpokenText("description", spoken)}
          />
        </div>
        <textarea
          id="description"
          name="description"
          rows={5}
          value={form.description}
          onChange={handleChange}
          required
          aria-invalid={Boolean(fieldErrors.description)}
          aria-describedby={fieldErrors.description ? "description-error" : undefined}
          placeholder="Describe materials used, dimensions, care instructions, and the story behind this piece..."
          className="input"
        />
        {fieldErrors.description && (
          <p id="description-error" role="alert" className="field-error">
            {fieldErrors.description}
          </p>
        )}
      </div>

      {/* Multi-image uploader */}
      <fieldset className="rounded-2xl border border-line bg-cream/60 p-4 sm:p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <legend className="text-sm font-semibold text-ink">
            Product photos ({images.length}/{MAX_IMAGES})
          </legend>
          <span className="text-xs text-muted">First photo is the cover image</span>
        </div>

        {/* Dropzone with visible keyboard focus ring when #images is focused */}
        {remainingSlots > 0 && (
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={`rounded-xl border-2 border-dashed p-5 text-center transition-colors has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-clay has-[:focus-visible]:outline-offset-2 ${
              isDragging
                ? "border-clay bg-clay-soft/70"
                : "border-line bg-white hover:border-clay/60"
            }`}
          >
            <svg
              className="mx-auto h-9 w-9 text-clay/80"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={1.6}
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5"
              />
            </svg>

            <p className="mt-2 text-sm font-semibold text-ink">
              Drag and drop craft photos here, or{" "}
              <label htmlFor="images" className="link cursor-pointer">
                browse files
              </label>
            </p>
            <p id="images-hint" className="mt-1 text-xs text-muted">
              Select up to {remainingSlots} more {remainingSlots === 1 ? "photo" : "photos"} (JPG, PNG, WebP, GIF · max 5 MB each)
            </p>

            <input
              ref={fileInputRef}
              id="images"
              name="images"
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp,image/gif"
              onChange={handleFileChange}
              aria-describedby="images-hint"
              className="sr-only"
            />
          </div>
        )}

        {/* Uploaded / Selected image cards */}
        {images.length > 0 && (
          <ul className="grid gap-4 sm:grid-cols-2" aria-label="Selected product photos">
            {images.map((img, idx) => (
              <li
                key={img.key}
                className="rounded-xl border border-line bg-white p-3 space-y-3 shadow-xs"
              >
                <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-clay-soft border border-line">
                  <img
                    src={img.previewUrl}
                    alt={img.alt || form.title || `Product photo ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />

                  {idx === 0 && (
                    <span className="absolute top-2 left-2 rounded-full bg-teal px-2.5 py-0.5 text-xs font-semibold text-white shadow-xs">
                      Cover
                    </span>
                  )}

                  <span className="absolute bottom-2 right-2 rounded-full bg-ink/75 px-2 py-0.5 text-xs font-semibold text-white">
                    {idx + 1} / {images.length}
                  </span>
                </div>

                {/* Alt text for screen readers + voice dictation */}
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <label htmlFor={`alt-${img.key}`} className="block text-xs font-semibold text-ink">
                      Image description (alt text)
                    </label>
                    <VoiceInputButton
                      label={`Dictate description for photo ${idx + 1}`}
                      onTranscript={(spoken) =>
                        handleAltChange(idx, img.alt.trim() ? `${img.alt.trim()} ${spoken}` : spoken)
                      }
                    />
                  </div>
                  <input
                    id={`alt-${img.key}`}
                    type="text"
                    value={img.alt}
                    onChange={(e) => handleAltChange(idx, e.target.value)}
                    maxLength={255}
                    placeholder="Describe this angle for screen readers"
                    className="w-full rounded-lg border border-line bg-white px-2.5 py-1.5 text-xs text-ink placeholder:text-muted focus:border-clay focus:outline-none focus:ring-2 focus:ring-clay/30"
                  />
                </div>

                {/* Reorder & Remove controls */}
                <div className="flex items-center justify-between gap-2 pt-1">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => handleMoveImage(idx, -1)}
                      aria-label={`Move photo ${idx + 1} earlier`}
                      className="rounded-lg border border-line bg-cream px-2.5 py-1 text-xs font-semibold text-ink hover:border-clay disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      &larr;
                    </button>
                    <button
                      type="button"
                      disabled={idx === images.length - 1}
                      onClick={() => handleMoveImage(idx, 1)}
                      aria-label={`Move photo ${idx + 1} later`}
                      className="rounded-lg border border-line bg-cream px-2.5 py-1 text-xs font-semibold text-ink hover:border-clay disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      &rarr;
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleRemoveImage(idx)}
                    aria-label={`Remove photo ${idx + 1}`}
                    className="rounded-lg border border-danger/30 bg-danger-soft px-2.5 py-1 text-xs font-semibold text-danger hover:bg-danger/15"
                  >
                    Remove
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </fieldset>

      <div className="flex items-start gap-3">
        <input
          id="isActive"
          name="isActive"
          type="checkbox"
          checked={form.isActive}
          onChange={handleChange}
          className="mt-1 h-4 w-4 accent-clay rounded"
        />
        <label htmlFor="isActive" className="text-sm text-ink cursor-pointer">
          <span className="font-semibold block">Visible to buyers</span>
          <span className="text-muted">
            Uncheck to save as hidden while you prepare your listing.
          </span>
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-3 pt-2">
        <button type="submit" disabled={submitting} className="btn btn-primary">
          {submitting ? "Saving..." : submitLabel}
        </button>
        <Link to={cancelTo} className="btn btn-outline">
          Cancel
        </Link>
      </div>
    </form>
  );
};

export default ProductForm;
