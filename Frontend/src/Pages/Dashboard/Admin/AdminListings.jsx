import React, { useEffect, useState } from 'react';
import { api } from '../../../services/api';

const AdminListings = () => {
    const [listings, setListings] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchListings = async () => {
            try {
                const res = await api.get('admin/listings/');
                setListings(res.data);
            } catch (error) {
                console.error("Error fetching listings", error);
            } finally {
                setLoading(false);
            }
        };
        fetchListings();
    }, []);

    if (loading) return <div>Loading listings...</div>;

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4">All Food Listings</h2>
            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-gray-50 text-gray-600 text-sm border-b">
                            <th className="p-3">Food Type</th>
                            <th className="p-3">Quantity</th>
                            <th className="p-3">Donor</th>
                            <th className="p-3">Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {listings.map((item) => (
                            <tr key={item.id} className="border-b hover:bg-gray-50 transition">
                                <td className="p-3 font-semibold text-gray-800">{item.food_type}</td>
                                <td className="p-3 text-gray-600">{item.quantity}</td>
                                <td className="p-3 text-gray-600">{item.donor}</td>
                                <td className="p-3">
                                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                                        item.status === 'AVAILABLE' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'
                                    }`}>
                                        {item.status}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {listings.length === 0 && <p className="text-center text-gray-500 mt-4">No listings found.</p>}
            </div>
        </div>
    );
};
export default AdminListings;