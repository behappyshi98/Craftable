import { createContext, useContext, useEffect, useMemo, useState } from "react";

const STORAGE_KEY = "craftable_a11y_prefs";

const getSystemReducedMotion = () => {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
};

const DEFAULT_PREFS = {
  fontScale: "100", // "100" | "115" | "130"
  highContrast: false,
  readableFont: false,
  largeTargets: false,
  reducedMotion: false,
};

const loadStoredPrefs = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { ...DEFAULT_PREFS, reducedMotion: getSystemReducedMotion() };
    }
    const parsed = JSON.parse(raw);
    return {
      fontScale: ["100", "115", "130"].includes(parsed.fontScale) ? parsed.fontScale : "100",
      highContrast: Boolean(parsed.highContrast),
      readableFont: Boolean(parsed.readableFont),
      largeTargets: Boolean(parsed.largeTargets),
      reducedMotion:
        typeof parsed.reducedMotion === "boolean"
          ? parsed.reducedMotion
          : getSystemReducedMotion(),
    };
  } catch {
    return { ...DEFAULT_PREFS, reducedMotion: getSystemReducedMotion() };
  }
};

const AccessibilityContext = createContext();

export const AccessibilityProvider = ({ children }) => {
  const [prefs, setPrefs] = useState(loadStoredPrefs);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.fontScale = prefs.fontScale;
    root.dataset.contrast = prefs.highContrast ? "high" : "normal";
    root.dataset.readableFont = String(prefs.readableFont);
    root.dataset.largeTargets = String(prefs.largeTargets);
    root.dataset.reducedMotion = String(prefs.reducedMotion);

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      // Ignore storage quota errors
    }
  }, [prefs]);

  const updatePref = (key, value) => {
    setPrefs((prev) => ({ ...prev, [key]: value }));
  };

  const resetPrefs = () => {
    setPrefs({ ...DEFAULT_PREFS, reducedMotion: getSystemReducedMotion() });
  };

  const activeCount = useMemo(() => {
    let count = 0;
    if (prefs.fontScale !== "100") count += 1;
    if (prefs.highContrast) count += 1;
    if (prefs.readableFont) count += 1;
    if (prefs.largeTargets) count += 1;
    if (prefs.reducedMotion) count += 1;
    return count;
  }, [prefs]);

  return (
    <AccessibilityContext.Provider value={{ prefs, updatePref, resetPrefs, activeCount }}>
      {children}
    </AccessibilityContext.Provider>
  );
};

export const useAccessibility = () => useContext(AccessibilityContext);
