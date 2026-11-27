import { Navigate, Outlet } from "react-router";
import { useAuth } from "../context/AuthContext";
import { roleHome } from "../utils/roleHome";

// Wraps pages that need login.
// allowedRoles = which roles can open the page, e.g. ["admin"]
const ProtectedRoute = ({ allowedRoles }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return <p className="p-8 text-center text-muted">Loading...</p>;
  }

  // Not logged in -> go to login page
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Logged in but wrong role -> send to their own dashboard
  if (!allowedRoles.includes(user.role)) {
    return <Navigate to={roleHome[user.role]} replace />;
  }

  // Allowed -> show the page
  return <Outlet />;
};

export default ProtectedRoute;
