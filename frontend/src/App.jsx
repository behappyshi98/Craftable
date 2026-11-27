import { Routes, Route } from "react-router";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Profile from "./pages/Profile";
import AdminDashboard from "./pages/AdminDashboard";
import SellerDashboard from "./pages/SellerDashboard";
import BuyerDashboard from "./pages/BuyerDashboard";

const App = () => {
  return (
    <div className="min-h-screen">
      <Navbar />

      <main id="main" className="max-w-5xl mx-auto px-4 py-10">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />

          <Route element={<ProtectedRoute allowedRoles={["admin", "seller", "buyer"]} />}>
            <Route path="/profile" element={<Profile />} />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
            <Route path="/admin" element={<AdminDashboard />} />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={["seller"]} />}>
            <Route path="/seller" element={<SellerDashboard />} />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={["buyer"]} />}>
            <Route path="/buyer" element={<BuyerDashboard />} />
          </Route>

          <Route path="*" element={<p className="text-center text-muted">Page not found</p>} />
        </Routes>
      </main>
    </div>
  );
};

export default App;
