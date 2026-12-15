import React, { useEffect, useState } from 'react';
import { api } from '../../../services/api'; 

const AdminRiderManagement = () => {
    const [riders, setRiders] = useState([]);

    // Riders fetch karein
    const fetchRiders = async () => {
        try {
            const res = await api.get('admin/riders/');
            setRiders(res.data);
        } catch (error) {
            console.error("Error fetching riders", error);
        }
    };

    useEffect(() => {
        fetchRiders();
    }, []);

    // Status update karein
    const updateStatus = async (id, newStatus) => {
        try {
            await api.patch(`admin/riders/${id}/status/`, { status: newStatus });
            fetchRiders(); // List refresh karein
        } catch (error) {
            alert("Error updating status");
        }
    };

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mt-8">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Rider Profile Management</h2>
            
            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-gray-50 text-gray-600 text-sm border-b">
                            <th className="p-3">Rider Name</th>
                            <th className="p-3">Vehicle</th>
                            <th className="p-3">Status</th>
                            <th className="p-3">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {riders.map((rider) => (
                            <tr key={rider.id} className="border-b hover:bg-gray-50 transition">
                                <td className="p-3 font-semibold text-gray-800">{rider.username}</td>
                                <td className="p-3 text-gray-600">{rider.vehicle_type} ({rider.vehicle_number})</td>
                                <td className="p-3">
                                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                                        rider.status === 'APPROVED' ? 'bg-green-100 text-green-700' : 
                                        rider.status === 'PENDING' ? 'bg-orange-100 text-orange-700' : 
                                        'bg-red-100 text-red-700'
                                    }`}>
                                        {rider.status}
                                    </span>
                                </td>
                                <td className="p-3 flex gap-2">
                                    {rider.status !== 'APPROVED' && (
                                        <button onClick={() => updateStatus(rider.id, 'APPROVED')} className="text-green-600 hover:underline font-semibold text-sm">Approve</button>
                                    )}
                                    {rider.status !== 'REJECTED' && (
                                        <button onClick={() => updateStatus(rider.id, 'REJECTED')} className="text-red-600 hover:underline font-semibold text-sm ml-4">Reject</button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {riders.length === 0 && <p className="text-center text-gray-500 mt-4">No riders found.</p>}
            </div>
        </div>
    );
};

export default AdminRiderManagement;