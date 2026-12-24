import { useRef, useState } from "react";
import { getImageUrl } from "../utils/products";

const ProductImageGallery = ({ images = [], fallbackUrl = null, fallbackAlt = "", title = "Product" }) => {
  const slides =
    images.length > 0
      ? images
          .map((img, idx) => ({
            key: img.image_id ?? `slide-${idx}`,
            src: getImageUrl(img.image_url),
            alt: img.image_alt || `${title} - photo ${idx + 1}`,
          }))
          .filter((s) => s.src)
      : fallbackUrl
        ? [{ key: "fallback", src: getImageUrl(fallbackUrl), alt: fallbackAlt || title }]
        : [];

  const [activeIndex, setActiveIndex] = useState(0);
  const trackRef = useRef(null);

  if (slides.length === 0) {
    return (
      <div className="aspect-[4/3] w-full overflow-hidden rounded-2xl bg-clay-soft border border-line flex flex-col items-center justify-center gap-2 text-clay-dark/70">
        <svg
          className="h-16 w-16"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={1.5}
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M3.75 19.5h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5z"
          />
        </svg>
        <span className="text-sm font-medium">No photos uploaded</span>
      </div>
    );
  }

  const scrollToSlide = (index) => {
    const clamped = Math.max(0, Math.min(slides.length - 1, index));
    setActiveIndex(clamped);
    const track = trackRef.current;
    if (track) {
      track.scrollTo({
        left: clamped * track.clientWidth,
        behavior: "smooth",
      });
    }
  };

  const handleScroll = () => {
    const track = trackRef.current;
    if (!track || track.clientWidth === 0) return;
    const nextIndex = Math.round(track.scrollLeft / track.clientWidth);
    if (nextIndex !== activeIndex && nextIndex >= 0 && nextIndex < slides.length) {
      setActiveIndex(nextIndex);
    }
  };

  const handleKeyDown = (e) => {
    if (slides.length <= 1) return;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      scrollToSlide(activeIndex + 1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      scrollToSlide(activeIndex - 1);
    }
  };

  const hasMultiple = slides.length > 1;
  const activeSlide = slides[activeIndex] || slides[0];

  return (
    <div
      className="space-y-3"
      role="region"
      aria-roledescription="carousel"
      aria-label={`${title} photo gallery`}
      tabIndex={hasMultiple ? 0 : undefined}
      onKeyDown={handleKeyDown}
    >
      <p className="sr-only" aria-live="polite">
        Photo {activeIndex + 1} of {slides.length}: {activeSlide.alt}
      </p>

      {/* Main horizontal slide-scroll viewport */}
      <div className="relative overflow-hidden rounded-2xl border border-line bg-clay-soft">
        <div
          ref={trackRef}
          onScroll={handleScroll}
          className="flex overflow-x-auto snap-x snap-mandatory scroll-smooth no-scrollbar"
        >
          {slides.map((slide, idx) => (
            <div
              key={slide.key}
              className="w-full shrink-0 snap-center aspect-[4/3] bg-clay-soft"
              aria-hidden={idx !== activeIndex}
            >
              <img
                src={slide.src}
                alt={slide.alt}
                className="h-full w-full object-cover select-none"
                draggable={false}
              />
            </div>
          ))}
        </div>

        {/* Previous / Next slide buttons */}
        {hasMultiple && (
          <>
            <button
              type="button"
              onClick={() => scrollToSlide(activeIndex - 1)}
              disabled={activeIndex === 0}
              aria-label="Previous photo"
              className="absolute left-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-ink shadow-md transition hover:bg-white disabled:opacity-35 disabled:cursor-not-allowed"
            >
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2} aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
              </svg>
            </button>

            <button
              type="button"
              onClick={() => scrollToSlide(activeIndex + 1)}
              disabled={activeIndex === slides.length - 1}
              aria-label="Next photo"
              className="absolute right-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-ink shadow-md transition hover:bg-white disabled:opacity-35 disabled:cursor-not-allowed"
            >
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2} aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
              </svg>
            </button>

            {/* Slide counter pill */}
            <div className="absolute bottom-3 right-3 rounded-full bg-ink/75 px-3 py-1 text-xs font-semibold text-white backdrop-blur-xs">
              {activeIndex + 1} / {slides.length}
            </div>
          </>
        )}
      </div>

      {/* Dot indicators + scrollable thumbnail strip */}
      {hasMultiple && (
        <div className="space-y-2.5">
          {/* Dots */}
          <div className="flex items-center justify-center gap-1.5" role="tablist" aria-label="Choose photo slide">
            {slides.map((slide, idx) => {
              const active = idx === activeIndex;
              return (
                <button
                  key={slide.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={`Go to photo ${idx + 1}`}
                  onClick={() => scrollToSlide(idx)}
                  className={`h-2 rounded-full transition-all ${
                    active ? "w-6 bg-clay" : "w-2 bg-line hover:bg-clay/50"
                  }`}
                />
              );
            })}
          </div>

          {/* Thumbnail strip */}
          <div
            className="flex gap-2.5 overflow-x-auto pb-1 no-scrollbar"
            aria-label="Product photo thumbnails"
          >
            {slides.map((slide, idx) => {
              const active = idx === activeIndex;
              return (
                <button
                  key={slide.key}
                  type="button"
                  onClick={() => scrollToSlide(idx)}
                  aria-label={`View photo ${idx + 1} of ${slides.length}`}
                  aria-current={active ? "true" : undefined}
                  className={`relative h-16 w-20 shrink-0 overflow-hidden rounded-xl border-2 transition ${
                    active
                      ? "border-clay ring-2 ring-clay/30"
                      : "border-line opacity-75 hover:opacity-100 hover:border-clay/50"
                  }`}
                >
                  <img
                    src={slide.src}
                    alt=""
                    aria-hidden="true"
                    className="h-full w-full object-cover"
                  />
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductImageGallery;
