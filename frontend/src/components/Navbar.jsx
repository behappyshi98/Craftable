import { Link, NavLink, useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";
import { roleHome } from "../utils/roleHome";
import AccessibilityMenu from "./AccessibilityMenu";

const navLinkClass = ({ isActive }) =>
  `px-3 py-2 rounded-lg text-sm font-medium ${
    isActive ? "bg-white/15 text-white" : "text-teal-soft hover:bg-white/10"
  }`;

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <header className="bg-teal">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:p-3 focus:bg-white focus:text-ink">
        Skip to main content
      </a>

      <nav className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between" aria-label="Main">
        <Link to="/" className="font-display text-2xl font-bold text-white">
          Craft<span className="text-clay-soft">Able</span>
        </Link>

        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          <NavLink to="/products" className={navLinkClass}>
            Shop
          </NavLink>

          <AccessibilityMenu />

          {user ? (
            <>
              <NavLink to={roleHome[user.role]} className={navLinkClass}>
                Dashboard
              </NavLink>
              <NavLink to="/profile" className={navLinkClass}>
                Profile
              </NavLink>
              <button
                onClick={handleLogout}
                className="ml-2 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-teal hover:bg-teal-soft"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={navLinkClass}>
                Login
              </NavLink>
              <Link
                to="/signup"
                className="ml-2 rounded-lg bg-clay px-4 py-2 text-sm font-semibold text-white hover:bg-clay-dark"
              >
                Sign up
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
};

export default Navbar;
