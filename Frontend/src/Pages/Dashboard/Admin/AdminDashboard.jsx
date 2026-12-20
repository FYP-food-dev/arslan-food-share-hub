import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../../services/api';

const AdminDashboard = () => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    const fetchStats = async () => {
        try {
            setLoading(true);
            const res = await api.get('admin/stats/');
            setStats(res.data);
        } catch (error) {
            console.error("Error fetching stats", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStats();
    }, []);

    const quickApproveRider = async (riderId) => {
        try {
            await api.patch(`admin/riders/${riderId}/status/`, { status: 'APPROVED' });
            fetchStats();
        } catch (error) {
            alert(error.response?.data?.error || "Approval failed");
        }
    };

    if (loading || !stats) {
        return <div className="text-center mt-20 text-xl text-gray-600">Loading Dashboard...</div>;
    }

    const getStatusBadge = (status) => {
        const s = (status || '').toLowerCase();
        if (['available', 'approved', 'delivered', 'completed'].includes(s))
            return 'bg-green-100 text-green-700';
        if (['claimed', 'pending', 'unassigned'].includes(s))
            return 'bg-orange-100 text-orange-700';
        if (['rejected', 'cancelled'].includes(s))
            return 'bg-red-100 text-red-700';
        return 'bg-blue-100 text-blue-700';
    };

    return (
        <div className="min-h-screen bg-gray-50 p-6 md:p-8 space-y-8">
            {/* Header */}
            <div className="flex flex-wrap justify-between items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-800">Admin Overview</h1>
                    <p className="text-sm text-gray-500">
                        Complete real-time snapshot of Food Donation Lahore platform.
                    </p>
                </div>
                <button
                    onClick={fetchStats}
                    className="bg-white border border-gray-300 hover:border-green-500 text-gray-700 font-semibold px-4 py-2 rounded-lg shadow-sm text-sm transition"
                >
                    Refresh Data
                </button>
            </div>

            {/* 1. Main Role Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                <Link to="/admin/users" className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition">
                    <p className="text-gray-500 text-sm font-semibold">Total Donors</p>
                    <h2 className="text-4xl font-bold text-gray-800 mt-2">{stats.total_donors}</h2>
                </Link>

                <Link to="/admin/users" className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition">
                    <p className="text-gray-500 text-sm font-semibold">Total Receivers</p>
                    <h2 className="text-4xl font-bold text-gray-800 mt-2">{stats.total_receivers}</h2>
                </Link>

                <Link to="/admin/riders" className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition">
                    <p className="text-gray-500 text-sm font-semibold">Active Riders</p>
                    <h2 className="text-4xl font-bold text-green-600 mt-2">{stats.active_riders}</h2>
                </Link>

                <Link to="/admin/riders" className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition">
                    <p className="text-gray-500 text-sm font-semibold">Pending Riders</p>
                    <h2 className="text-4xl font-bold text-orange-500 mt-2">{stats.pending_riders}</h2>
                </Link>
            </div>

            {/* 2. System & Operations Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
                <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                    <p className="text-xs text-gray-500 font-semibold uppercase">Total Users</p>
                    <p className="text-2xl font-bold text-gray-800 mt-1">{stats.total_users}</p>
                    <p className="text-xs text-gray-400 mt-1">
                        Active: {stats.active_users} | Blocked: {stats.blocked_users}
                    </p>
                </div>

                <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                    <p className="text-xs text-gray-500 font-semibold uppercase">Food Listings</p>
                    <p className="text-2xl font-bold text-gray-800 mt-1">{stats.total_listings}</p>
                    <p className="text-xs text-gray-400 mt-1">
                        Available: {stats.available_listings}
                    </p>
                </div>

                <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                    <p className="text-xs text-gray-500 font-semibold uppercase">Claims / Donations</p>
                    <p className="text-2xl font-bold text-blue-600 mt-1">{stats.total_donations}</p>
                    <p className="text-xs text-gray-400 mt-1">Total claimed records</p>
                </div>

                <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                    <p className="text-xs text-gray-500 font-semibold uppercase">Total Deliveries</p>
                    <p className="text-2xl font-bold text-gray-800 mt-1">{stats.total_deliveries}</p>
                    <p className="text-xs text-gray-400 mt-1">
                        Completed: {stats.completed_deliveries}
                    </p>
                </div>

                <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                    <p className="text-xs text-gray-500 font-semibold uppercase">Feedback</p>
                    <p className="text-2xl font-bold text-green-600 mt-1">{stats.avg_rating} ★</p>
                    <p className="text-xs text-gray-400 mt-1">
                        Total: {stats.total_feedbacks}
                    </p>
                </div>

                <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                    <p className="text-xs text-gray-500 font-semibold uppercase">Contact Queries</p>
                    <p className="text-2xl font-bold text-orange-600 mt-1">{stats.unresolved_contacts}</p>
                    <p className="text-xs text-gray-400 mt-1">
                        Total: {stats.total_contacts}
                    </p>
                </div>
            </div>

            {/* 3. Recent Activity Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Recent Riders */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-lg font-bold text-gray-800">Recent Riders</h3>
                        <Link to="/admin/riders" className="text-sm font-semibold text-green-600 hover:underline">
                            Manage All →
                        </Link>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead>
                                <tr className="border-b text-gray-500">
                                    <th className="pb-2">Rider</th>
                                    <th className="pb-2">Vehicle</th>
                                    <th className="pb-2">Status</th>
                                    <th className="pb-2">Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {stats.recent_riders.length === 0 ? (
                                    <tr>
                                        <td colSpan="4" className="py-4 text-center text-gray-400">
                                            No riders yet.
                                        </td>
                                    </tr>
                                ) : (
                                    stats.recent_riders.map((r) => (
                                        <tr key={r.id} className="border-b last:border-0">
                                            <td className="py-2.5 font-semibold text-gray-800">
                                                {r.username}
                                                <div className="text-xs text-gray-400 font-normal">{r.email}</div>
                                            </td>
                                            <td className="py-2.5 text-gray-600">
                                                {r.vehicle_type} ({r.vehicle_number})
                                            </td>
                                            <td className="py-2.5">
                                                <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${getStatusBadge(r.status)}`}>
                                                    {r.status}
                                                </span>
                                            </td>
                                            <td className="py-2.5">
                                                {r.status === 'PENDING' ? (
                                                    <button
                                                        onClick={() => quickApproveRider(r.id)}
                                                        className="text-green-600 hover:underline font-semibold text-xs"
                                                    >
                                                        Approve
                                                    </button>
                                                ) : (
                                                    <span className="text-xs text-gray-400">—</span>
                                                )}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Recent Listings */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-lg font-bold text-gray-800">Recent Food Listings</h3>
                        <Link to="/admin/listings" className="text-sm font-semibold text-green-600 hover:underline">
                            View All →
                        </Link>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead>
                                <tr className="border-b text-gray-500">
                                    <th className="pb-2">Food</th>
                                    <th className="pb-2">Qty</th>
                                    <th className="pb-2">Donor</th>
                                    <th className="pb-2">Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {stats.recent_listings.length === 0 ? (
                                    <tr>
                                        <td colSpan="4" className="py-4 text-center text-gray-400">
                                            No listings yet.
                                        </td>
                                    </tr>
                                ) : (
                                    stats.recent_listings.map((l) => (
                                        <tr key={l.id} className="border-b last:border-0">
                                            <td className="py-2.5">
                                                <div className="font-semibold text-gray-800">{l.food_name}</div>
                                                <div className="text-xs text-gray-400">{l.food_type}</div>
                                            </td>
                                            <td className="py-2.5 text-gray-600">
                                                {l.quantity} {l.quantity_unit}
                                            </td>
                                            <td className="py-2.5 text-gray-600">{l.donor}</td>
                                            <td className="py-2.5">
                                                <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${getStatusBadge(l.status)}`}>
                                                    {l.status}
                                                </span>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Recent Deliveries */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-lg font-bold text-gray-800">Recent Deliveries</h3>
                        <Link to="/admin/deliveries" className="text-sm font-semibold text-green-600 hover:underline">
                            View All →
                        </Link>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead>
                                <tr className="border-b text-gray-500">
                                    <th className="pb-2">Food</th>
                                    <th className="pb-2">Receiver</th>
                                    <th className="pb-2">Rider</th>
                                    <th className="pb-2">Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {stats.recent_deliveries.length === 0 ? (
                                    <tr>
                                        <td colSpan="4" className="py-4 text-center text-gray-400">
                                            No deliveries yet.
                                        </td>
                                    </tr>
                                ) : (
                                    stats.recent_deliveries.map((d) => (
                                        <tr key={d.id} className="border-b last:border-0">
                                            <td className="py-2.5 font-semibold text-gray-800">{d.food_item}</td>
                                            <td className="py-2.5 text-gray-600">{d.receiver}</td>
                                            <td className="py-2.5 text-gray-600">{d.rider}</td>
                                            <td className="py-2.5">
                                                <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${getStatusBadge(d.status)}`}>
                                                    {d.status}
                                                </span>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Recent Contact Messages */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                    <h3 className="text-lg font-bold text-gray-800 mb-4">Recent Contact Messages</h3>
                    <div className="space-y-3">
                        {stats.recent_contacts.length === 0 ? (
                            <p className="text-sm text-gray-400 text-center py-4">No contact messages.</p>
                        ) : (
                            stats.recent_contacts.map((c) => (
                                <div key={c.id} className="border border-gray-100 rounded-lg p-3 bg-gray-50 text-sm">
                                    <div className="flex justify-between items-start gap-2">
                                        <div>
                                            <span className="font-bold text-gray-800">{c.name}</span>{' '}
                                            <span className="text-xs text-gray-500">({c.email})</span>
                                        </div>
                                        <span className={`px-2 py-0.5 rounded text-xs font-bold ${c.is_resolved ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
                                            {c.is_resolved ? 'Resolved' : 'Open'}
                                        </span>
                                    </div>
                                    <p className="text-xs font-semibold text-green-700 mt-1">
                                        [{c.category}] {c.subject}
                                    </p>
                                    <p className="text-xs text-gray-400 mt-0.5">{c.created_at}</p>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;