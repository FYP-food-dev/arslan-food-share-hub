import React, { useContext, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../../../context/AuthProvider";
import NotificationBell from "../../../components/notifications/NotificationBell";
import { api } from "../../../services/api";
import { GetProfile } from "../../../services/profileservice";

const ReceiverDashboard = () => {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();

    // Dynamic profile picture
    const [avatarUrl, setAvatarUrl] = useState(
        () => localStorage.getItem("profile_picture") || ""
    );

    const [claims, setClaims] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchClaims = async () => {
        try {
            setLoading(true);
            let res;
            try {
                res = await api.get("donations/my-claims/");
            } catch {
                try {
                    res = await api.get("donations/my-donations/");
                } catch {
                    res = await api.get("donations/");
                }
            }
            const data = Array.isArray(res.data) ? res.data : res.data?.results || [];
            setClaims(data);
        } catch (error) {
            console.error("Error fetching receiver claims:", error);
            setClaims([]);
        } finally {
            setLoading(false);
        }
    };

    const loadProfileImage = async () => {
        try {
            const res = await GetProfile();
            const pic = res?.data?.profile?.profile_picture;
            if (pic) {
                setAvatarUrl(pic);
                localStorage.setItem("profile_picture", pic);
            }
        } catch (err) {
            console.error("Receiver profile image fetch error:", err);
        }
    };

    useEffect(() => {
        fetchClaims();
        loadProfileImage();

        const handler = () => loadProfileImage();
        window.addEventListener("profile-updated", handler);
        return () => window.removeEventListener("profile-updated", handler);
    }, []);

    const totalClaims = claims.length;
    const claimedCount = claims.filter(
        (item) => (item.status || "").toLowerCase() === "claimed"
    ).length;
    const completedCount = claims.filter(
        (item) => (item.status || "").toLowerCase() === "completed"
    ).length;
    const cancelledCount = claims.filter(
        (item) => (item.status || "").toLowerCase() === "cancelled"
    ).length;

    const recentClaims = [...claims].reverse().slice(0, 5);

    const handleLogout = () => {
        if (logout) logout();
        localStorage.removeItem("profile_picture");
        navigate("/");
    };

    const getStatusBadge = (status) => {
        const s = (status || "").toLowerCase();
        if (s === "completed" || s === "delivered")
            return "bg-blue-50 text-blue-700 border-blue-200";
        if (s === "claimed" || s === "assigned")
            return "bg-amber-50 text-amber-700 border-amber-200";
        if (s === "cancelled" || s === "rejected")
            return "bg-red-50 text-red-700 border-red-200";
        if (s === "available")
            return "bg-emerald-50 text-emerald-700 border-emerald-200";
        return "bg-slate-50 text-slate-600 border-slate-200";
    };

    return (
        <div className="min-h-screen bg-[#f8fafc] text-slate-900 font-sans">
            
            {/* 1. Top Bar */}
            <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <Link to="/" className="flex items-center gap-2.5">
                            <img
                                src="/logo.jpeg"
                                alt="Food Donation Logo"
                                className="h-11 w-11 object-contain rounded-xl shadow-sm"
                            />
                            <div className="leading-tight">
                                <span className="font-semibold text-slate-900 text-sm block">
                                    Food Donation
                                </span>
                                <span className="text-[11px] text-slate-500 block">
                                    Receiver Portal
                                </span>
                            </div>
                        </Link>
                    </div>

                    <div className="flex items-center gap-4">
                        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
                            <Link to="/receiver" className="text-slate-900 font-semibold">
                                Overview
                            </Link>
                            <Link to="/receiver/available-food" className="hover:text-slate-900 transition">
                                Available Food
                            </Link>
                            <Link to="/receiver/my-donations" className="hover:text-slate-900 transition">
                                My Claims
                            </Link>
                            <Link to="/profile" className="hover:text-slate-900 transition">
                                Profile
                            </Link>
                        </nav>

                        <div className="h-5 w-px bg-slate-200 hidden md:block" />

                        <NotificationBell />

                        {/* Dynamic Profile Picture / Initial */}
                        <div className="flex items-center gap-2.5 pl-2">
                            {avatarUrl ? (
                                <img
                                    src={avatarUrl}
                                    alt={user?.username || "Receiver"}
                                    className="h-8 w-8 rounded-full object-cover border border-slate-200"
                                />
                            ) : (
                                <div className="h-8 w-8 rounded-full bg-slate-100 border border-slate-200 text-slate-700 font-semibold text-xs flex items-center justify-center">
                                    {(user?.username || "R").charAt(0).toUpperCase()}
                                </div>
                            )}
                            <div className="hidden sm:block text-left leading-tight">
                                <p className="text-xs font-semibold text-slate-800">
                                    {user?.username || "Receiver"}
                                </p>
                                <p className="text-[11px] text-slate-500">
                                    {user?.email || "Verified Account"}
                                </p>
                            </div>
                        </div>

                        <button
                            onClick={handleLogout}
                            className="ml-2 px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-red-600 border border-slate-200 hover:border-red-200 rounded-md bg-white hover:bg-red-50 transition"
                        >
                            Sign out
                        </button>
                    </div>
                </div>
            </header>

            {/* 2. Main Workspace */}
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
                
                {/* Page Title Row */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-semibold text-slate-900 tracking-tight">
                            Welcome back, {user?.username || "Receiver"}
                        </h1>
                        <p className="text-sm text-slate-500 mt-1">
                            Browse surplus meals available nearby and track your claimed food history.
                        </p>
                    </div>

                    <Link
                        to="/receiver/available-food"
                        className="inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium px-4 py-2.5 rounded-md shadow-sm transition shrink-0"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                        Browse Available Food
                    </Link>
                </div>

                {/* KPI Metrics Row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-medium text-slate-500 uppercase tracking-wide">
                                Total Claims
                            </span>
                            <span className="h-2 w-2 rounded-full bg-slate-400" />
                        </div>
                        <p className="text-3xl font-semibold text-slate-900 mt-2 tabular-nums">
                            {loading ? "—" : totalClaims}
                        </p>
                        <p className="text-xs text-slate-500 mt-1">All claimed food records</p>
                    </div>

                    <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-medium text-slate-500 uppercase tracking-wide">
                                In Progress
                            </span>
                            <span className="h-2 w-2 rounded-full bg-amber-500" />
                        </div>
                        <p className="text-3xl font-semibold text-slate-900 mt-2 tabular-nums">
                            {loading ? "—" : claimedCount}
                        </p>
                        <p className="text-xs text-slate-500 mt-1">Awaiting pickup or delivery</p>
                    </div>

                    <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-medium text-slate-500 uppercase tracking-wide">
                                Completed
                            </span>
                            <span className="h-2 w-2 rounded-full bg-blue-500" />
                        </div>
                        <p className="text-3xl font-semibold text-slate-900 mt-2 tabular-nums">
                            {loading ? "—" : completedCount}
                        </p>
                        <p className="text-xs text-slate-500 mt-1">Successfully received meals</p>
                    </div>

                    <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-medium text-slate-500 uppercase tracking-wide">
                                Cancelled
                            </span>
                            <span className="h-2 w-2 rounded-full bg-red-400" />
                        </div>
                        <p className="text-3xl font-semibold text-slate-900 mt-2 tabular-nums">
                            {loading ? "—" : cancelledCount}
                        </p>
                        <p className="text-xs text-slate-500 mt-1">Unfulfilled or cancelled claims</p>
                    </div>
                </div>

                {/* Quick Navigation Tiles */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Link
                        to="/receiver/available-food"
                        className="bg-white p-4 rounded-lg border border-slate-200 hover:border-emerald-500 hover:shadow-sm transition flex items-start gap-3.5 group"
                    >
                        <div className="h-10 w-10 rounded-md bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 border border-emerald-100">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                            </svg>
                        </div>
                        <div>
                            <h3 className="text-sm font-semibold text-slate-900 group-hover:text-emerald-700">
                                Available Food
                            </h3>
                            <p className="text-xs text-slate-500 mt-0.5">
                                Explore fresh surplus meals open for claiming near you.
                            </p>
                        </div>
                    </Link>

                    <Link
                        to="/receiver/my-donations"
                        className="bg-white p-4 rounded-lg border border-slate-200 hover:border-slate-400 hover:shadow-sm transition flex items-start gap-3.5 group"
                    >
                        <div className="h-10 w-10 rounded-md bg-slate-100 text-slate-700 flex items-center justify-center shrink-0 border border-slate-200">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                            </svg>
                        </div>
                        <div>
                            <h3 className="text-sm font-semibold text-slate-900">
                                My Claims History
                            </h3>
                            <p className="text-xs text-slate-500 mt-0.5">
                                Track active claims, completed pickups, and give feedback.
                            </p>
                        </div>
                    </Link>

                    <Link
                        to="/profile"
                        className="bg-white p-4 rounded-lg border border-slate-200 hover:border-slate-400 hover:shadow-sm transition flex items-start gap-3.5 group"
                    >
                        <div className="h-10 w-10 rounded-md bg-slate-100 text-slate-700 flex items-center justify-center shrink-0 border border-slate-200">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                            </svg>
                        </div>
                        <div>
                            <h3 className="text-sm font-semibold text-slate-900">
                                Receiver Profile
                            </h3>
                            <p className="text-xs text-slate-500 mt-0.5">
                                Keep your contact details and delivery address up to date.
                            </p>
                        </div>
                    </Link>
                </div>

                {/* Recent Claims Table */}
                <div className="bg-white rounded-lg border border-slate-200 shadow-[0_1px_2px_rgba(0,0,0,0.02)] overflow-hidden">
                    <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                        <div>
                            <h2 className="text-base font-semibold text-slate-900">
                                Recent Claims
                            </h2>
                            <p className="text-xs text-slate-500">
                                Latest food donations claimed by your account
                            </p>
                        </div>
                        <Link
                            to="/receiver/my-donations"
                            className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 hover:underline"
                        >
                            View all claims →
                        </Link>
                    </div>

                    {loading ? (
                        <div className="p-8 text-center text-sm text-slate-400">
                            Loading your claims...
                        </div>
                    ) : recentClaims.length === 0 ? (
                        <div className="p-10 text-center">
                            <div className="mx-auto h-12 w-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 mb-3">
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                                </svg>
                            </div>
                            <p className="text-sm font-medium text-slate-700">No claims yet</p>
                            <p className="text-xs text-slate-500 mt-1">
                                Browse available food to claim your first meal.
                            </p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                        <th className="py-3 px-6">Food Item</th>
                                        <th className="py-3 px-6">Quantity</th>
                                        <th className="py-3 px-6">Donor</th>
                                        <th className="py-3 px-6">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-200 text-sm">
                                    {recentClaims.map((item) => {
                                        const foodName =
                                            item.food_name ||
                                            item.food?.food_name ||
                                            item.food_type ||
                                            "Food Item";
                                        const foodType =
                                            item.food?.food_type || item.food_type || "Surplus Food";
                                        const donorName =
                                            item.donor_username ||
                                            (typeof item.donor === "string" ? item.donor : item.donor?.username) ||
                                            item.food?.donor_username ||
                                            "—";

                                        return (
                                            <tr key={item.id} className="hover:bg-slate-50/70 transition">
                                                <td className="py-3.5 px-6">
                                                    <div className="font-medium text-slate-900">
                                                        {foodName}
                                                    </div>
                                                    <div className="text-xs text-slate-500">
                                                        {foodType}
                                                    </div>
                                                </td>
                                                <td className="py-3.5 px-6 text-slate-700 tabular-nums">
                                                    {item.quantity} {item.quantity_unit || ""}
                                                </td>
                                                <td className="py-3.5 px-6 text-slate-600">
                                                    {donorName}
                                                </td>
                                                <td className="py-3.5 px-6">
                                                    <span
                                                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize border ${getStatusBadge(
                                                            item.status
                                                        )}`}
                                                    >
                                                        {item.status || "claimed"}
                                                    </span>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

            </main>
        </div>
    );
};

export default ReceiverDashboard;