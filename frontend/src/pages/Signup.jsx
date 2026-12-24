import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";
import Alert from "../components/Alert";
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
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setFieldErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const validate = () => {
    const errors = {};
    if (!form.fullName.trim()) {
      errors.fullName = "Please enter your full name.";
    }
    if (!form.email.trim()) {
      errors.email = "Please enter your email address.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      errors.email = "Please enter a valid email address.";
    }
    if (form.password.length < 6) {
      errors.password = "Password must be at least 6 characters.";
    }

    setFieldErrors(errors);
    const firstKey = Object.keys(errors)[0];
    if (firstKey) {
      document.getElementById(firstKey)?.focus();
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!validate()) return;

    setSubmitting(true);
    try {
      const user = await signup(form);
      navigate(roleHome[user.role]);
    } catch (err) {
      setError(err.response?.data?.message || "Sign up failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="card max-w-md mx-auto">
      <h1 className="text-3xl font-bold">Create an account</h1>
      <p className="mt-1 mb-6 text-muted">Join the CraftAble community.</p>

      <Alert type="error" message={error} onClose={() => setError("")} className="mb-4" />

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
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
            autoComplete="name"
            value={form.fullName}
            onChange={handleChange}
            required
            aria-invalid={Boolean(fieldErrors.fullName)}
            aria-describedby={fieldErrors.fullName ? "fullName-error" : undefined}
            className="input"
          />
          {fieldErrors.fullName && (
            <p id="fullName-error" role="alert" className="field-error">
              {fieldErrors.fullName}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="email" className="label">Email</label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={handleChange}
            required
            aria-invalid={Boolean(fieldErrors.email)}
            aria-describedby={fieldErrors.email ? "email-error" : undefined}
            className="input"
          />
          {fieldErrors.email && (
            <p id="email-error" role="alert" className="field-error">
              {fieldErrors.email}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="password" className="label">Password</label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            value={form.password}
            onChange={handleChange}
            minLength={6}
            required
            aria-invalid={Boolean(fieldErrors.password)}
            aria-describedby={
              fieldErrors.password ? "password-error password-hint" : "password-hint"
            }
            className="input"
          />
          {fieldErrors.password && (
            <p id="password-error" role="alert" className="field-error">
              {fieldErrors.password}
            </p>
          )}
          <p id="password-hint" className="mt-1 text-xs text-muted">At least 6 characters.</p>
        </div>

        <button type="submit" disabled={submitting} className="btn btn-primary w-full">
          {submitting ? "Creating account..." : "Sign up"}
        </button>
      </form>

      <p className="mt-6 text-center text-muted">
        Already have an account? <Link to="/login" className="link">Login</Link>
      </p>
    </div>
  );
};

export default Signup;
