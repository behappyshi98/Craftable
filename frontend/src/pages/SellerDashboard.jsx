import { Link } from "react-router";
import { useAuth } from "../context/AuthContext";

const SellerDashboard = () => {
  const { user } = useAuth();

  return (
    <div className="space-y-8">
      <section className="card bg-clay-soft border-clay/20">
        <h1 className="text-3xl font-bold">Hello, {user.full_name}</h1>
        <p className="mt-2 text-muted">Welcome to your seller dashboard. Your products and orders will appear here.</p>
        <Link to="/profile" className="btn btn-primary mt-6">Complete your profile</Link>
      </section>

      <section className="grid gap-4 sm:grid-cols-3" aria-label="Shop summary">
        {["Products", "Orders", "Sales"].map((label) => (
          <div key={label} className="card !p-6">
            <p className="text-sm font-medium text-muted">{label}</p>
            <p className="mt-1 font-display text-4xl font-bold text-clay">0</p>
          </div>
        ))}
      </section>
    </div>
  );
};

export default SellerDashboard;
