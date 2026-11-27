import { Link } from "react-router";
import { useAuth } from "../context/AuthContext";

const BuyerDashboard = () => {
  const { user } = useAuth();

  return (
    <div className="space-y-8">
      <section className="card bg-teal-soft border-teal/20">
        <h1 className="text-3xl font-bold">Hello, {user.full_name}</h1>
        <p className="mt-2 text-muted">Your orders and wishlist will appear here.</p>
        <Link to="/profile" className="btn btn-primary mt-6">Add your delivery address</Link>
      </section>

      <section className="grid gap-4 sm:grid-cols-3" aria-label="Account summary">
        {["Orders", "Wishlist", "Reviews"].map((label) => (
          <div key={label} className="card !p-6">
            <p className="text-sm font-medium text-muted">{label}</p>
            <p className="mt-1 font-display text-4xl font-bold text-teal">0</p>
          </div>
        ))}
      </section>
    </div>
  );
};

export default BuyerDashboard;
