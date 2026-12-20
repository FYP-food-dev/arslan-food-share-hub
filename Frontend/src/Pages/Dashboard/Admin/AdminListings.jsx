import React, { useEffect, useState } from 'react';
import { api } from '../../../services/api';

const toDatetimeLocal = (isoString) => {
    if (!isoString) return '';
    const d = new Date(isoString);
    if (isNaN(d.getTime())) return '';
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

const AdminListings = () => {
    const [listings, setListings] = useState([]);
    const [donors, setDonors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState('ALL');

    // Modal State
    const [showModal, setShowModal] = useState(false);
    const [editingListing, setEditingListing] = useState(null);
    const [formData, setFormData] = useState({
        food_name: '',
        food_type: '',
        description: '',
        quantity: 1,
        quantity_unit: 'kg',
        address: '',
        pickup_time: '',
        expiration_date: '',
        status: 'available',
        donor: '',
        image: null,
    });
    const [existingImage, setExistingImage] = useState('');
    const [formError, setFormError] = useState('');
    const [saving, setSaving] = useState(false);

    const fetchListings = async () => {
        try {
            setLoading(true);
            const res = await api.get('admin/listings/');
            setListings(res.data);
        } catch (error) {
            console.error("Error fetching listings", error);
        } finally {
            setLoading(false);
        }
    };

    const fetchDonors = async () => {
        try {
            const res = await api.get('admin/users/');
            const donorUsers = res.data.filter((u) => (u.roles || []).includes('Donor'));
            setDonors(donorUsers);
        } catch (error) {
            console.error("Error fetching donors", error);
        }
    };

    useEffect(() => {
        fetchListings();
        fetchDonors();
    }, []);

    const openAddModal = () => {
        setEditingListing(null);
        setExistingImage('');
        setFormData({
            food_name: '',
            food_type: '',
            description: '',
            quantity: 1,
            quantity_unit: 'kg',
            address: '',
            pickup_time: '',
            expiration_date: '',
            status: 'available',
            donor: donors.length > 0 ? donors[0].id : '',
            image: null,
        });
        setFormError('');
        setShowModal(true);
    };

    const openEditModal = (item) => {
        setEditingListing(item);
        setExistingImage(item.image || '');
        setFormData({
            food_name: item.food_name || '',
            food_type: item.food_type || '',
            description: item.description || '',
            quantity: item.quantity || 1,
            quantity_unit: item.quantity_unit || 'kg',
            address: item.address || '',
            pickup_time: toDatetimeLocal(item.pickup_time),
            expiration_date: toDatetimeLocal(item.expiration_date),
            status: item.status || 'available',
            donor: item.donor_id || '',
            image: null,
        });
        setFormError('');
        setShowModal(true);
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setFormError('');
        setSaving(true);

        const fd = new FormData();
        fd.append('food_name', formData.food_name);
        fd.append('food_type', formData.food_type);
        fd.append('description', formData.description);
        fd.append('quantity', formData.quantity);
        fd.append('quantity_unit', formData.quantity_unit);
        fd.append('address', formData.address);
        fd.append('pickup_time', formData.pickup_time);
        fd.append('expiration_date', formData.expiration_date);
        fd.append('status', formData.status);
        fd.append('donor', formData.donor);
        if (formData.image) {
            fd.append('image', formData.image);
        }

        try {
            if (editingListing) {
                await api.patch(`admin/listings/${editingListing.id}/update/`, fd, {
                    headers: { 'Content-Type': 'multipart/form-data' },
                });
            } else {
                await api.post('admin/listings/create/', fd, {
                    headers: { 'Content-Type': 'multipart/form-data' },
                });
            }
            setShowModal(false);
            fetchListings();
        } catch (error) {
            const err = error.response?.data;
            setFormError(
                err?.error ||
                (typeof err === 'object' ? Object.values(err).flat().join(' ') : 'Failed to save listing.')
            );
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id, name) => {
        if (!window.confirm(`Kya aap waqai "${name}" ko delete karna chahte hain?`)) return;
        try {
            await api.delete(`admin/listings/${id}/delete/`);
            fetchListings();
        } catch (error) {
            alert(error.response?.data?.error || 'Delete failed');
        }
    };

    const filteredListings = listings.filter((item) => {
        const term = searchTerm.toLowerCase();
        const matchesSearch =
            (item.food_name || '').toLowerCase().includes(term) ||
            (item.food_type || '').toLowerCase().includes(term) ||
            (item.donor || '').toLowerCase().includes(term) ||
            (item.address || '').toLowerCase().includes(term);

        const matchesStatus = filterStatus === 'ALL' || item.status === filterStatus;
        return matchesSearch && matchesStatus;
    });

    const getStatusBadge = (status) => {
        if (status === 'available') return 'bg-green-100 text-green-700';
        if (status === 'claimed') return 'bg-orange-100 text-orange-700';
        if (status === 'completed') return 'bg-blue-100 text-blue-700';
        return 'bg-gray-100 text-gray-700';
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex flex-wrap justify-between items-center gap-4">
                <div>
                    <h2 className="text-xl font-bold text-gray-800">All Food Listings</h2>
                    <p className="text-sm text-gray-500">
                        Monitor, add, edit and manage all surplus food listings across the platform.
                    </p>
                </div>
                <button
                    onClick={openAddModal}
                    className="bg-gray-800 hover:bg-gray-900 text-white font-semibold px-5 py-2.5 rounded-lg shadow-sm transition"
                >
                    + ADD FOOD LISTING
                </button>
            </div>

            {/* Filters & Search */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 flex flex-wrap justify-between items-center gap-4">
                <div className="flex flex-wrap gap-2">
                    {['ALL', 'available', 'claimed', 'completed'].map((st) => (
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
                                ? listings.length
                                : listings.filter((i) => i.status === st).length}
                            )
                        </button>
                    ))}
                </div>

                <input
                    type="text"
                    placeholder="Search food, donor, address..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="border border-gray-300 rounded-lg px-4 py-2 text-sm w-full sm:w-72 focus:outline-none focus:border-green-500"
                />
            </div>

            {/* Table */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-gray-50 text-gray-600 text-sm border-b">
                                <th className="p-3">Food</th>
                                <th className="p-3">Quantity</th>
                                <th className="p-3">Donor</th>
                                <th className="p-3">Pickup / Expiry</th>
                                <th className="p-3">Status</th>
                                <th className="p-3">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan="6" className="p-6 text-center text-gray-500">
                                        Loading listings...
                                    </td>
                                </tr>
                            ) : filteredListings.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="p-6 text-center text-gray-500">
                                        No food listings found.
                                    </td>
                                </tr>
                            ) : (
                                filteredListings.map((item) => (
                                    <tr key={item.id} className="border-b hover:bg-gray-50 transition text-sm">
                                        <td className="p-3">
                                            <div className="flex items-center gap-3">
                                                {item.image ? (
                                                    <img
                                                        src={item.image}
                                                        alt={item.food_name}
                                                        className="h-11 w-11 rounded-lg object-cover border"
                                                    />
                                                ) : (
                                                    <div className="h-11 w-11 rounded-lg bg-gray-100 flex items-center justify-center text-xs text-gray-400 border">
                                                        No Img
                                                    </div>
                                                )}
                                                <div>
                                                    <div className="font-semibold text-gray-800">
                                                        {item.food_name}
                                                    </div>
                                                    <div className="text-xs text-gray-500">
                                                        {item.food_type}
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-3 text-gray-700 font-medium">
                                            {item.quantity} {item.quantity_unit}
                                        </td>
                                        <td className="p-3 text-gray-600">{item.donor}</td>
                                        <td className="p-3 text-xs text-gray-600">
                                            <div>
                                                <span className="font-semibold">Pickup:</span>{' '}
                                                {item.pickup_time
                                                    ? new Date(item.pickup_time).toLocaleString()
                                                    : '—'}
                                            </div>
                                            <div className="mt-0.5">
                                                <span className="font-semibold">Expiry:</span>{' '}
                                                {item.expiration_date
                                                    ? new Date(item.expiration_date).toLocaleString()
                                                    : '—'}
                                            </div>
                                        </td>
                                        <td className="p-3">
                                            <span
                                                className={`px-3 py-1 rounded-full text-xs font-bold ${getStatusBadge(
                                                    item.status
                                                )}`}
                                            >
                                                {item.status}
                                            </span>
                                        </td>
                                        <td className="p-3">
                                            <div className="flex items-center gap-3">
                                                <button
                                                    onClick={() => openEditModal(item)}
                                                    className="text-blue-600 hover:underline font-semibold"
                                                >
                                                    Edit
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(item.id, item.food_name)}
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

            {/* Add / Edit Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6 max-h-[90vh] overflow-y-auto">
                        <h3 className="text-xl font-bold text-gray-900 mb-4">
                            {editingListing ? `Edit Listing: ${editingListing.food_name}` : 'Add Food Listing'}
                        </h3>

                        {formError && (
                            <div className="bg-red-50 border border-red-200 text-red-700 text-sm p-3 rounded-lg mb-4">
                                {formError}
                            </div>
                        )}

                        <form onSubmit={handleSave} className="space-y-4">
                            <div className="grid sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                                        Food Name *
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        placeholder="e.g. Biryani"
                                        value={formData.food_name}
                                        onChange={(e) =>
                                            setFormData({ ...formData, food_name: e.target.value })
                                        }
                                        className="w-full border border-gray-300 p-2.5 rounded-lg text-sm focus:outline-none focus:border-green-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                                        Food Type *
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        placeholder="e.g. Rice / Fruits"
                                        value={formData.food_type}
                                        onChange={(e) =>
                                            setFormData({ ...formData, food_type: e.target.value })
                                        }
                                        className="w-full border border-gray-300 p-2.5 rounded-lg text-sm focus:outline-none focus:border-green-500"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1">
                                    Description
                                </label>
                                <textarea
                                    rows="3"
                                    value={formData.description}
                                    onChange={(e) =>
                                        setFormData({ ...formData, description: e.target.value })
                                    }
                                    className="w-full border border-gray-300 p-2.5 rounded-lg text-sm focus:outline-none focus:border-green-500"
                                />
                            </div>

                            <div className="grid sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                                        Quantity *
                                    </label>
                                    <input
                                        type="number"
                                        min="1"
                                        required
                                        value={formData.quantity}
                                        onChange={(e) =>
                                            setFormData({ ...formData, quantity: e.target.value })
                                        }
                                        className="w-full border border-gray-300 p-2.5 rounded-lg text-sm focus:outline-none focus:border-green-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                                        Quantity Unit *
                                    </label>
                                    <select
                                        value={formData.quantity_unit}
                                        onChange={(e) =>
                                            setFormData({ ...formData, quantity_unit: e.target.value })
                                        }
                                        className="w-full border border-gray-300 p-2.5 rounded-lg text-sm focus:outline-none focus:border-green-500 bg-white"
                                    >
                                        <option value="kg">kg</option>
                                        <option value="plates">plates</option>
                                        <option value="pieces">pieces</option>
                                        <option value="boxes">boxes</option>
                                        <option value="liters">liters</option>
                                        <option value="servings">servings</option>
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1">
                                    Pickup Address *
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={formData.address}
                                    onChange={(e) =>
                                        setFormData({ ...formData, address: e.target.value })
                                    }
                                    className="w-full border border-gray-300 p-2.5 rounded-lg text-sm focus:outline-none focus:border-green-500"
                                />
                            </div>

                            <div className="grid sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                                        Pickup Time *
                                    </label>
                                    <input
                                        type="datetime-local"
                                        required
                                        value={formData.pickup_time}
                                        onChange={(e) =>
                                            setFormData({ ...formData, pickup_time: e.target.value })
                                        }
                                        className="w-full border border-gray-300 p-2.5 rounded-lg text-sm focus:outline-none focus:border-green-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                                        Expiration Date *
                                    </label>
                                    <input
                                        type="datetime-local"
                                        required
                                        value={formData.expiration_date}
                                        onChange={(e) =>
                                            setFormData({ ...formData, expiration_date: e.target.value })
                                        }
                                        className="w-full border border-gray-300 p-2.5 rounded-lg text-sm focus:outline-none focus:border-green-500"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1">
                                    Food Image {editingListing ? '(Leave blank to keep current)' : ''}
                                </label>
                                {existingImage && (
                                    <img
                                        src={existingImage}
                                        alt="Current"
                                        className="h-20 w-28 object-cover rounded-lg border mb-2"
                                    />
                                )}
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) =>
                                        setFormData({ ...formData, image: e.target.files[0] })
                                    }
                                    className="w-full text-sm text-gray-600"
                                />
                            </div>

                            <div className="grid sm:grid-cols-2 gap-4">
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
                                        <option value="available">Available</option>
                                        <option value="claimed">Claimed</option>
                                        <option value="completed">Completed</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                                        Donor *
                                    </label>
                                    <select
                                        required
                                        value={formData.donor}
                                        onChange={(e) =>
                                            setFormData({ ...formData, donor: e.target.value })
                                        }
                                        className="w-full border border-gray-300 p-2.5 rounded-lg text-sm focus:outline-none focus:border-green-500 bg-white"
                                    >
                                        <option value="">Select Donor</option>
                                        {donors.map((d) => (
                                            <option key={d.id} value={d.id}>
                                                {d.username} ({d.email})
                                            </option>
                                        ))}
                                    </select>
                                </div>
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

export default AdminListings;






























// import React, { useEffect, useState } from 'react';
// import { api } from '../../../services/api';

// const AdminListings = () => {
//     const [listings, setListings] = useState([]);
//     const [loading, setLoading] = useState(true);

//     useEffect(() => {
//         const fetchListings = async () => {
//             try {
//                 const res = await api.get('admin/listings/');
//                 setListings(res.data);
//             } catch (error) {
//                 console.error("Error fetching listings", error);
//             } finally {
//                 setLoading(false);
//             }
//         };
//         fetchListings();
//     }, []);

//     if (loading) return <div>Loading listings...</div>;

//     return (
//         <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
//             <h2 className="text-xl font-bold text-gray-800 mb-4">All Food Listings</h2>
//             <div className="overflow-x-auto">
//                 <table className="w-full text-left border-collapse">
//                     <thead>
//                         <tr className="bg-gray-50 text-gray-600 text-sm border-b">
//                             <th className="p-3">Food Type</th>
//                             <th className="p-3">Quantity</th>
//                             <th className="p-3">Donor</th>
//                             <th className="p-3">Status</th>
//                         </tr>
//                     </thead>
//                     <tbody>
//                         {listings.map((item) => (
//                             <tr key={item.id} className="border-b hover:bg-gray-50 transition">
//                                 <td className="p-3 font-semibold text-gray-800">{item.food_type}</td>
//                                 <td className="p-3 text-gray-600">{item.quantity}</td>
//                                 <td className="p-3 text-gray-600">{item.donor}</td>
//                                 <td className="p-3">
//                                     <span className={`px-3 py-1 rounded-full text-xs font-bold ${
//                                         item.status === 'AVAILABLE' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'
//                                     }`}>
//                                         {item.status}
//                                     </span>
//                                 </td>
//                             </tr>
//                         ))}
//                     </tbody>
//                 </table>
//                 {listings.length === 0 && <p className="text-center text-gray-500 mt-4">No listings found.</p>}
//             </div>
//         </div>
//     );
// };
// export default AdminListings;