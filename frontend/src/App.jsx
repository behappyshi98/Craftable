import { Routes, Route } from "react-router";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import RouteAccessibility from "./components/RouteAccessibility";
import SellerLayout from "./components/SellerLayout";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Profile from "./pages/Profile";
import Products from "./pages/Products";
import ProductDetail from "./pages/ProductDetail";
import SellerProductForm from "./pages/SellerProductForm";
import AdminDashboard from "./pages/AdminDashboard";
import SellerDashboard from "./pages/SellerDashboard";
import BuyerDashboard from "./pages/BuyerDashboard";

const App = () => {
  return (
    <div className="min-h-screen">
      <RouteAccessibility />
      <Navbar />

      <main id="main" tabIndex={-1} className="max-w-6xl mx-auto px-4 py-10">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/products" element={<Products />} />
          <Route path="/products/:id" element={<ProductDetail />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />

          <Route element={<ProtectedRoute allowedRoles={["admin", "seller", "buyer"]} />}>
            <Route path="/profile" element={<Profile />} />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
            <Route path="/admin" element={<AdminDashboard />} />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={["seller"]} />}>
            <Route element={<SellerLayout />}>
              <Route path="/seller" element={<SellerDashboard />} />
              <Route path="/seller/products/new" element={<SellerProductForm />} />
              <Route path="/seller/products/:id/edit" element={<SellerProductForm />} />
            </Route>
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
