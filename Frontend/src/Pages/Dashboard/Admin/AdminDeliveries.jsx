import React, { useEffect, useState } from 'react';
import { api } from '../../../services/api';

const AdminDeliveries = () => {
    const [deliveries, setDeliveries] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDeliveries = async () => {
            try {
                const res = await api.get('admin/deliveries/');
                setDeliveries(res.data);
            } catch (error) {
                console.error("Error fetching deliveries", error);
            } finally {
                setLoading(false);
            }
        };
        fetchDeliveries();
    }, []);

    if (loading) return <div>Loading deliveries...</div>;

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4">All Deliveries</h2>
            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-gray-50 text-gray-600 text-sm border-b">
                            <th className="p-3">Food Item</th>
                            <th className="p-3">Receiver</th>
                            <th className="p-3">Rider</th>
                            <th className="p-3">Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {deliveries.map((d) => (
                            <tr key={d.id} className="border-b hover:bg-gray-50 transition">
                                <td className="p-3 font-semibold text-gray-800">{d.food_item}</td>
                                <td className="p-3 text-gray-600">{d.receiver}</td>
                                <td className="p-3 text-gray-600">{d.rider}</td>
                                <td className="p-3">
                                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                                        d.status === 'COMPLETED' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                                    }`}>
                                        {d.status}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {deliveries.length === 0 && <p className="text-center text-gray-500 mt-4">No deliveries found.</p>}
            </div>
        </div>
    );
};
export default AdminDeliveries;