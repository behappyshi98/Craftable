import { useEffect, useState } from "react";
import api from "../api/axios";

const roleBadge = {
  admin: "bg-teal-soft text-teal",
  seller: "bg-clay-soft text-clay-dark",
  buyer: "bg-cream text-ink border border-line",
};

const AdminDashboard = () => {
  const [users, setUsers] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/admin/users")
      .then((res) => setUsers(res.data.users))
      .catch((err) => setError(err.response?.data?.message || "Could not load users"));
  }, []);

  const count = (role) => users.filter((u) => u.role === role).length;

  const stats = [
    { label: "Total users", value: users.length },
    { label: "Sellers", value: count("seller") },
    { label: "Buyers", value: count("buyer") },
  ];

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold">Admin Dashboard</h1>

      {error && <p role="alert" className="alert-error">{error}</p>}

      <section className="grid gap-4 sm:grid-cols-3" aria-label="Summary">
        {stats.map((s) => (
          <div key={s.label} className="card !p-6">
            <p className="text-sm font-medium text-muted">{s.label}</p>
            <p className="mt-1 font-display text-4xl font-bold text-clay">{s.value}</p>
          </div>
        ))}
      </section>

      <section className="card !p-0 overflow-x-auto">
        <table className="w-full text-left">
          <caption className="px-6 pt-6 pb-4 text-left font-display text-xl font-bold text-teal">
            All users
          </caption>
          <thead className="bg-teal-soft text-sm text-teal">
            <tr>
              <th scope="col" className="px-6 py-3">Name</th>
              <th scope="col" className="px-6 py-3">Email</th>
              <th scope="col" className="px-6 py-3">Role</th>
              <th scope="col" className="px-6 py-3">Joined</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.user_id} className="border-t border-line hover:bg-cream">
                <td className="px-6 py-3 font-medium">{u.full_name}</td>
                <td className="px-6 py-3 text-muted">{u.email}</td>
                <td className="px-6 py-3">
                  <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${roleBadge[u.role]}`}>
                    {u.role}
                  </span>
                </td>
                <td className="px-6 py-3 text-muted">{new Date(u.created_at).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
};

export default AdminDashboard;
