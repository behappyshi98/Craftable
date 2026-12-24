import { useEffect, useState } from "react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import Alert from "../components/Alert";
import SellerLayout from "../components/SellerLayout";

const Profile = () => {
  const { user, setUser } = useAuth();

  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({ fullName: "", phone: "", address: "", city: "" });
  const [message, setMessage] = useState({ type: "", text: "" });

  const [passwords, setPasswords] = useState({ currentPassword: "", newPassword: "" });
  const [passwordMessage, setPasswordMessage] = useState({ type: "", text: "" });

  useEffect(() => {
    api.get("/profile").then((res) => {
      const p = res.data.profile;
      setProfile(p);
      setForm({
        fullName: p.full_name,
        phone: p.phone || "",
        address: p.address || "",
        city: p.city || "",
      });
    });
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handlePasswordChange = (e) => {
    setPasswords({ ...passwords, [e.target.name]: e.target.value });
  };

  const saveProfile = async (e) => {
    e.preventDefault();
    setMessage({ type: "", text: "" });

    try {
      const res = await api.put("/profile", form);
      setProfile(res.data.profile);
      setUser(res.data.profile); // so the new name shows everywhere
      setMessage({ type: "success", text: "Profile saved" });
    } catch (err) {
      setMessage({ type: "error", text: err.response?.data?.message || "Could not save profile" });
    }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    setPasswordMessage({ type: "", text: "" });

    try {
      await api.put("/profile/password", passwords);
      setPasswords({ currentPassword: "", newPassword: "" });
      setPasswordMessage({ type: "success", text: "Password changed" });
    } catch (err) {
      setPasswordMessage({
        type: "error",
        text: err.response?.data?.message || "Could not change password",
      });
    }
  };

  if (!profile) {
    return <p className="text-center text-muted">Loading profile...</p>;
  }

  const initials = profile.full_name
    .split(" ")
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const content = (
    <div className="space-y-8">
      {/* Header */}
      <section className="card flex flex-col sm:flex-row items-center gap-6">
        <div
          aria-hidden="true"
          className="flex h-20 w-20 items-center justify-center rounded-full bg-clay text-2xl font-bold text-white"
        >
          {initials}
        </div>
        <div className="text-center sm:text-left">
          <h1 className="text-3xl font-bold">{profile.full_name}</h1>
          <p className="text-muted">{profile.email}</p>
          <div className="mt-2 flex flex-wrap justify-center sm:justify-start gap-2 text-sm">
            <span className="rounded-full bg-teal-soft px-3 py-1 font-semibold capitalize text-teal">
              {profile.role}
            </span>
            <span className="rounded-full bg-clay-soft px-3 py-1 text-clay-dark">
              Member since {new Date(profile.created_at).toLocaleDateString()}
            </span>
          </div>
        </div>
      </section>

      <div className="grid gap-8 lg:grid-cols-5">
        {/* Personal details */}
        <section className="card lg:col-span-3" aria-labelledby="details-heading">
          <h2 id="details-heading" className="text-xl font-bold mb-5">Personal details</h2>

          <Alert
            type={message.type || "success"}
            message={message.text}
            onClose={() => setMessage({ type: "", text: "" })}
            className="mb-4"
          />

          <form onSubmit={saveProfile} className="space-y-4">
            <div>
              <label htmlFor="fullName" className="label">Full name</label>
              <input id="fullName" name="fullName" value={form.fullName} onChange={handleChange} required className="input" />
            </div>

            <div>
              <label htmlFor="email" className="label">Email</label>
              <input id="email" value={profile.email} disabled className="input" />
              <p className="mt-1 text-xs text-muted">Email cannot be changed.</p>
            </div>

            <div>
              <label htmlFor="phone" className="label">Phone</label>
              <input id="phone" name="phone" type="tel" value={form.phone} onChange={handleChange} placeholder="07X XXX XXXX" className="input" />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label htmlFor="address" className="label">Address</label>
                <input id="address" name="address" value={form.address} onChange={handleChange} className="input" />
              </div>
              <div>
                <label htmlFor="city" className="label">City</label>
                <input id="city" name="city" value={form.city} onChange={handleChange} className="input" />
              </div>
            </div>

            <button type="submit" className="btn btn-primary">Save changes</button>
          </form>
        </section>

        {/* Change password */}
        <section className="card lg:col-span-2 self-start" aria-labelledby="password-heading">
          <h2 id="password-heading" className="text-xl font-bold mb-5">Change password</h2>

          <Alert
            type={passwordMessage.type || "success"}
            message={passwordMessage.text}
            onClose={() => setPasswordMessage({ type: "", text: "" })}
            className="mb-4"
          />

          <form onSubmit={changePassword} className="space-y-4">
            <div>
              <label htmlFor="currentPassword" className="label">Current password</label>
              <input
                id="currentPassword"
                name="currentPassword"
                type="password"
                value={passwords.currentPassword}
                onChange={handlePasswordChange}
                required
                className="input"
              />
            </div>

            <div>
              <label htmlFor="newPassword" className="label">New password</label>
              <input
                id="newPassword"
                name="newPassword"
                type="password"
                value={passwords.newPassword}
                onChange={handlePasswordChange}
                minLength={6}
                required
                className="input"
              />
              <p className="mt-1 text-xs text-muted">At least 6 characters.</p>
            </div>

            <button type="submit" className="btn btn-outline w-full">Update password</button>
          </form>
        </section>
      </div>
    </div>
  );

  return user?.role === "seller" ? <SellerLayout>{content}</SellerLayout> : content;
};

export default Profile;
