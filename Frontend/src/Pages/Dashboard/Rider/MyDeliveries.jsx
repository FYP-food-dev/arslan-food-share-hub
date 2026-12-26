import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../../services/api";
import DeliveryTrackingMap from "../../../components/location/DeliveryTrackingMap";
import LiveLocationSharer from "../../../components/location/LiveLocationSharer";
import toast from "react-hot-toast";

const ACTIVE_STATUSES = ["assigned", "picked_up", "out_for_delivery", "in_transit"];

const MyDeliveries = () => {
    const [deliveries, setDeliveries] = useState([]);
    const [loading, setLoading] = useState(true);
    const [updatingId, setUpdatingId] = useState(null);

    const fetchDeliveries = async () => {
        try {
            setLoading(true);
            const res = await api.get("deliveries/my-deliveries/");
            const data = Array.isArray(res.data) ? res.data : res.data?.results || [];
            setDeliveries(data);
        } catch (err) {
            console.error("Error fetching my deliveries:", err);
            setDeliveries([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDeliveries();
        // Active deliveries ke liye har 12 sec par refresh (tracking updates)
        const timer = setInterval(() => {
            fetchDeliveries();
        }, 12000);
        return () => clearInterval(timer);
    }, []);

    const handleStatusUpdate = async (deliveryId, newStatus) => {
        try {
            setUpdatingId(deliveryId);
            await api.patch(`deliveries/${deliveryId}/update-status/`, { status: newStatus });
            toast.success(`Status updated to ${newStatus.replace("_", " ")}`);
            fetchDeliveries();
        } catch (err) {
            console.error("Status update error:", err);
            toast.error(err.response?.data?.error || "Failed to update status.");
        } finally {
            setUpdatingId(null);
        }
    };

    const handleLocalLocationUpdate = (deliveryId, lat, lng, updatedAt) => {
        setDeliveries((prev) =>
            prev.map((d) =>
                d.id === deliveryId
                    ? {
                          ...d,
                          rider_latitude: lat,
                          rider_longitude: lng,
                          location_updated_at: updatedAt,
                      }
                    : d
            )
        );
    };

    if (loading) {
        return <div className="p-8 text-center text-slate-500">Loading deliveries...</div>;
    }

    return (
        <div className="min-h-screen bg-[#f8fafc] p-4 sm:p-8">
            <div className="max-w-5xl mx-auto space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-slate-900">My Deliveries</h1>
                        <p className="text-sm text-slate-500">
                            Manage accepted deliveries and share live location during active trips.
                        </p>
                    </div>
                    <Link
                        to="/rider"
                        className="px-4 py-2 bg-slate-700 hover:bg-slate-800 text-white text-sm font-semibold rounded-md transition"
                    >
                        Back to Dashboard
                    </Link>
                </div>

                {deliveries.length === 0 ? (
                    <div className="bg-white rounded-xl border border-slate-200 p-10 text-center text-slate-500">
                        No deliveries assigned yet.
                    </div>
                ) : (
                    <div className="space-y-6">
                        {deliveries.map((d) => {
                            const statusLower = (d.status || "").toLowerCase();
                            const isActive = ACTIVE_STATUSES.includes(statusLower);

                            return (
                                <div
                                    key={d.id}
                                    className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-4"
                                >
                                    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-3">
                                        <div>
                                            <h2 className="text-lg font-bold text-slate-900">
                                                {d.food_name || "Food Item"}{" "}
                                                <span className="text-sm font-normal text-slate-500">
                                                    ({d.food_type})
                                                </span>
                                            </h2>
                                            <p className="text-xs text-slate-500 mt-0.5">
                                                Delivery #{d.id} • Donor: {d.donor_name || "—"} • Receiver: {d.receiver_name || "—"}
                                            </p>
                                        </div>
                                        <span
                                            className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
                                                statusLower === "delivered"
                                                    ? "bg-emerald-100 text-emerald-700"
                                                    : statusLower === "cancelled"
                                                    ? "bg-red-100 text-red-700"
                                                    : "bg-amber-100 text-amber-700"
                                            }`}
                                        >
                                            {d.status}
                                        </span>
                                    </div>

                                    <div className="grid sm:grid-cols-2 gap-4 text-sm text-slate-600">
                                        <div>
                                            <p className="text-xs font-semibold uppercase text-slate-400">Pickup</p>
                                            <p className="font-medium text-slate-800">{d.pickup_address || "—"}</p>
                                        </div>
                                        <div>
                                            <p className="text-xs font-semibold uppercase text-slate-400">Drop</p>
                                            <p className="font-medium text-slate-800">
                                                {d.receiver_address || "Address not provided"}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Map + Live Location Sharer (sirf active delivery par) */}
                                    {isActive && (
                                        <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 space-y-3">
                                            <div className="flex flex-wrap items-center justify-between gap-2">
                                                <span className="text-xs font-bold uppercase text-slate-600">
                                                    Live Route & Location
                                                </span>
                                                <LiveLocationSharer
                                                    deliveryId={d.id}
                                                    isActive={isActive}
                                                    onLocationUpdate={(lat, lng, updatedAt) =>
                                                        handleLocalLocationUpdate(d.id, lat, lng, updatedAt)
                                                    }
                                                />
                                            </div>
                                            <DeliveryTrackingMap
                                                pickupLat={d.pickup_latitude}
                                                pickupLng={d.pickup_longitude}
                                                dropLat={d.receiver_latitude}
                                                dropLng={d.receiver_longitude}
                                                riderLat={d.rider_latitude}
                                                riderLng={d.rider_longitude}
                                                updatedAt={d.location_updated_at}
                                                height="240px"
                                            />
                                        </div>
                                    )}

                                    {/* Action Buttons */}
                                    <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-100">
                                        {statusLower === "assigned" && (
                                            <button
                                                disabled={updatingId === d.id}
                                                onClick={() => handleStatusUpdate(d.id, "picked_up")}
                                                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-md transition disabled:opacity-50"
                                            >
                                                Mark Picked Up
                                            </button>
                                        )}
                                        {statusLower === "picked_up" && (
                                            <button
                                                disabled={updatingId === d.id}
                                                onClick={() => handleStatusUpdate(d.id, "out_for_delivery")}
                                                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-md transition disabled:opacity-50"
                                            >
                                                Out for Delivery
                                            </button>
                                        )}
                                        {(statusLower === "picked_up" || statusLower === "out_for_delivery") && (
                                            <button
                                                disabled={updatingId === d.id}
                                                onClick={() => handleStatusUpdate(d.id, "delivered")}
                                                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-md transition disabled:opacity-50"
                                            >
                                                Mark Delivered
                                            </button>
                                        )}
                                        {statusLower === "delivered" && (
                                            <span className="text-xs font-semibold text-emerald-600">
                                                ✅ Delivery Completed
                                            </span>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};

export default MyDeliveries;
































// import React, { useState, useEffect } from "react";
// import { getMyDeliveries, updateDeliveryStatus } from "../../../services/deliveryService";
// import { Link } from "react-router-dom";
// import toast from "react-hot-toast";
// import EmptyState from "../../../components/food/EmptyState";
// import StatusBadge from "../../../components/food/StatusBadge";

// const MyDeliveries = () => {
//     const [deliveries, setDeliveries] = useState([]);
//     const [loading, setLoading] = useState(true);
//     const [updatingId, setUpdatingId] = useState(null); // Kis delivery ka status update ho raha hai

//     // 1. Data Fetch Function
//     const fetchMyDeliveries = async () => {
//         setLoading(true);
//         const result = await getMyDeliveries();
//         if (result.success) {
//             setDeliveries(result.data);
//         } else {
//             toast.error("Failed to load your deliveries.");
//         }
//         setLoading(false);
//     };

//     useEffect(() => {
//         fetchMyDeliveries();
//     }, []);

//     // 2. Status Update Handler
//     const handleStatusUpdate = async (deliveryId, newStatus) => {
//         setUpdatingId(deliveryId);
//         const result = await updateDeliveryStatus(deliveryId, newStatus);
//         setUpdatingId(null);

//         if (result.success) {
//             toast.success(`Status updated to ${newStatus.replace('_', ' ')}!`);
//             fetchMyDeliveries(); // List refresh karein
//         } else {
//             toast.error(result.error?.error || "Failed to update status.");
//         }
//     };

//     // 3. Loading State
//     if (loading) {
//         return <div className="min-h-screen flex items-center justify-center text-xl font-semibold text-gray-600">Loading your deliveries...</div>;
//     }

//     return (
//         <div className="min-h-screen bg-gray-100 p-8">
//             <div className="max-w-6xl mx-auto">
                
//                 {/* Header Section */}
//                 <div className="flex justify-between items-center mb-8">
//                     <h1 className="text-3xl font-bold text-gray-800">My Deliveries</h1>
//                     <Link to="/rider" className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition">
//                         Back to Dashboard
//                     </Link>
//                 </div>

//                 {/* Delivery Cards Grid */}
//                 {deliveries.length === 0 ? (
//                     <EmptyState 
//                         message="You haven't accepted any deliveries yet." 
//                         actionText="Browse Available Deliveries" 
//                         actionLink="/rider/available-deliveries" 
//                     />
//                 ) : (
//                     <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
//                         {deliveries.map((delivery) => (
//                             <div key={delivery.id} className="bg-white rounded-2xl shadow-lg p-5 flex flex-col justify-between">
//                                 <div>
//                                     <div className="flex justify-between items-start mb-3">
//                                         <h3 className="text-lg font-bold text-gray-800">{delivery.food_name}</h3>
//                                         <StatusBadge status={delivery.status} />
//                                     </div>
                                    
//                                     <div className="space-y-2 text-sm text-gray-600">
//                                         <p><strong>Donor:</strong> {delivery.donor_name}</p>
//                                         <p><strong>Receiver:</strong> {delivery.receiver_name}</p>
//                                         <p><strong>Pickup:</strong> {delivery.pickup_address}</p>
//                                         <p><strong>Drop:</strong> {delivery.receiver_address || "Address not provided"}</p>
//                                     </div>
//                                 </div>

//                                 {/* Action Buttons based on Status */}
//                                 <div className="mt-5">
//                                     {delivery.status === 'assigned' && (
//                                         <button
//                                             onClick={() => handleStatusUpdate(delivery.id, 'picked_up')}
//                                             disabled={updatingId === delivery.id}
//                                             className="w-full bg-yellow-500 hover:bg-yellow-600 text-white font-bold py-2 rounded-lg transition"
//                                         >
//                                             {updatingId === delivery.id ? "Updating..." : "Mark as Picked Up"}
//                                         </button>
//                                     )}

//                                     {delivery.status === 'picked_up' && (
//                                         <button
//                                             onClick={() => handleStatusUpdate(delivery.id, 'delivered')}
//                                             disabled={updatingId === delivery.id}
//                                             className="w-full bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 rounded-lg transition"
//                                         >
//                                             {updatingId === delivery.id ? "Updating..." : "Mark as Delivered"}
//                                         </button>
//                                     )}

//                                     {delivery.status === 'delivered' && (
//                                         <p className="text-center text-green-600 font-semibold text-sm">
//                                             ✅ Delivery Completed
//                                         </p>
//                                     )}
//                                 </div>
//                             </div>
//                         ))}
//                     </div>
//                 )}
//             </div>
//         </div>
//     );
// };

// export default MyDeliveries;