import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import Alert from "./Alert";
import ReadAloudButton from "./ReadAloudButton";
import VoiceInputButton from "./VoiceInputButton";
import { PRODUCT_CATEGORIES, formatPrice } from "../utils/products";

export const GUIDED_DRAFT_KEY = "craftable_guided_product_draft";

const MAX_IMAGES = 6;
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

const STEPS = [
  {
    number: 1,
    title: "What are you selling?",
    instruction:
      "Step 1 of 5. Give your handmade craft a clear name and choose the category that best describes it.",
  },
  {
    number: 2,
    title: "Set price and stock",
    instruction:
      "Step 2 of 5. Enter the price in Sri Lankan Rupees and use the minus or plus buttons to set how many items you have ready to sell.",
  },
  {
    number: 3,
    title: "Add photos of your craft",
    instruction:
      "Step 3 of 5. Upload up to 6 photos from different angles. Add a short description for each photo so blind and low-vision buyers can picture your craft.",
  },
  {
    number: 4,
    title: "Tell your craft's story",
    instruction:
      "Step 4 of 5. Describe the materials, size, and story behind your craft. You can type or use the Voice button to dictate.",
  },
  {
    number: 5,
    title: "Review and publish",
    instruction:
      "Step 5 of 5. Check all your product details below. When everything looks good, click Publish product.",
  },
];

