import { useEffect, useRef, useState } from "react";
import { useAccessibility } from "../context/AccessibilityContext";

const FONT_SIZES = [
  { value: "100", label: "Normal", short: "A" },
  { value: "115", label: "Large", short: "A+" },
  { value: "130", label: "Extra large", short: "A++" },
];

const ToggleRow = ({ id, title, description, checked, onChange }) => (
  <div className="flex items-center justify-between gap-3 py-2.5 border-t border-line first:border-t-0">
    <div className="min-w-0">
      <label htmlFor={id} className="block text-sm font-semibold text-ink cursor-pointer">
        {title}
      </label>
      <p id={`${id}-desc`} className="text-xs text-muted">
        {description}
      </p>
    </div>

    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-describedby={`${id}-desc`}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors ${
        checked ? "bg-clay" : "bg-line"
      }`}
    >
      <span className="sr-only">{title}</span>
      <span
        aria-hidden="true"
        className={`inline-block h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
          checked ? "translate-x-6" : "translate-x-1"
        }`}
      />
    </button>
  </div>
);

const AccessibilityMenu = () => {
  const { prefs, updatePref, resetPrefs, activeCount } = useAccessibility();
  const [open, setOpen] = useState(false);

  const containerRef = useRef(null);
  const triggerRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    const handlePointerDown = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handlePointerDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handlePointerDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-controls="a11y-panel"
        aria-haspopup="dialog"
        aria-label={
          activeCount > 0
            ? `Accessibility settings (${activeCount} active)`
            : "Accessibility settings"
        }
        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
          open
            ? "bg-white text-teal"
            : "text-teal-soft hover:bg-white/10 hover:text-white"
        }`}
      >
        <svg
          className="h-5 w-5 shrink-0"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={1.9}
          aria-hidden="true"
        >
          <circle cx="12" cy="5" r="1.75" fill="currentColor" stroke="none" />
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M5 9.5h14M12 9.5v4.25m0 0l-3 5.25m3-5.25l3 5.25"
          />
        </svg>
        <span className="hidden sm:inline">Accessibility</span>
        {activeCount > 0 && (
          <span
            aria-hidden="true"
            className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-clay px-1.5 text-xs font-bold text-white"
          >
            {activeCount}
          </span>
        )}
      </button>

      {open && (
        <div
          id="a11y-panel"
          role="dialog"
          aria-label="Accessibility preferences"
          className="absolute right-0 mt-2 w-80 sm:w-96 max-w-[calc(100vw-2rem)] rounded-2xl border-2 border-line bg-white p-5 text-ink shadow-xl z-50 space-y-4"
        >
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-line">
            <div>
              <h2 className="text-lg font-bold text-teal">Accessibility</h2>
              <p className="text-xs text-muted">Customize how CraftAble looks and moves.</p>
            </div>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                triggerRef.current?.focus();
              }}
              aria-label="Close accessibility menu"
              className="rounded-lg p-1.5 text-muted hover:bg-cream hover:text-ink"
            >
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2} aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Text Size */}
          <fieldset className="space-y-2">
            <legend className="text-sm font-semibold text-ink">Text size</legend>
            <div className="grid grid-cols-3 gap-2">
              {FONT_SIZES.map((size) => {
                const active = prefs.fontScale === size.value;
                return (
                  <button
                    key={size.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => updatePref("fontScale", size.value)}
                    className={`rounded-xl border-2 px-2 py-2 text-center text-xs font-semibold transition-colors ${
                      active
                        ? "border-clay bg-clay text-white"
                        : "border-line bg-cream text-ink hover:border-clay/60"
                    }`}
                  >
                    <span aria-hidden="true" className="block text-base font-bold leading-tight">
                      {size.short}
                    </span>
                    <span>{size.label}</span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* Switches */}
          <div>
            <ToggleRow
              id="a11y-high-contrast"
              title="High contrast"
              description="Stronger colors, thicker borders, underlined links."
              checked={prefs.highContrast}
              onChange={(val) => updatePref("highContrast", val)}
            />
            <ToggleRow
              id="a11y-readable-font"
              title="Readable font & spacing"
              description="Atkinson Hyperlegible font with wider spacing."
              checked={prefs.readableFont}
              onChange={(val) => updatePref("readableFont", val)}
            />
            <ToggleRow
              id="a11y-large-targets"
              title="Large click targets"
              description="Taller buttons and inputs for easier clicking."
              checked={prefs.largeTargets}
              onChange={(val) => updatePref("largeTargets", val)}
            />
            <ToggleRow
              id="a11y-reduced-motion"
              title="Reduce motion"
              description="Turns off animations and smooth scrolling."
              checked={prefs.reducedMotion}
              onChange={(val) => updatePref("reducedMotion", val)}
            />
          </div>

          <div className="pt-2 border-t border-line flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={resetPrefs}
              disabled={activeCount === 0}
              className="link text-xs disabled:opacity-40 disabled:no-underline disabled:cursor-not-allowed"
            >
              Reset to defaults
            </button>
            <span className="text-xs text-muted">Saved automatically</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default AccessibilityMenu;
