import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";
import { roleHome } from "../utils/roleHome";

const roles = [
  { value: "buyer", title: "Buy products", text: "Shop handmade crafts" },
  { value: "seller", title: "Sell my crafts", text: "Open your own shop" },
];

const Signup = () => {
  const { signup } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    password: "",
    role: "buyer",
  });
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const user = await signup(form);
      navigate(roleHome[user.role]);
    } catch (err) {
      setError(err.response?.data?.message || "Sign up failed");
    }
  };

  return (
    <div className="card max-w-md mx-auto">
      <h1 className="text-3xl font-bold">Create an account</h1>
      <p className="mt-1 mb-6 text-muted">Join the CraftAble community.</p>

      {error && (
        <p role="alert" className="alert-error mb-4">
          {error}
        </p>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <fieldset>
          <legend className="label">I want to</legend>
          <div className="grid grid-cols-2 gap-3">
            {roles.map((r) => (
              <label
                key={r.value}
                className={`cursor-pointer rounded-xl border-2 p-3 has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-clay ${
                  form.role === r.value ? "border-clay bg-clay-soft" : "border-line hover:border-clay/50"
                }`}
              >
                <input
                  type="radio"
                  name="role"
                  value={r.value}
                  checked={form.role === r.value}
                  onChange={handleChange}
                  className="sr-only"
                />
                <span className="block font-semibold">{r.title}</span>
                <span className="block text-sm text-muted">{r.text}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div>
          <label htmlFor="fullName" className="label">Full name</label>
          <input
            id="fullName"
            name="fullName"
            value={form.fullName}
            onChange={handleChange}
            required
            className="input"
          />
        </div>

        <div>
          <label htmlFor="email" className="label">Email</label>
          <input
            id="email"
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            required
            className="input"
          />
        </div>

        <div>
          <label htmlFor="password" className="label">Password</label>
          <input
            id="password"
            name="password"
            type="password"
            value={form.password}
            onChange={handleChange}
            minLength={6}
            required
            aria-describedby="password-hint"
            className="input"
          />
          <p id="password-hint" className="mt-1 text-xs text-muted">At least 6 characters.</p>
        </div>

        <button type="submit" className="btn btn-primary w-full">
          Sign up
        </button>
      </form>

      <p className="mt-6 text-center text-muted">
        Already have an account? <Link to="/login" className="link">Login</Link>
      </p>
    </div>
  );
};

export default Signup;
