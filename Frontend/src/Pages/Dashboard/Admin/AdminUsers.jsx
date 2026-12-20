import React, { useEffect, useState } from 'react';
import { api } from '../../../services/api';

const AVAILABLE_ROLES = ['Donor', 'Receiver', 'Rider'];

const AdminUsers = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState('ALL'); // ALL, ACTIVE, BLOCKED, ADMIN

    // Modal State
    const [showModal, setShowModal] = useState(false);
    const [editingUser, setEditingUser] = useState(null);
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        first_name: '',
        last_name: '',
        phone: '',
        address: '',
        password: '',
        roles: [],
        is_active: true,
        is_staff: false,
    });
    const [formError, setFormError] = useState('');
    const [saving, setSaving] = useState(false);

    const fetchUsers = async () => {
        try {
            setLoading(true);
            const res = await api.get('admin/users/');
            setUsers(res.data);
        } catch (error) {
            console.error("Error fetching users", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    // Open Add Modal
    const openAddModal = () => {
        setEditingUser(null);
        setFormData({
            username: '',
            email: '',
            first_name: '',
            last_name: '',
            phone: '',
            address: '',
            password: '',
            roles: [],
            is_active: true,
            is_staff: false,
        });
        setFormError('');
        setShowModal(true);
    };

    // Open Edit Modal
    const openEditModal = (user) => {
        setEditingUser(user);
        setFormData({
            username: user.username || '',
            email: user.email || '',
            first_name: user.first_name || '',
            last_name: user.last_name || '',
            phone: user.phone || '',
            address: user.address || '',
            password: '', // Edit mein password khali rakhein jab tak change na karna ho
            roles: (user.roles || []).filter((r) => AVAILABLE_ROLES.includes(r)),
            is_active: user.is_active,
            is_staff: user.is_staff || user.is_superuser,
        });
        setFormError('');
        setShowModal(true);
    };

    // Toggle Role Checkbox
    const toggleRole = (roleName) => {
        setFormData((prev) => {
            const exists = prev.roles.includes(roleName);
            return {
                ...prev,
                roles: exists
                    ? prev.roles.filter((r) => r !== roleName)
                    : [...prev.roles, roleName],
            };
        });
    };

    // Save Add / Edit
    const handleSave = async (e) => {
        e.preventDefault();
        setFormError('');
        setSaving(true);

        try {
            if (editingUser) {
                const payload = { ...formData };
                if (!payload.password) delete payload.password; // Khali password na bhejein
                await api.patch(`admin/users/${editingUser.id}/update/`, payload);
            } else {
                await api.post('admin/users/create/', formData);
            }
            setShowModal(false);
            fetchUsers();
        } catch (error) {
            const err = error.response?.data;
            setFormError(err?.error || (typeof err === 'object' ? Object.values(err).flat().join(' ') : "Failed to save user."));
        } finally {
            setSaving(false);
        }
    };

    // Quick Block / Unblock
    const toggleActive = async (user) => {
        const actionText = user.is_active ? "block" : "unblock";
        if (!window.confirm(`Kya aap waqai ${user.username} ko ${actionText} karna chahte hain?`)) return;
        try {
            await api.patch(`admin/users/${user.id}/update/`, { is_active: !user.is_active });
            fetchUsers();
        } catch (error) {
            alert(error.response?.data?.error || "Failed to update status");
        }
    };

    // Delete User
    const handleDelete = async (user) => {
        if (!window.confirm(`Kya aap waqai ${user.username} ko permanently delete karna chahte hain?`)) return;
        try {
            await api.delete(`admin/users/${user.id}/delete/`);
            fetchUsers();
        } catch (error) {
            alert(error.response?.data?.error || "Delete failed");
        }
    };

    // Filter & Search
    const filteredUsers = users.filter((u) => {
        const term = searchTerm.toLowerCase();
        const matchesSearch =
            (u.username || '').toLowerCase().includes(term) ||
            (u.email || '').toLowerCase().includes(term) ||
            (u.phone || '').toLowerCase().includes(term);

        const isAdminUser = u.is_staff || u.is_superuser || (u.roles || []).includes('Admin');

        let matchesStatus = true;
        if (filterStatus === 'ACTIVE') matchesStatus = u.is_active;
        if (filterStatus === 'BLOCKED') matchesStatus = !u.is_active;
        if (filterStatus === 'ADMIN') matchesStatus = isAdminUser;

        return matchesSearch && matchesStatus;
    });

    return (
        <div className="space-y-6">
            {/* Top Header */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex flex-wrap justify-between items-center gap-4">
                <div>
                    <h2 className="text-xl font-bold text-gray-800">Users & Roles Management</h2>
                    <p className="text-sm text-gray-500">
                        Manage platform users, assign roles, and control account access.
                    </p>
                </div>
                <button
                    onClick={openAddModal}
                    className="bg-gray-800 hover:bg-gray-900 text-white font-semibold px-5 py-2.5 rounded-lg shadow-sm transition"
                >
                    + ADD USER
                </button>
            </div>

            {/* Filters & Search */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 flex flex-wrap justify-between items-center gap-4">
                <div className="flex flex-wrap gap-2">
                    {['ALL', 'ACTIVE', 'BLOCKED', 'ADMIN'].map((st) => (
                        <button
                            key={st}
                            onClick={() => setFilterStatus(st)}
                            className={`px-4 py-1.5 rounded-full text-xs font-bold transition ${
                                filterStatus === st
                                    ? 'bg-green-500 text-white'
                                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                            }`}
                        >
                            {st}
                        </button>
                    ))}
                </div>

                <input
                    type="text"
                    placeholder="Search by username, email, phone..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="border border-gray-300 rounded-lg px-4 py-2 text-sm w-full sm:w-72 focus:outline-none focus:border-green-500"
                />
            </div>

            {/* Users Table */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-gray-50 text-gray-600 text-sm border-b">
                                <th className="p-3">User</th>
                                <th className="p-3">Email & Phone</th>
                                <th className="p-3">Roles</th>
                                <th className="p-3">Access</th>
                                <th className="p-3">Status</th>
                                <th className="p-3">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan="6" className="p-6 text-center text-gray-500">
                                        Loading users...
                                    </td>
                                </tr>
                            ) : filteredUsers.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="p-6 text-center text-gray-500">
                                        No users found.
                                    </td>
                                </tr>
                            ) : (
                                filteredUsers.map((user) => {
                                    const isAdminUser = user.is_staff || user.is_superuser || user.roles.includes('Admin');
                                    return (
                                        <tr key={user.id} className="border-b hover:bg-gray-50 transition text-sm">
                                            <td className="p-3">
                                                <div className="font-semibold text-gray-800">{user.username}</div>
                                                {(user.first_name || user.last_name) && (
                                                    <div className="text-xs text-gray-500">
                                                        {user.first_name} {user.last_name}
                                                    </div>
                                                )}
                                            </td>
                                            <td className="p-3">
                                                <div className="text-gray-700">{user.email}</div>
                                                {user.phone && (
                                                    <div className="text-xs text-gray-500">{user.phone}</div>
                                                )}
                                            </td>
                                            <td className="p-3">
                                                <div className="flex flex-wrap gap-1.5">
                                                    {user.roles && user.roles.length > 0 ? (
                                                        user.roles.map((role, index) => (
                                                            <span
                                                                key={index}
                                                                className={`px-2.5 py-1 rounded text-xs font-bold ${
                                                                    role === 'Admin'
                                                                        ? 'bg-purple-100 text-purple-700'
                                                                        : 'bg-blue-100 text-blue-700'
                                                                }`}
                                                            >
                                                                {role}
                                                            </span>
                                                        ))
                                                    ) : (
                                                        <span className="text-xs text-gray-400">No Role</span>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="p-3">
                                                {isAdminUser ? (
                                                    <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-purple-50 text-purple-700 border border-purple-200">
                                                        Staff / Admin
                                                    </span>
                                                ) : (
                                                    <span className="text-xs text-gray-500">Standard</span>
                                                )}
                                            </td>
                                            <td className="p-3">
                                                <span
                                                    className={`px-3 py-1 rounded-full text-xs font-bold ${
                                                        user.is_active
                                                            ? 'bg-green-100 text-green-700'
                                                            : 'bg-red-100 text-red-700'
                                                    }`}
                                                >
                                                    {user.is_active ? 'Active' : 'Blocked'}
                                                </span>
                                            </td>
                                            <td className="p-3">
                                                <div className="flex flex-wrap items-center gap-3">
                                                    <button
                                                        onClick={() => openEditModal(user)}
                                                        className="text-blue-600 hover:underline font-semibold"
                                                    >
                                                        Edit
                                                    </button>
                                                    <button
                                                        onClick={() => toggleActive(user)}
                                                        className={`hover:underline font-semibold ${
                                                            user.is_active ? 'text-orange-600' : 'text-green-600'
                                                        }`}
                                                    >
                                                        {user.is_active ? 'Block' : 'Unblock'}
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(user)}
                                                        className="text-red-600 hover:underline font-semibold"
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modal for Add / Edit User */}
            {showModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6 max-h-[90vh] overflow-y-auto">
                        <h3 className="text-xl font-bold text-gray-900 mb-4">
                            {editingUser ? `Edit User (${editingUser.username})` : 'Add New User'}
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
                                        Username *
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={formData.username}
                                        onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                                        className="w-full border border-gray-300 p-2.5 rounded-lg text-sm focus:outline-none focus:border-green-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                                        Email *
                                    </label>
                                    <input
                                        type="email"
                                        required
                                        value={formData.email}
                                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                        className="w-full border border-gray-300 p-2.5 rounded-lg text-sm focus:outline-none focus:border-green-500"
                                    />
                                </div>
                            </div>

                            <div className="grid sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                                        First Name
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.first_name}
                                        onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
                                        className="w-full border border-gray-300 p-2.5 rounded-lg text-sm focus:outline-none focus:border-green-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                                        Last Name
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.last_name}
                                        onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
                                        className="w-full border border-gray-300 p-2.5 rounded-lg text-sm focus:outline-none focus:border-green-500"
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
                                        value={formData.phone}
                                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                        className="w-full border border-gray-300 p-2.5 rounded-lg text-sm focus:outline-none focus:border-green-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                                        {editingUser ? 'New Password (optional)' : 'Password *'}
                                    </label>
                                    <input
                                        type="password"
                                        required={!editingUser}
                                        placeholder={editingUser ? "Leave blank to keep current" : "Enter password"}
                                        value={formData.password}
                                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                        className="w-full border border-gray-300 p-2.5 rounded-lg text-sm focus:outline-none focus:border-green-500"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1">
                                    Address
                                </label>
                                <input
                                    type="text"
                                    value={formData.address}
                                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                    className="w-full border border-gray-300 p-2.5 rounded-lg text-sm focus:outline-none focus:border-green-500"
                                />
                            </div>

                            {/* Roles Selection */}
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    Roles
                                </label>
                                <div className="flex flex-wrap gap-3">
                                    {AVAILABLE_ROLES.map((role) => (
                                        <label
                                            key={role}
                                            className="flex items-center gap-2 bg-gray-50 border border-gray-200 px-3 py-1.5 rounded-lg cursor-pointer hover:bg-gray-100"
                                        >
                                            <input
                                                type="checkbox"
                                                checked={formData.roles.includes(role)}
                                                onChange={() => toggleRole(role)}
                                                className="h-4 w-4"
                                            />
                                            <span className="text-sm font-medium text-gray-700">{role}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>

                            {/* Status Checkboxes */}
                            <div className="flex flex-wrap gap-6 pt-2">
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={formData.is_active}
                                        onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                                        className="h-4 w-4"
                                    />
                                    <span className="text-sm font-semibold text-gray-700">Active Account</span>
                                </label>

                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={formData.is_staff}
                                        onChange={(e) => setFormData({ ...formData, is_staff: e.target.checked })}
                                        className="h-4 w-4"
                                    />
                                    <span className="text-sm font-semibold text-gray-700">Staff / Admin Access</span>
                                </label>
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

export default AdminUsers;



































// import React, { useEffect, useState } from 'react';
// import { api } from '../../../services/api'; // Apna path check kar lein

// const AdminUsers = () => {
//     const [users, setUsers] = useState([]);
//     const [loading, setLoading] = useState(true);

//     useEffect(() => {
//         const fetchUsers = async () => {
//             try {
//                 const res = await api.get('admin/users/');
//                 setUsers(res.data);
//             } catch (error) {
//                 console.error("Error fetching users", error);
//             } finally {
//                 setLoading(false);
//             }
//         };
//         fetchUsers();
//     }, []);

//     if (loading) return <div>Loading users...</div>;

//     return (
//         <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
//             <h2 className="text-xl font-bold text-gray-800 mb-4">Users & Roles Management</h2>
            
//             <div className="overflow-x-auto">
//                 <table className="w-full text-left border-collapse">
//                     <thead>
//                         <tr className="bg-gray-50 text-gray-600 text-sm border-b">
//                             <th className="p-3">Username</th>
//                             <th className="p-3">Email</th>
//                             <th className="p-3">Roles</th>
//                             <th className="p-3">Status</th>
//                         </tr>
//                     </thead>
//                     <tbody>
//                         {users.map((user) => (
//                             <tr key={user.id} className="border-b hover:bg-gray-50 transition">
//                                 <td className="p-3 font-semibold text-gray-800">{user.username}</td>
//                                 <td className="p-3 text-gray-600">{user.email}</td>
//                                 <td className="p-3">
//                                     <div className="flex gap-2">
//                                         {user.roles.map((role, index) => (
//                                             <span key={index} className="px-2 py-1 bg-blue-100 text-blue-700 text-xs font-bold rounded">
//                                                 {role}
//                                             </span>
//                                         ))}
//                                     </div>
//                                 </td>
//                                 <td className="p-3">
//                                     <span className={`px-3 py-1 rounded-full text-xs font-bold ${
//                                         user.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
//                                     }`}>
//                                         {user.is_active ? 'Active' : 'Blocked'}
//                                     </span>
//                                 </td>
//                             </tr>
//                         ))}
//                     </tbody>
//                 </table>
//             </div>
//         </div>
//     );
// };

// export default AdminUsers;