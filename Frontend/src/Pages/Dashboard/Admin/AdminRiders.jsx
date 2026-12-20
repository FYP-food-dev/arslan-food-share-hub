import React, { useEffect, useState } from 'react';
import { api } from '../../../services/api';

const AdminRiderManagement = () => {
    const [riders, setRiders] = useState([]);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filterStatus, setFilterStatus] = useState('ALL');
    const [searchTerm, setSearchTerm] = useState('');

    // Modal State (Add / Edit)
    const [showModal, setShowModal] = useState(false);
    const [editingRider, setEditingRider] = useState(null);
    const [formData, setFormData] = useState({
        user: '',
        vehicle_type: 'Bike',
        vehicle_number: '',
        availability: false,
        approval_status: 'PENDING',
        admin_remarks: '',
    });
    const [formError, setFormError] = useState('');
    const [saving, setSaving] = useState(false);

    const fetchRiders = async () => {
        try {
            setLoading(true);
            const res = await api.get('admin/riders/');
            setRiders(res.data);
        } catch (error) {
            console.error("Error fetching riders", error);
        } finally {
            setLoading(false);
        }
    };

    const fetchUsers = async () => {
        try {
            const res = await api.get('admin/users/');
            setUsers(res.data);
        } catch (error) {
            console.error("Error fetching users", error);
        }
    };

    useEffect(() => {
        fetchRiders();
        fetchUsers();
    }, []);

    // Quick status update
    const updateStatus = async (id, newStatus, remarks = '') => {
        try {
            await api.patch(`admin/riders/${id}/status/`, {
                status: newStatus,
                admin_remarks: remarks,
            });
            fetchRiders();
        } catch (error) {
            alert(error.response?.data?.error || "Error updating status");
        }
    };

    // Open modal for Add
    const openAddModal = () => {
        setEditingRider(null);
        setFormData({
            user: '',
            vehicle_type: 'Bike',
            vehicle_number: '',
            availability: true,
            approval_status: 'PENDING',
            admin_remarks: '',
        });
        setFormError('');
        setShowModal(true);
    };

    // Open modal for Edit
    const openEditModal = (rider) => {
        setEditingRider(rider);
        setFormData({
            user: rider.user_id,
            vehicle_type: rider.vehicle_type,
            vehicle_number: rider.vehicle_number,
            availability: rider.availability,
            approval_status: rider.status,
            admin_remarks: rider.admin_remarks || '',
        });
        setFormError('');
        setShowModal(true);
    };

    // Save Add / Edit
    const handleSave = async (e) => {
        e.preventDefault();
        setFormError('');
        setSaving(true);

        try {
            if (editingRider) {
                // PATCH update
                await api.patch(`admin/riders/${editingRider.id}/status/`, {
                    vehicle_type: formData.vehicle_type,
                    vehicle_number: formData.vehicle_number,
                    availability: formData.availability,
                    approval_status: formData.approval_status,
                    admin_remarks: formData.admin_remarks,
                });
            } else {
                // POST create
                await api.post('admin/riders/create/', formData);
            }
            setShowModal(false);
            fetchRiders();
        } catch (error) {
            setFormError(error.response?.data?.error || "Failed to save rider profile.");
        } finally {
            setSaving(false);
        }
    };

    // Delete Rider Profile
    const handleDelete = async (id) => {
        if (!window.confirm("Kya aap waqai yeh rider profile delete karna chahte hain?")) return;
        try {
            await api.delete(`admin/riders/${id}/delete/`);
            fetchRiders();
        } catch (error) {
            alert(error.response?.data?.error || "Delete failed");
        }
    };

    // Filtered riders
    const filteredRiders = riders.filter((r) => {
        const matchesStatus = filterStatus === 'ALL' || r.status === filterStatus;
        const term = searchTerm.toLowerCase();
        const matchesSearch =
            r.username.toLowerCase().includes(term) ||
            r.email.toLowerCase().includes(term) ||
            r.vehicle_number.toLowerCase().includes(term) ||
            r.vehicle_type.toLowerCase().includes(term);
        return matchesStatus && matchesSearch;
    });

    // Users eligible for new Rider profile (jinka profile pehle se na ho)
    const existingRiderUserIds = riders.map((r) => r.user_id);
    const availableUsers = users.filter((u) => !existingRiderUserIds.includes(u.id));

    return (
        <div className="space-y-6">
            {/* Top Header & Add Button */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex flex-wrap justify-between items-center gap-4">
                <div>
                    <h2 className="text-xl font-bold text-gray-800">Rider Profile Management</h2>
                    <p className="text-sm text-gray-500">
                        Manage rider verification, vehicle details, availability and remarks.
                    </p>
                </div>
                <button
                    onClick={openAddModal}
                    className="bg-gray-800 hover:bg-gray-900 text-white font-semibold px-5 py-2.5 rounded-lg shadow-sm transition"
                >
                    + ADD RIDER PROFILE
                </button>
            </div>

            {/* Filters & Search */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 flex flex-wrap justify-between items-center gap-4">
                <div className="flex flex-wrap gap-2">
                    {['ALL', 'PENDING', 'APPROVED', 'REJECTED'].map((st) => (
                        <button
                            key={st}
                            onClick={() => setFilterStatus(st)}
                            className={`px-4 py-1.5 rounded-full text-xs font-bold transition ${
                                filterStatus === st
                                    ? 'bg-green-500 text-white'
                                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                            }`}
                        >
                            {st} ({st === 'ALL' ? riders.length : riders.filter((r) => r.status === st).length})
                        </button>
                    ))}
                </div>

                <input
                    type="text"
                    placeholder="Search by name, email, vehicle..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="border border-gray-300 rounded-lg px-4 py-2 text-sm w-full sm:w-72 focus:outline-none focus:border-green-500"
                />
            </div>

            {/* Main Table */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-gray-50 text-gray-600 text-sm border-b">
                                <th className="p-3">Rider</th>
                                <th className="p-3">Vehicle</th>
                                <th className="p-3">Availability</th>
                                <th className="p-3">Status</th>
                                <th className="p-3">Admin Remarks</th>
                                <th className="p-3">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan="6" className="p-6 text-center text-gray-500">
                                        Loading riders...
                                    </td>
                                </tr>
                            ) : filteredRiders.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="p-6 text-center text-gray-500">
                                        No rider profiles found.
                                    </td>
                                </tr>
                            ) : (
                                filteredRiders.map((rider) => (
                                    <tr key={rider.id} className="border-b hover:bg-gray-50 transition text-sm">
                                        <td className="p-3">
                                            <div className="font-semibold text-gray-800">{rider.username}</div>
                                            <div className="text-xs text-gray-500">{rider.email}</div>
                                        </td>
                                        <td className="p-3 text-gray-700">
                                            {rider.vehicle_type} <span className="font-semibold">({rider.vehicle_number})</span>
                                        </td>
                                        <td className="p-3">
                                            <span
                                                className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                                                    rider.availability
                                                        ? 'bg-blue-100 text-blue-700'
                                                        : 'bg-gray-200 text-gray-700'
                                                }`}
                                            >
                                                {rider.availability ? 'Available' : 'Offline'}
                                            </span>
                                        </td>
                                        <td className="p-3">
                                            <span
                                                className={`px-3 py-1 rounded-full text-xs font-bold ${
                                                    rider.status === 'APPROVED'
                                                        ? 'bg-green-100 text-green-700'
                                                        : rider.status === 'PENDING'
                                                        ? 'bg-orange-100 text-orange-700'
                                                        : 'bg-red-100 text-red-700'
                                                }`}
                                            >
                                                {rider.status}
                                            </span>
                                        </td>
                                        <td className="p-3 text-gray-600 max-w-xs truncate">
                                            {rider.admin_remarks || <span className="text-gray-400">—</span>}
                                        </td>
                                        <td className="p-3">
                                            <div className="flex flex-wrap items-center gap-3">
                                                {rider.status !== 'APPROVED' && (
                                                    <button
                                                        onClick={() => updateStatus(rider.id, 'APPROVED', rider.admin_remarks)}
                                                        className="text-green-600 hover:underline font-semibold"
                                                    >
                                                        Approve
                                                    </button>
                                                )}
                                                {rider.status !== 'REJECTED' && (
                                                    <button
                                                        onClick={() => openEditModal(rider)}
                                                        className="text-red-600 hover:underline font-semibold"
                                                    >
                                                        Reject
                                                    </button>
                                                )}
                                                <button
                                                    onClick={() => openEditModal(rider)}
                                                    className="text-blue-600 hover:underline font-semibold"
                                                >
                                                    Edit
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(rider.id)}
                                                    className="text-gray-500 hover:text-red-600 hover:underline font-semibold"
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

            {/* Modal for Add / Edit Rider Profile (Django Admin Form Jaisa) */}
            {showModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6 max-h-[90vh] overflow-y-auto">
                        <h3 className="text-xl font-bold text-gray-900 mb-4">
                            {editingRider ? `Edit Rider Profile (${editingRider.username})` : 'Add Rider Profile'}
                        </h3>

                        {formError && (
                            <div className="bg-red-50 border border-red-200 text-red-700 text-sm p-3 rounded-lg mb-4">
                                {formError}
                            </div>
                        )}

                        <form onSubmit={handleSave} className="space-y-4">
                            {!editingRider && (
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                                        User *
                                    </label>
                                    <select
                                        required
                                        value={formData.user}
                                        onChange={(e) => setFormData({ ...formData, user: e.target.value })}
                                        className="w-full border border-gray-300 p-2.5 rounded-lg text-sm focus:outline-none focus:border-green-500"
                                    >
                                        <option value="">---------</option>
                                        {availableUsers.map((u) => (
                                            <option key={u.id} value={u.id}>
                                                {u.username} ({u.email})
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            )}

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1">
                                    Vehicle Type *
                                </label>
                                <select
                                    value={formData.vehicle_type}
                                    onChange={(e) => setFormData({ ...formData, vehicle_type: e.target.value })}
                                    className="w-full border border-gray-300 p-2.5 rounded-lg text-sm focus:outline-none focus:border-green-500"
                                >
                                    <option value="Bike">Bike</option>
                                    <option value="Car">Car</option>
                                    <option value="Van">Van</option>
                                    <option value="Rickshaw">Rickshaw</option>
                                    <option value="Other">Other</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1">
                                    Vehicle Number *
                                </label>
                                <input
                                    type="text"
                                    required
                                    placeholder="e.g. LEA-1234"
                                    value={formData.vehicle_number}
                                    onChange={(e) => setFormData({ ...formData, vehicle_number: e.target.value })}
                                    className="w-full border border-gray-300 p-2.5 rounded-lg text-sm focus:outline-none focus:border-green-500"
                                />
                            </div>

                            <div className="flex items-center gap-2">
                                <input
                                    type="checkbox"
                                    id="availability"
                                    checked={formData.availability}
                                    onChange={(e) => setFormData({ ...formData, availability: e.target.checked })}
                                    className="h-4 w-4"
                                />
                                <label htmlFor="availability" className="text-sm font-semibold text-gray-700">
                                    Availability
                                </label>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1">
                                    Approval Status *
                                </label>
                                <select
                                    value={formData.approval_status}
                                    onChange={(e) => setFormData({ ...formData, approval_status: e.target.value })}
                                    className="w-full border border-gray-300 p-2.5 rounded-lg text-sm focus:outline-none focus:border-green-500"
                                >
                                    <option value="PENDING">Pending Approval</option>
                                    <option value="APPROVED">Approved</option>
                                    <option value="REJECTED">Rejected</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1">
                                    Admin remarks
                                </label>
                                <textarea
                                    rows="3"
                                    placeholder="Reason for rejection (if any)"
                                    value={formData.admin_remarks}
                                    onChange={(e) => setFormData({ ...formData, admin_remarks: e.target.value })}
                                    className="w-full border border-gray-300 p-2.5 rounded-lg text-sm focus:outline-none focus:border-green-500"
                                />
                            </div>

                            <div className="flex justify-end gap-3 pt-3 border-t">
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

export default AdminRiderManagement;

























// import React, { useEffect, useState } from 'react';
// import { api } from '../../../services/api'; 

// const AdminRiderManagement = () => {
//     const [riders, setRiders] = useState([]);

//     // Riders fetch karein
//     const fetchRiders = async () => {
//         try {
//             const res = await api.get('admin/riders/');
//             setRiders(res.data);
//         } catch (error) {
//             console.error("Error fetching riders", error);
//         }
//     };

//     useEffect(() => {
//         fetchRiders();
//     }, []);

//     // Status update karein
//     const updateStatus = async (id, newStatus) => {
//         try {
//             await api.patch(`admin/riders/${id}/status/`, { status: newStatus });
//             fetchRiders(); // List refresh karein
//         } catch (error) {
//             alert("Error updating status");
//         }
//     };

//     return (
//         <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mt-8">
//             <h2 className="text-xl font-bold text-gray-800 mb-4">Rider Profile Management</h2>
            
//             <div className="overflow-x-auto">
//                 <table className="w-full text-left border-collapse">
//                     <thead>
//                         <tr className="bg-gray-50 text-gray-600 text-sm border-b">
//                             <th className="p-3">Rider Name</th>
//                             <th className="p-3">Vehicle</th>
//                             <th className="p-3">Status</th>
//                             <th className="p-3">Actions</th>
//                         </tr>
//                     </thead>
//                     <tbody>
//                         {riders.map((rider) => (
//                             <tr key={rider.id} className="border-b hover:bg-gray-50 transition">
//                                 <td className="p-3 font-semibold text-gray-800">{rider.username}</td>
//                                 <td className="p-3 text-gray-600">{rider.vehicle_type} ({rider.vehicle_number})</td>
//                                 <td className="p-3">
//                                     <span className={`px-3 py-1 rounded-full text-xs font-bold ${
//                                         rider.status === 'APPROVED' ? 'bg-green-100 text-green-700' : 
//                                         rider.status === 'PENDING' ? 'bg-orange-100 text-orange-700' : 
//                                         'bg-red-100 text-red-700'
//                                     }`}>
//                                         {rider.status}
//                                     </span>
//                                 </td>
//                                 <td className="p-3 flex gap-2">
//                                     {rider.status !== 'APPROVED' && (
//                                         <button onClick={() => updateStatus(rider.id, 'APPROVED')} className="text-green-600 hover:underline font-semibold text-sm">Approve</button>
//                                     )}
//                                     {rider.status !== 'REJECTED' && (
//                                         <button onClick={() => updateStatus(rider.id, 'REJECTED')} className="text-red-600 hover:underline font-semibold text-sm ml-4">Reject</button>
//                                     )}
//                                 </td>
//                             </tr>
//                         ))}
//                     </tbody>
//                 </table>
//                 {riders.length === 0 && <p className="text-center text-gray-500 mt-4">No riders found.</p>}
//             </div>
//         </div>
//     );
// };

// export default AdminRiderManagement;