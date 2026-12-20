import React, { useEffect, useState } from 'react';
import { api } from '../../../services/api';

const toDatetimeLocal = (isoString) => {
    if (!isoString) return '';
    const d = new Date(isoString);
    if (isNaN(d.getTime())) return '';
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

const STATUS_OPTIONS = ['UnAssigned', 'Assigned', 'PickedUp', 'InTransit', 'Delivered', 'Completed', 'Cancelled'];

const AdminDeliveries = () => {
    const [deliveries, setDeliveries] = useState([]);
    const [donationsList, setDonationsList] = useState([]);
    const [ridersList, setRidersList] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState('ALL');

    // Modal State
    const [showModal, setShowModal] = useState(false);
    const [editingDelivery, setEditingDelivery] = useState(null);
    const [formData, setFormData] = useState({
        donation: '',
        rider: '',
        status: 'UnAssigned',
        delivery_time: '',
        cancellation_reason: '',
        food_location: '',
    });
    const [formError, setFormError] = useState('');
    const [saving, setSaving] = useState(false);

    const fetchDeliveries = async () => {
        try {
            setLoading(true);
            const res = await api.get('admin/deliveries/');
            setDeliveries(res.data);
        } catch (error) {
            console.error("Error fetching deliveries", error);
        } finally {
            setLoading(false);
        }
    };

    const fetchMeta = async () => {
        try {
            const res = await api.get('admin/deliveries/meta/');
            setDonationsList(res.data.donations || []);
            setRidersList(res.data.riders || []);
        } catch (error) {
            console.error("Error fetching delivery meta", error);
        }
    };

    useEffect(() => {
        fetchDeliveries();
        fetchMeta();
    }, []);

    const openAddModal = () => {
        setEditingDelivery(null);
        setFormData({
            donation: '',
            rider: '',
            status: 'UnAssigned',
            delivery_time: '',
            cancellation_reason: '',
            food_location: '',
        });
        setFormError('');
        setShowModal(true);
    };

    const openEditModal = (d) => {
        setEditingDelivery(d);
        setFormData({
            donation: d.donation_id || '',
            rider: d.rider_id || '',
            status: d.status || 'UnAssigned',
            delivery_time: toDatetimeLocal(d.delivery_time),
            cancellation_reason: d.cancellation_reason || '',
            food_location: d.food_location || '',
        });
        setFormError('');
        setShowModal(true);
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setFormError('');
        setSaving(true);

        const payload = {
            donation: formData.donation,
            rider: formData.rider || null,
            status: formData.status,
            delivery_time: formData.delivery_time || null,
            cancellation_reason: formData.cancellation_reason,
            food_location: formData.food_location,
        };

        try {
            if (editingDelivery) {
                await api.patch(`admin/deliveries/${editingDelivery.id}/update/`, payload);
            } else {
                await api.post('admin/deliveries/create/', payload);
            }
            setShowModal(false);
            fetchDeliveries();
        } catch (error) {
            const err = error.response?.data;
            setFormError(
                err?.error ||
                (typeof err === 'object' ? Object.values(err).flat().join(' ') : 'Failed to save delivery.')
            );
        } finally {
            setSaving(false);
        }
    };

    const handleQuickStatus = async (id, newStatus) => {
        try {
            await api.patch(`admin/deliveries/${id}/update/`, { status: newStatus });
            fetchDeliveries();
        } catch (error) {
            alert(error.response?.data?.error || "Failed to update status");
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Kya aap waqai yeh delivery record delete karna chahte hain?")) return;
        try {
            await api.delete(`admin/deliveries/${id}/delete/`);
            fetchDeliveries();
        } catch (error) {
            alert(error.response?.data?.error || "Delete failed");
        }
    };

    const filteredDeliveries = deliveries.filter((d) => {
        const term = searchTerm.toLowerCase();
        const matchesSearch =
            (d.food_item || '').toLowerCase().includes(term) ||
            (d.receiver || '').toLowerCase().includes(term) ||
            (d.rider || '').toLowerCase().includes(term) ||
            (d.food_location || '').toLowerCase().includes(term);

        const matchesStatus =
            filterStatus === 'ALL' ||
            (d.status || '').toLowerCase() === filterStatus.toLowerCase();

        return matchesSearch && matchesStatus;
    });

    const getStatusBadge = (status) => {
        const s = (status || '').toLowerCase();
        if (s === 'delivered' || s === 'completed') return 'bg-green-100 text-green-700';
        if (s === 'cancelled') return 'bg-red-100 text-red-700';
        if (s === 'assigned' || s === 'pickedup' || s === 'intransit')
            return 'bg-blue-100 text-blue-700';
        return 'bg-yellow-100 text-yellow-700';
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex flex-wrap justify-between items-center gap-4">
                <div>
                    <h2 className="text-xl font-bold text-gray-800">All Deliveries</h2>
                    <p className="text-sm text-gray-500">
                        Assign riders, track delivery status, and manage pickup locations.
                    </p>
                </div>
                <button
                    onClick={openAddModal}
                    className="bg-gray-800 hover:bg-gray-900 text-white font-semibold px-5 py-2.5 rounded-lg shadow-sm transition"
                >
                    + ADD DELIVERY
                </button>
            </div>

            {/* Filters & Search */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 flex flex-wrap justify-between items-center gap-4">
                <div className="flex flex-wrap gap-2">
                    {['ALL', 'UnAssigned', 'Assigned', 'Delivered', 'Cancelled'].map((st) => (
                        <button
                            key={st}
                            onClick={() => setFilterStatus(st)}
                            className={`px-4 py-1.5 rounded-full text-xs font-bold transition ${
                                filterStatus === st
                                    ? 'bg-green-500 text-white'
                                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                            }`}
                        >
                            {st.toUpperCase()} (
                            {st === 'ALL'
                                ? deliveries.length
                                : deliveries.filter(
                                      (d) => (d.status || '').toLowerCase() === st.toLowerCase()
                                  ).length}
                            )
                        </button>
                    ))}
                </div>

                <input
                    type="text"
                    placeholder="Search food, receiver, rider, location..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="border border-gray-300 rounded-lg px-4 py-2 text-sm w-full sm:w-72 focus:outline-none focus:border-green-500"
                />
            </div>

            {/* Deliveries Table */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-gray-50 text-gray-600 text-sm border-b">
                                <th className="p-3">Food Item</th>
                                <th className="p-3">Receiver</th>
                                <th className="p-3">Rider</th>
                                <th className="p-3">Delivery Time / Location</th>
                                <th className="p-3">Status</th>
                                <th className="p-3">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan="6" className="p-6 text-center text-gray-500">
                                        Loading deliveries...
                                    </td>
                                </tr>
                            ) : filteredDeliveries.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="p-6 text-center text-gray-500">
                                        No deliveries found.
                                    </td>
                                </tr>
                            ) : (
                                filteredDeliveries.map((d) => (
                                    <tr key={d.id} className="border-b hover:bg-gray-50 transition text-sm">
                                        <td className="p-3">
                                            <div className="font-semibold text-gray-800">{d.food_item}</div>
                                            <div className="text-xs text-gray-500">
                                                {d.food_type} • Donor: {d.donor}
                                            </div>
                                        </td>
                                        <td className="p-3">
                                            <div className="text-gray-800 font-medium">{d.receiver}</div>
                                            {d.receiver_address && (
                                                <div className="text-xs text-gray-500 truncate max-w-xs">
                                                    {d.receiver_address}
                                                </div>
                                            )}
                                        </td>
                                        <td className="p-3">
                                            {d.rider === 'Not Assigned' ? (
                                                <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-600">
                                                    Not Assigned
                                                </span>
                                            ) : (
                                                <span className="font-semibold text-blue-700">
                                                    {d.rider}
                                                </span>
                                            )}
                                        </td>
                                        <td className="p-3 text-xs text-gray-600">
                                            <div>
                                                <span className="font-semibold">Time:</span>{' '}
                                                {d.delivery_time
                                                    ? new Date(d.delivery_time).toLocaleString()
                                                    : '—'}
                                            </div>
                                            <div className="mt-0.5">
                                                <span className="font-semibold">Location:</span>{' '}
                                                {d.food_location || '—'}
                                            </div>
                                            {d.cancellation_reason && (
                                                <div className="mt-0.5 text-red-600">
                                                    <span className="font-semibold">Reason:</span>{' '}
                                                    {d.cancellation_reason}
                                                </div>
                                            )}
                                        </td>
                                        <td className="p-3">
                                            <span
                                                className={`px-3 py-1 rounded-full text-xs font-bold ${getStatusBadge(
                                                    d.status
                                                )}`}
                                            >
                                                {d.status}
                                            </span>
                                        </td>
                                        <td className="p-3">
                                            <div className="flex flex-wrap items-center gap-3">
                                                {d.status !== 'Delivered' && d.status !== 'Completed' && (
                                                    <button
                                                        onClick={() => handleQuickStatus(d.id, 'Delivered')}
                                                        className="text-green-600 hover:underline font-semibold"
                                                    >
                                                        Mark Delivered
                                                    </button>
                                                )}
                                                <button
                                                    onClick={() => openEditModal(d)}
                                                    className="text-blue-600 hover:underline font-semibold"
                                                >
                                                    Edit
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(d.id)}
                                                    className="text-red-600 hover:underline font-semibold"
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Add / Edit Delivery Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6 max-h-[90vh] overflow-y-auto">
                        <h3 className="text-xl font-bold text-gray-900 mb-4">
                            {editingDelivery ? `Edit Delivery #${editingDelivery.id}` : 'Add Delivery'}
                        </h3>

                        {formError && (
                            <div className="bg-red-50 border border-red-200 text-red-700 text-sm p-3 rounded-lg mb-4">
                                {formError}
                            </div>
                        )}

                        <form onSubmit={handleSave} className="space-y-4">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1">
                                    Donation *
                                </label>
                                <select
                                    required
                                    value={formData.donation}
                                    onChange={(e) =>
                                        setFormData({ ...formData, donation: e.target.value })
                                    }
                                    className="w-full border border-gray-300 p-2.5 rounded-lg text-sm focus:outline-none focus:border-green-500 bg-white"
                                >
                                    <option value="">---------</option>
                                    {donationsList.map((don) => (
                                        <option key={don.id} value={don.id}>
                                            {don.label}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1">
                                    Rider
                                </label>
                                <select
                                    value={formData.rider}
                                    onChange={(e) =>
                                        setFormData({ ...formData, rider: e.target.value })
                                    }
                                    className="w-full border border-gray-300 p-2.5 rounded-lg text-sm focus:outline-none focus:border-green-500 bg-white"
                                >
                                    <option value="">--------- (Unassigned)</option>
                                    {ridersList.map((r) => (
                                        <option key={r.id} value={r.id}>
                                            {r.username} — {r.vehicle}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1">
                                    Status *
                                </label>
                                <select
                                    value={formData.status}
                                    onChange={(e) =>
                                        setFormData({ ...formData, status: e.target.value })
                                    }
                                    className="w-full border border-gray-300 p-2.5 rounded-lg text-sm focus:outline-none focus:border-green-500 bg-white"
                                >
                                    {STATUS_OPTIONS.map((st) => (
                                        <option key={st} value={st}>
                                            {st}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1">
                                    Delivery Time
                                </label>
                                <input
                                    type="datetime-local"
                                    value={formData.delivery_time}
                                    onChange={(e) =>
                                        setFormData({ ...formData, delivery_time: e.target.value })
                                    }
                                    className="w-full border border-gray-300 p-2.5 rounded-lg text-sm focus:outline-none focus:border-green-500"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1">
                                    Food Location
                                </label>
                                <input
                                    type="text"
                                    placeholder="Pickup / current food location"
                                    value={formData.food_location}
                                    onChange={(e) =>
                                        setFormData({ ...formData, food_location: e.target.value })
                                    }
                                    className="w-full border border-gray-300 p-2.5 rounded-lg text-sm focus:outline-none focus:border-green-500"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1">
                                    Cancellation reason
                                </label>
                                <textarea
                                    rows="3"
                                    placeholder="Reason for cancellation (if any)"
                                    value={formData.cancellation_reason}
                                    onChange={(e) =>
                                        setFormData({
                                            ...formData,
                                            cancellation_reason: e.target.value,
                                        })
                                    }
                                    className="w-full border border-gray-300 p-2.5 rounded-lg text-sm focus:outline-none focus:border-green-500"
                                />
                            </div>

                            <div className="flex justify-end gap-3 pt-4 border-t">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 text-sm font-semibold hover:bg-gray-50"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="px-5 py-2 rounded-lg bg-green-500 hover:bg-green-600 text-white text-sm font-bold shadow disabled:opacity-60"
                                >
                                    {saving ? 'Saving...' : 'SAVE'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminDeliveries;





























// import React, { useEffect, useState } from 'react';
// import { api } from '../../../services/api';

// const AdminDeliveries = () => {
//     const [deliveries, setDeliveries] = useState([]);
//     const [loading, setLoading] = useState(true);

//     useEffect(() => {
//         const fetchDeliveries = async () => {
//             try {
//                 const res = await api.get('admin/deliveries/');
//                 setDeliveries(res.data);
//             } catch (error) {
//                 console.error("Error fetching deliveries", error);
//             } finally {
//                 setLoading(false);
//             }
//         };
//         fetchDeliveries();
//     }, []);

//     if (loading) return <div>Loading deliveries...</div>;

//     return (
//         <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
//             <h2 className="text-xl font-bold text-gray-800 mb-4">All Deliveries</h2>
//             <div className="overflow-x-auto">
//                 <table className="w-full text-left border-collapse">
//                     <thead>
//                         <tr className="bg-gray-50 text-gray-600 text-sm border-b">
//                             <th className="p-3">Food Item</th>
//                             <th className="p-3">Receiver</th>
//                             <th className="p-3">Rider</th>
//                             <th className="p-3">Status</th>
//                         </tr>
//                     </thead>
//                     <tbody>
//                         {deliveries.map((d) => (
//                             <tr key={d.id} className="border-b hover:bg-gray-50 transition">
//                                 <td className="p-3 font-semibold text-gray-800">{d.food_item}</td>
//                                 <td className="p-3 text-gray-600">{d.receiver}</td>
//                                 <td className="p-3 text-gray-600">{d.rider}</td>
//                                 <td className="p-3">
//                                     <span className={`px-3 py-1 rounded-full text-xs font-bold ${
//                                         d.status === 'COMPLETED' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
//                                     }`}>
//                                         {d.status}
//                                     </span>
//                                 </td>
//                             </tr>
//                         ))}
//                     </tbody>
//                 </table>
//                 {deliveries.length === 0 && <p className="text-center text-gray-500 mt-4">No deliveries found.</p>}
//             </div>
//         </div>
//     );
// };
// export default AdminDeliveries;