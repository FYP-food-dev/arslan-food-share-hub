// import React from 'react'

// const AdminDashboard = () => {
//   return (
//     <div className='min-h-screen bg-gray-100 p-8'>
//         <h1 className='text-3xl font-bold text-gray-800'>Admin Dashboard</h1>
//         <p className='text-gray-600 mt-2'>Welcome to the Admin Control Panel. (Under Construction)</p>
//     </div>
//   )
// }

// export default AdminDashboard



import React, { useEffect, useState } from 'react';
//import { api } from '../../services/api'; // Apna axios instance ka sahi path check kar lein
import { api } from "../../../services/api"; 
// ✅ Sahi import (kyunki aapki file ka naam AdminRiders.jsx hai):
import AdminRiders from "./AdminRiders";

const AdminDashboard = () => {
    const [stats, setStats] = useState({
        total_donors: 0,
        total_receivers: 0,
        active_riders: 0,
        pending_riders: 0
    });
    const [loading, setLoading] = useState(true);

    // API se data fetch karna
    useEffect(() => {
        const fetchStats = async () => {
            try {
                const res = await api.get('admin/stats/');
                setStats(res.data);
            } catch (error) {
                console.error("Error fetching stats", error);
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, []);

    if (loading) return <div className="text-center mt-20 text-xl">Loading Stats...</div>;

    return (
        <div className="min-h-screen bg-gray-50 p-8">
            <h1 className="text-3xl font-bold text-gray-800 mb-8">Admin Overview</h1>
            
            {/* Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                
                {/* Card 1: Donors */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <p className="text-gray-500 text-sm font-semibold">Total Donors</p>
                    <h2 className="text-4xl font-bold text-gray-800 mt-2">{stats.total_donors}</h2>
                </div>

                {/* Card 2: Receivers */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <p className="text-gray-500 text-sm font-semibold">Total Receivers</p>
                    <h2 className="text-4xl font-bold text-gray-800 mt-2">{stats.total_receivers}</h2>
                </div>

                {/* Card 3: Active Riders */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <p className="text-gray-500 text-sm font-semibold">Active Riders</p>
                    <h2 className="text-4xl font-bold text-green-600 mt-2">{stats.active_riders}</h2>
                </div>

                {/* Card 4: Pending Riders */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <p className="text-gray-500 text-sm font-semibold">Pending Riders</p>
                    <h2 className="text-4xl font-bold text-orange-500 mt-2">{stats.pending_riders}</h2>
                </div>

            </div>
           {/* Cards ke neeche */}
            <AdminRiders />  
        </div>
    );
};

export default AdminDashboard;