const loadDraft = () => {
  try {
    const raw = localStorage.getItem(GUIDED_DRAFT_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
};

const GuidedProductWizard = ({
  onSubmit,
  submitting = false,
  error = "",
  onClearError,
  cancelTo = "/seller",
}) => {
  const savedDraft = useRef(loadDraft());
  const [hadRestoredDraft, setHadRestoredDraft] = useState(
    Boolean(savedDraft.current && (savedDraft.current.title || savedDraft.current.description))
  );

  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    title: savedDraft.current?.title || "",
    category: savedDraft.current?.category || PRODUCT_CATEGORIES[0],
    price: savedDraft.current?.price || "",
    stock: savedDraft.current?.stock !== undefined ? String(savedDraft.current.stock) : "1",
    description: savedDraft.current?.description || "",
    isActive: savedDraft.current?.isActive ?? true,
  });

  const [images, setImages] = useState([]);
  const [stepError, setStepError] = useState("");
  const [fileError, setFileError] = useState("");

  const headingRef = useRef(null);
  const fileInputRef = useRef(null);
  const nextUidRef = useRef(1);
  const objectUrlsRef = useRef(new Set());
  const isFirstStepRender = useRef(true);

  // Auto-save text fields to localStorage so sellers don't lose progress
  useEffect(() => {
    try {
      localStorage.setItem(GUIDED_DRAFT_KEY, JSON.stringify(form));
    } catch {
      // Ignore storage quota errors
    }
  }, [form]);

  // Clean up blob URLs on unmount
  useEffect(() => {
    const urls = objectUrlsRef.current;
    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
      urls.clear();
    };
  }, []);

  // Move focus to the step heading when moving between steps
  useEffect(() => {
    if (isFirstStepRender.current) {
      isFirstStepRender.current = false;
      return;
    }
    headingRef.current?.focus();
  }, [step]);

  const currentStep = STEPS[step - 1];

  const updateField = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    setStepError("");
  };

  const appendSpoken = (name, spoken) => {
    setForm((prev) => {
      const cur = prev[name]?.trim();
      return { ...prev, [name]: cur ? `${cur} ${spoken}` : spoken };
    });
    setStepError("");
  };

  const adjustStock = (delta) => {
    const current = Number.parseInt(form.stock, 10);
    const base = Number.isNaN(current) ? 0 : current;
    updateField("stock", String(Math.max(0, base + delta)));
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

    const accepted = [];
    let err = "";

    for (const file of incoming) {
      if (!ALLOWED_TYPES.includes(file.type)) {
        err = `"${file.name}" is not a JPG, PNG, WebP, or GIF image.`;
        continue;
      }
      if (file.size > MAX_IMAGE_BYTES) {
        err = `"${file.name}" is larger than 5 MB.`;
        continue;
      }
      if (accepted.length >= remainingSlots) {
        err = `Only the first ${remainingSlots} photo(s) were added (max ${MAX_IMAGES}).`;
        break;
      }
      const previewUrl = URL.createObjectURL(file);
      objectUrlsRef.current.add(previewUrl);
      accepted.push({
        key: `guided-${nextUidRef.current++}`,
        file,
        previewUrl,
        alt: "",
      });
    }

    if (accepted.length > 0) setImages((prev) => [...prev, ...accepted]);
    if (err) setFileError(err);
  };

  const removeImage = (index) => {
    setImages((prev) => {
      const target = prev[index];
      if (target?.previewUrl) {
        URL.revokeObjectURL(target.previewUrl);
        objectUrlsRef.current.delete(target.previewUrl);
      }
      return prev.filter((_, i) => i !== index);
    });
  };

  const moveImage = (index, delta) => {
    const target = index + delta;
    setImages((prev) => {
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      const [moved] = copy.splice(index, 1);
      copy.splice(target, 0, moved);
      return copy;
    });
  };

  const updateAlt = (index, value) => {
    setImages((prev) =>
      prev.map((img, i) => (i === index ? { ...img, alt: value } : img))
    );
  };

  const validateCurrentStep = () => {
    setStepError("");
    if (step === 1) {
      if (!form.title.trim()) {
        setStepError("Please enter a name for your craft before continuing.");
        document.getElementById("guided-title")?.focus();
        return false;
      }
    } else if (step === 2) {
      const priceNum = Number(form.price);
      if (form.price === "" || !Number.isFinite(priceNum) || priceNum < 0) {
        setStepError("Please enter a valid price in LKR (0 or more).");
        document.getElementById("guided-price")?.focus();
        return false;
      }
      const stockNum = Number(form.stock);
      if (form.stock === "" || !Number.isInteger(stockNum) || stockNum < 0) {
        setStepError("Stock must be a whole number of 0 or more.");
        document.getElementById("guided-stock")?.focus();
        return false;
      }
    } else if (step === 4) {
      if (!form.description.trim()) {
        setStepError("Please add a short description of your craft.");
        document.getElementById("guided-description")?.focus();
        return false;
      }
    }
    return true;
  };

  const goNext = () => {
    if (!validateCurrentStep()) return;
    setStep((s) => Math.min(STEPS.length, s + 1));
  };

  const goBack = () => {
    setStepError("");
    setStep((s) => Math.max(1, s - 1));
  };

  const resetDraft = () => {
    localStorage.removeItem(GUIDED_DRAFT_KEY);
    setHadRestoredDraft(false);
    setForm({
      title: "",
      category: PRODUCT_CATEGORIES[0],
      price: "",
      stock: "1",
      description: "",
      isActive: true,
    });
    images.forEach((img) => {
      if (img.previewUrl) URL.revokeObjectURL(img.previewUrl);
    });
    objectUrlsRef.current.clear();
    setImages([]);
    setStep(1);
    setStepError("");
    setFileError("");
  };

  const handlePublish = (e) => {
    e.preventDefault();
    if (step !== STEPS.length) return;
    const data = new FormData();
    data.append("title", form.title.trim());
    data.append("category", form.category);
    data.append("price", form.price);
    data.append("stock", form.stock);
    data.append("description", form.description.trim());
    data.append("isActive", String(form.isActive));
    data.append("imageAlt", images[0]?.alt?.trim() || "");

    const newImageAlts = [];
    images.forEach((img) => {
      data.append("images", img.file);
      newImageAlts.push(img.alt.trim());
    });
    data.append("newImageAlts", JSON.stringify(newImageAlts));

    onSubmit(data);
  };

  const progressPercent = Math.round((step / STEPS.length) * 100);

  return (
    <div className="space-y-6">
      {hadRestoredDraft && (
        <Alert
          type="info"
          message="Your saved draft was restored. Photos need to be selected again if you hadn't published yet."
          onClose={() => setHadRestoredDraft(false)}
        />
      )}

      <Alert
        type="error"
        message={stepError || fileError || error}
        onClose={() => {
          setStepError("");
          setFileError("");
          if (onClearError) onClearError();
        }}
      />

      {/* Accessible Progress Header */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
          <span className="font-bold text-teal">
            Step {step} of {STEPS.length}: {currentStep.title}
          </span>
          <div className="flex items-center gap-3">
            <ReadAloudButton compact text={currentStep.instruction} label="Read step" />
            <button type="button" onClick={resetDraft} className="link text-xs">
              Start fresh
            </button>
          </div>
        </div>

        <div
          role="progressbar"
          aria-label="Listing creation progress"
          aria-valuenow={step}
          aria-valuemin={1}
          aria-valuemax={STEPS.length}
          className="h-3 w-full overflow-hidden rounded-full bg-cream border border-line"
        >
          <div
            className="h-full rounded-full bg-clay transition-all"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Step Content */}
      <form onSubmit={handlePublish} noValidate className="space-y-6">
        <div className="rounded-2xl border border-line bg-cream/40 p-5 sm:p-6 space-y-5">
          <h2
            ref={headingRef}
            tabIndex={-1}
            className="text-2xl font-bold focus:outline-none"
          >
            {currentStep.title}
          </h2>

          {/* STEP 1: Name & Category */}
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <label htmlFor="guided-title" className="label !mb-0">
                    Craft name
                  </label>
                  <VoiceInputButton
                    label="Dictate craft name"
                    onTranscript={(spoken) => appendSpoken("title", spoken)}
                  />
                </div>
                <input
                  id="guided-title"
                  value={form.title}
                  onChange={(e) => updateField("title", e.target.value)}
                  maxLength={150}
                  placeholder="e.g. Hand-Painted Red Clay Oil Lamp"
                  className="input text-base"
                />
              </div>

              <fieldset className="space-y-2.5">
                <legend className="label">Choose a category</legend>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {PRODUCT_CATEGORIES.map((cat) => {
                    const active = form.category === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        aria-pressed={active}
                        onClick={() => updateField("category", cat)}
                        className={`min-h-[48px] rounded-xl border-2 px-3 py-2.5 text-sm font-semibold transition-colors ${
                          active
                            ? "border-clay bg-clay text-white"
                            : "border-line bg-white text-ink hover:border-clay/60"
                        }`}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            </div>
          )}

          {/* STEP 2: Price & Stock */}
          {step === 2 && (
            <div className="space-y-6">
              <div>
                <label htmlFor="guided-price" className="label">
                  Price in Sri Lankan Rupees (LKR)
                </label>
                <input
                  id="guided-price"
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.price}
                  onChange={(e) => updateField("price", e.target.value)}
                  placeholder="2500.00"
                  className="input max-w-xs text-lg font-semibold"
                />
                {form.price !== "" && Number.isFinite(Number(form.price)) && Number(form.price) >= 0 && (
                  <p className="mt-1.5 text-sm text-teal font-medium">
                    Buyers will see: {formatPrice(form.price)}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="guided-stock" className="label">
                  How many items are ready to sell?
                </label>
                <div className="flex items-center gap-3 mt-2">
                  <button
                    type="button"
                    onClick={() => adjustStock(-1)}
                    aria-label="Decrease stock by 1"
                    className="flex h-12 w-12 items-center justify-center rounded-xl border-2 border-line bg-white text-xl font-bold text-ink hover:border-clay"
                  >
                    &minus;
                  </button>
                  <input
                    id="guided-stock"
                    type="number"
                    min="0"
                    step="1"
                    value={form.stock}
                    onChange={(e) => updateField("stock", e.target.value)}
                    className="input w-24 text-center text-lg font-bold"
                  />
                  <button
                    type="button"
                    onClick={() => adjustStock(1)}
                    aria-label="Increase stock by 1"
                    className="flex h-12 w-12 items-center justify-center rounded-xl border-2 border-line bg-white text-xl font-bold text-ink hover:border-clay"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: Photos & Alt Text */}
          {step === 3 && (
            <div className="space-y-4">
              <p className="text-sm text-muted">
                Photos are optional, but clear photos from 2–3 angles help buyers trust your work.
                You can add up to {MAX_IMAGES} photos ({images.length}/{MAX_IMAGES} added).
              </p>

              {images.length < MAX_IMAGES && (
                <div className="rounded-xl border-2 border-dashed border-line bg-white p-5 text-center has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-clay has-[:focus-visible]:outline-offset-2">
                  <label
                    htmlFor="guided-images"
                    className="btn btn-outline cursor-pointer"
                  >
                    Choose photos ({MAX_IMAGES - images.length} left)
                  </label>
                  <input
                    ref={fileInputRef}
                    id="guided-images"
                    type="file"
                    multiple
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    onChange={(e) => {
                      addFiles(e.target.files);
                      e.target.value = "";
                    }}
                    className="sr-only"
                  />
                  <p className="mt-2 text-xs text-muted">
                    JPG, PNG, WebP, or GIF up to 5 MB each.
                  </p>
                </div>
              )}

              {images.length > 0 && (
                <ul className="grid gap-4 sm:grid-cols-2">
                  {images.map((img, idx) => (
                    <li
                      key={img.key}
                      className="rounded-xl border border-line bg-white p-3 space-y-3"
                    >
                      <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-clay-soft">
                        <img
                          src={img.previewUrl}
                          alt={img.alt || form.title || `Photo ${idx + 1}`}
                          className="h-full w-full object-cover"
                        />
                        {idx === 0 && (
                          <span className="absolute top-2 left-2 rounded-full bg-teal px-2.5 py-0.5 text-xs font-semibold text-white">
                            Cover
                          </span>
                        )}
                      </div>

                      <div>
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <label htmlFor={`guided-alt-${img.key}`} className="text-xs font-semibold text-ink">
                            Describe photo {idx + 1} (for screen readers)
                          </label>
                          <VoiceInputButton
                            label={`Dictate description for photo ${idx + 1}`}
                            onTranscript={(spoken) =>
                              updateAlt(idx, img.alt.trim() ? `${img.alt.trim()} ${spoken}` : spoken)
                            }
                          />
                        </div>
                        <input
                          id={`guided-alt-${img.key}`}
                          value={img.alt}
                          onChange={(e) => updateAlt(idx, e.target.value)}
                          maxLength={255}
                          placeholder="e.g. Front view showing yellow floral hand-painting"
                          className="input !py-2 text-xs"
                        />
                      </div>

                      <div className="flex items-center justify-between gap-2">
                        <div className="flex gap-1.5">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => moveImage(idx, -1)}
                            aria-label={`Move photo ${idx + 1} earlier`}
                            className="rounded-lg border border-line bg-cream px-3 py-1.5 text-xs font-semibold disabled:opacity-40"
                          >
                            &larr;
                          </button>
                          <button
                            type="button"
                            disabled={idx === images.length - 1}
                            onClick={() => moveImage(idx, 1)}
                            aria-label={`Move photo ${idx + 1} later`}
                            className="rounded-lg border border-line bg-cream px-3 py-1.5 text-xs font-semibold disabled:opacity-40"
                          >
                            &rarr;
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeImage(idx)}
                          className="rounded-lg border border-danger/30 bg-danger-soft px-3 py-1.5 text-xs font-semibold text-danger"
                        >
                          Remove
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {/* STEP 4: Description & Visibility */}
          {step === 4 && (
            <div className="space-y-5">
              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <label htmlFor="guided-description" className="label !mb-0">
                    Describe your craft
                  </label>
                  <VoiceInputButton
                    label="Dictate craft description"
                    onTranscript={(spoken) => appendSpoken("description", spoken)}
                  />
                </div>
                <textarea
                  id="guided-description"
                  rows={5}
                  value={form.description}
                  onChange={(e) => updateField("description", e.target.value)}
                  placeholder="What materials did you use? How big is it? How should buyers care for it?"
                  className="input"
                />
              </div>

              <div className="flex items-start gap-3 rounded-xl bg-white border border-line p-4">
                <input
                  id="guided-active"
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) => updateField("isActive", e.target.checked)}
                  className="mt-1 h-5 w-5 accent-clay rounded"
                />
                <label htmlFor="guided-active" className="text-sm text-ink cursor-pointer">
                  <span className="font-semibold block">Show to buyers right away</span>
                  <span className="text-muted">
                    Uncheck to keep this listing hidden until you are ready.
                  </span>
                </label>
              </div>
            </div>
          )}

          {/* STEP 5: Review & Publish */}
          {step === 5 && (
            <div className="space-y-4">
              <dl className="divide-y divide-line rounded-xl border border-line bg-white">
                <div className="p-4 flex items-start justify-between gap-4">
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wide text-muted">
                      Craft & Category
                    </dt>
                    <dd className="mt-1 font-bold text-teal text-lg">{form.title}</dd>
                    <dd className="text-sm text-muted">{form.category}</dd>
                  </div>
                  <button type="button" onClick={() => setStep(1)} className="link text-sm">
                    Edit
                  </button>
                </div>

                <div className="p-4 flex items-start justify-between gap-4">
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wide text-muted">
                      Price & Stock
                    </dt>
                    <dd className="mt-1 font-display font-bold text-clay text-lg">
                      {formatPrice(form.price)}
                    </dd>
                    <dd className="text-sm text-muted">{form.stock} ready to sell</dd>
                  </div>
                  <button type="button" onClick={() => setStep(2)} className="link text-sm">
                    Edit
                  </button>
                </div>

                <div className="p-4 flex items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <dt className="text-xs font-semibold uppercase tracking-wide text-muted">
                      Photos ({images.length})
                    </dt>
                    {images.length > 0 ? (
                      <dd className="mt-2 flex flex-wrap gap-2">
                        {images.map((img, i) => (
                          <img
                            key={img.key}
                            src={img.previewUrl}
                            alt={img.alt || `${form.title} photo ${i + 1}`}
                            className="h-16 w-20 rounded-lg object-cover border border-line"
                          />
                        ))}
                      </dd>
                    ) : (
                      <dd className="mt-1 text-sm text-muted">No photos added</dd>
                    )}
                  </div>
                  <button type="button" onClick={() => setStep(3)} className="link text-sm">
                    Edit
                  </button>
                </div>

                <div className="p-4 flex items-start justify-between gap-4">
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wide text-muted">
                      Description & Visibility
                    </dt>
                    <dd className="mt-1 text-sm text-ink whitespace-pre-line">
                      {form.description}
                    </dd>
                    <dd className="mt-2 text-xs font-semibold text-teal">
                      {form.isActive ? "Will be visible to buyers immediately" : "Saved as hidden"}
                    </dd>
                  </div>
                  <button type="button" onClick={() => setStep(4)} className="link text-sm">
                    Edit
                  </button>
                </div>
              </dl>
            </div>
          )}
        </div>

        {/* Navigation buttons */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            {step > 1 ? (
              <button type="button" onClick={goBack} className="btn btn-outline">
                &larr; Back
              </button>
            ) : (
              <Link to={cancelTo} className="btn btn-outline">
                Cancel
              </Link>
            )}
          </div>

          <div>
            {step < STEPS.length ? (
              <button
                key="guided-next-btn"
                type="button"
                onClick={goNext}
                className="btn btn-primary"
              >
                Next step &rarr;
              </button>
            ) : (
              <button
                key="guided-publish-btn"
                type="submit"
                disabled={submitting}
                className="btn btn-primary"
              >
                {submitting ? "Publishing..." : "Publish product"}
              </button>
            )}
          </div>
        </div>
      </form>
    </div>
  );
};

export default GuidedProductWizard;
