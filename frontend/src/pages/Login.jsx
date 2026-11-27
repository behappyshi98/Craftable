import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";
import { roleHome } from "../utils/roleHome";

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const user = await login(email, password);
      navigate(roleHome[user.role]);
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
    }
  };

  return (
    <div className="card max-w-md mx-auto">
      <h1 className="text-3xl font-bold">Welcome back</h1>
      <p className="mt-1 mb-6 text-muted">Log in to your CraftAble account.</p>

      {error && (
        <p role="alert" className="alert-error mb-4">
          {error}
        </p>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="email" className="label">Email</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="input"
          />
        </div>

        <div>
          <label htmlFor="password" className="label">Password</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="input"
          />
        </div>

        <button type="submit" className="btn btn-primary w-full">
          Login
        </button>
      </form>

      <p className="mt-6 text-center text-muted">
        No account? <Link to="/signup" className="link">Sign up</Link>
      </p>
    </div>
  );
};

export default Login;
