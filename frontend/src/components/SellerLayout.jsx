import { useState } from "react";
import { NavLink, Outlet } from "react-router";
import { useAuth } from "../context/AuthContext";

const sellerNavItems = [
  {
    to: "/seller",
    label: "My Products",
    end: true,
    icon: (
      <svg className="h-5 w-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z" />
      </svg>
    ),
  },
  {
    to: "/seller/products/new",
    label: "Add Product",
    end: false,
    icon: (
      <svg className="h-5 w-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v6m3-3H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  },
  {
    to: "/products",
    label: "Marketplace",
    end: false,
    icon: (
      <svg className="h-5 w-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 21v-7.5a.75.75 0 01.75-.75h3a.75.75 0 01.75.75V21m-4.5 0H2.36m11.14 0H18m0 0h3.64m-1.39 0V9.349m-16.5 11.65V9.35m0 0a3.001 3.001 0 003.75-.615A2.993 2.993 0 009.75 9.75c.896 0 1.7-.393 2.25-1.016a2.993 2.993 0 002.25 1.016c.896 0 1.7-.393 2.25-1.016a3.001 3.001 0 003.75.614m-16.5 0a3.004 3.004 0 01-.621-4.72L4.318 3.44A1.5 1.5 0 015.378 3h13.243a1.5 1.5 0 011.06.44l1.19 1.189a3 3 0 01-.621 4.72m-13.5 8.65h3.75a.75.75 0 00.75-.75V13.5a.75.75 0 00-.75-.75H6.75a.75.75 0 00-.75.75v3.75c0 .415.336.75.75.75z" />
      </svg>
    ),
  },
  {
    to: "/profile",
    label: "Shop Profile",
    end: false,
    icon: (
      <svg className="h-5 w-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
      </svg>
    ),
  },
];

const SellerLayout = ({ children }) => {
  const { user } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const initials = (user?.full_name || "S")
    .split(" ")
    .filter(Boolean)
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const navLinkClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
      isActive
        ? "bg-clay text-white shadow-xs"
        : "text-ink hover:bg-clay-soft hover:text-clay-dark"
    }`;

  return (
    <div className="flex flex-col lg:flex-row lg:items-start gap-6 lg:gap-8">
      {/* Mobile sidebar toggle */}
      <div className="lg:hidden">
        <button
          type="button"
          aria-expanded={mobileOpen}
          aria-controls="seller-sidebar-nav"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="w-full card !p-4 flex items-center justify-between text-left"
        >
          <span className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-teal text-xs font-bold text-white"
            >
              {initials}
            </span>
            <span>
              <span className="block text-sm font-bold text-teal">Seller Portal</span>
              <span className="block text-xs text-muted">{user?.full_name}</span>
            </span>
          </span>
          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-clay">
            {mobileOpen ? "Close menu" : "Menu"}
            <svg
              className={`h-4 w-4 transition-transform ${mobileOpen ? "rotate-180" : ""}`}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
              aria-hidden="true"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
            </svg>
          </span>
        </button>
      </div>

      {/* Sidebar */}
      <aside
        id="seller-sidebar-nav"
        aria-label="Seller portal navigation"
        className={`${
          mobileOpen ? "block" : "hidden"
        } lg:block lg:w-64 lg:shrink-0 lg:sticky lg:top-6 space-y-4`}
      >
        <div className="card !p-5 space-y-5">
          {/* Seller identity */}
          <div className="flex items-center gap-3 pb-4 border-b border-line">
            <div
              aria-hidden="true"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-teal text-sm font-bold text-white"
            >
              {initials}
            </div>
            <div className="min-w-0">
              <p className="font-display font-bold text-teal truncate">{user?.full_name}</p>
              <p className="text-xs font-medium text-muted">Seller Portal</p>
            </div>
          </div>

          {/* Links */}
          <nav className="space-y-1.5" aria-label="Seller sections">
            {sellerNavItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileOpen(false)}
                className={navLinkClass}
              >
                {item.icon}
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>

          {/* Helpful accessibility & photo tip */}
          <div className="rounded-xl bg-teal-soft/70 border border-teal/15 p-3.5 text-xs text-teal space-y-1">
            <p className="font-bold">Listing tip</p>
            <p className="leading-relaxed text-ink/80">
              Upload up to 6 angles and add short image descriptions so every buyer can explore your craft.
            </p>
          </div>
        </div>
      </aside>

      {/* Main content area */}
      <div className="flex-1 min-w-0">
        {children || <Outlet />}
      </div>
    </div>
  );
};

export default SellerLayout;
