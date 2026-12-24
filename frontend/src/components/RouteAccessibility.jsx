import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router";

const getRouteTitle = (pathname) => {
  if (pathname === "/") return "Home";
  if (pathname === "/products") return "Handcrafted Marketplace";
  if (/^\/products\/\d+$/.test(pathname)) return "Product Details";
  if (pathname === "/login") return "Login";
  if (pathname === "/signup") return "Create an Account";
  if (pathname === "/profile") return "Your Profile";
  if (pathname === "/seller") return "Seller Dashboard";
  if (pathname === "/seller/products/new") return "Add New Product";
  if (/^\/seller\/products\/\d+\/edit$/.test(pathname)) return "Edit Product";
  if (pathname === "/buyer") return "Buyer Dashboard";
  if (pathname === "/admin") return "Admin Dashboard";
  return "Page Not Found";
};

// Manages WCAG 2.4.2 dynamic <title>, screen-reader route announcements, and focus shift on SPA navigation
const RouteAccessibility = () => {
  const { pathname } = useLocation();
  const [announcement, setAnnouncement] = useState("");
  const isFirstRender = useRef(true);

  useEffect(() => {
    const pageName = getRouteTitle(pathname);
    document.title = `${pageName} — CraftAble`;

    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    setAnnouncement(`Navigated to ${pageName}`);

    // Move keyboard focus to <main> on route transitions without scrolling awkwardly
    const main = document.getElementById("main");
    if (main) {
      main.focus({ preventScroll: true });
    }
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [pathname]);

  return (
    <p role="status" aria-live="polite" aria-atomic="true" className="sr-only">
      {announcement}
    </p>
  );
};

export default RouteAccessibility;
