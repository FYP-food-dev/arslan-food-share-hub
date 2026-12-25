import React, { useEffect, useState } from "react";
import { api } from "../../../services/api";
import toast from "react-hot-toast";

const AdminProfile = () => {
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [profileMeta, setProfileMeta] = useState({});
    const [preview, setPreview] = useState("");

    const [formData, setFormData] = useState({
        first_name: "",
        last_name: "",
        username: "",
        email: "",
        phone: "",
        address: "",
        password: "",
        profile_picture: null,
    });

    const fetchProfile = async () => {
        try {
            setLoading(true);
            const res = await api.get("admin/profile/");
            const data = res.data;
            setProfileMeta({
                date_joined: data.date_joined,
                last_login: data.last_login,
                is_superuser: data.is_superuser,
                is_staff: data.is_staff,
            });
            setPreview(data.profile_picture || "");
            setFormData({
                first_name: data.first_name || "",
                last_name: data.last_name || "",
                username: data.username || "",
                email: data.email || "",
                phone: data.phone || "",
                address: data.address || "",
                password: "",
                profile_picture: null,
            });
        } catch (err) {
            console.error("Error fetching admin profile:", err);
            setError("Failed to load admin profile.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProfile();
    }, []);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setFormData({ ...formData, profile_picture: file });
            setPreview(URL.createObjectURL(file));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setSaving(true);

        const fd = new FormData();
        fd.append("first_name", formData.first_name);
        fd.append("last_name", formData.last_name);
        fd.append("username", formData.username);
        fd.append("email", formData.email);
        fd.append("phone", formData.phone);
        fd.append("address", formData.address);
        if (formData.password) {
            fd.append("password", formData.password);
        }
        if (formData.profile_picture) {
            fd.append("profile_picture", formData.profile_picture);
        }

        try {
            const res = await api.patch("admin/profile/", fd, {
                headers: { "Content-Type": "multipart/form-data" },
            });
            toast.success(res.data?.message || "Profile updated successfully!");
            setFormData((prev) => ({ ...prev, password: "", profile_picture: null }));

            // Header ko update karne ke liye custom event
            window.dispatchEvent(new Event("admin-profile-updated"));

            // LocalStorage user update (agar AuthProvider wahan se read karta hai)
            try {
                const storedUser = JSON.parse(localStorage.getItem("user") || "{}");
                const updatedUser = { ...storedUser, ...(res.data?.user || {}) };
                localStorage.setItem("user", JSON.stringify(updatedUser));
            } catch (e) {
                // ignore
            }
        } catch (err) {
            const errData = err.response?.data;
            const msg =
                errData?.error ||
                (typeof errData === "object" ? Object.values(errData).flat().join(" ") : "Update failed.");
            setError(msg);
            toast.error(msg);
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return <div className="p-8 text-center text-gray-500">Loading admin profile...</div>;
    }

    const fullName = `${formData.first_name || ""} ${formData.last_name || ""}`.trim();
    const displayName = fullName || formData.username || "Admin";
    const initial = displayName.charAt(0).toUpperCase();

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            {/* Header Card */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex flex-col sm:flex-row items-center gap-6">
                <div className="relative">
                    {preview ? (
                        <img
                            src={preview}
                            alt="Admin"
                            className="h-24 w-24 rounded-full object-cover border-4 border-emerald-100 shadow"
                        />
                    ) : (
                        <div className="h-24 w-24 rounded-full bg-emerald-600 text-white text-3xl font-bold flex items-center justify-center shadow">
                            {initial}
                        </div>
                    )}
                </div>
                <div className="text-center sm:text-left flex-1">
                    <h2 className="text-2xl font-bold text-gray-800">{displayName}</h2>
                    <p className="text-gray-500 text-sm">{formData.email}</p>
                    <div className="flex flex-wrap justify-center sm:justify-start gap-2 mt-2">
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-purple-100 text-purple-700">
                            Super Admin
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-green-100 text-green-700">
                            Active
                        </span>
                    </div>
                    <div className="text-xs text-gray-400 mt-2 space-y-0.5">
                        <p>Joined: {profileMeta.date_joined || "—"}</p>
                        <p>Last Login: {profileMeta.last_login || "—"}</p>
                    </div>
                </div>
            </div>

            {/* Edit Form */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                <h3 className="text-lg font-bold text-gray-800 mb-1">Edit Admin Profile</h3>
                <p className="text-xs text-gray-500 mb-6">
                    Update your personal information, profile picture or password.
                </p>

                {error && (
                    <div className="bg-red-50 border border-red-200 text-red-700 text-sm p-3 rounded-lg mb-4">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="grid sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-1">
                                First Name
                            </label>
                            <input
                                type="text"
                                name="first_name"
                                value={formData.first_name}
                                onChange={handleChange}
                                placeholder="e.g. Muhammad"
                                className="w-full border border-gray-300 p-2.5 rounded-lg text-sm focus:outline-none focus:border-emerald-500"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-1">
                                Last Name
                            </label>
                            <input
                                type="text"
                                name="last_name"
                                value={formData.last_name}
                                onChange={handleChange}
                                placeholder="e.g. Arslan"
                                className="w-full border border-gray-300 p-2.5 rounded-lg text-sm focus:outline-none focus:border-emerald-500"
                            />
                        </div>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-1">
                                Username *
                            </label>
                            <input
                                type="text"
                                name="username"
                                required
                                value={formData.username}
                                onChange={handleChange}
                                className="w-full border border-gray-300 p-2.5 rounded-lg text-sm focus:outline-none focus:border-emerald-500"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-1">
                                Email *
                            </label>
                            <input
                                type="email"
                                name="email"
                                required
                                value={formData.email}
                                onChange={handleChange}
                                className="w-full border border-gray-300 p-2.5 rounded-lg text-sm focus:outline-none focus:border-emerald-500"
                            />
                        </div>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-1">
                                Phone
                            </label>
                            <input
                                type="text"
                                name="phone"
                                value={formData.phone}
                                onChange={handleChange}
                                placeholder="03XX-XXXXXXX"
                                className="w-full border border-gray-300 p-2.5 rounded-lg text-sm focus:outline-none focus:border-emerald-500"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-1">
                                New Password (optional)
                            </label>
                            <input
                                type="password"
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                placeholder="Leave blank to keep current password"
                                className="w-full border border-gray-300 p-2.5 rounded-lg text-sm focus:outline-none focus:border-emerald-500"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1">
                            Address
                        </label>
                        <input
                            type="text"
                            name="address"
                            value={formData.address}
                            onChange={handleChange}
                            placeholder="City / Office Address"
                            className="w-full border border-gray-300 p-2.5 rounded-lg text-sm focus:outline-none focus:border-emerald-500"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1">
                            Profile Picture
                        </label>
                        <input
                            type="file"
                            accept="image/*"
                            onChange={handleImageChange}
                            className="w-full text-sm text-gray-600"
                        />
                    </div>

                    <div className="flex justify-end pt-2 border-t">
                        <button
                            type="submit"
                            disabled={saving}
                            className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-bold px-6 py-2.5 rounded-lg shadow-sm transition"
                        >
                            {saving ? "Saving..." : "Save Changes"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AdminProfile;