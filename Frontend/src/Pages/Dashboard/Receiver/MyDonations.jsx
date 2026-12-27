import React, { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { api } from "../../../services/api";
import DeliveryTrackingMap from "../../../components/location/DeliveryTrackingMap";
import FeedbackForm from "../../../components/feedback/FeedbackForm";
import toast from "react-hot-toast";

const ACTIVE_DELIVERY_STATUSES = [
    "assigned",
    "picked_up",
    "out_for_delivery",
    "in_transit",
    "picked up",
    "out for delivery",
];

const MyDonations = () => {
    const [claims, setClaims] = useState([]);
    const [loading, setLoading] = useState(true);

    // Feedback Modal State
    const [feedbackDonationId, setFeedbackDonationId] = useState(null);

    const fetchClaims = useCallback(async (silent = false) => {
        try {
            if (!silent) setLoading(true);
            let res;
            try {
                res = await api.get("donations/my-claims/");
            } catch {
                try {
                    res = await api.get("donations/my-donations/");
                } catch {
                    res = await api.get("donations/");
                }
            }
            const data = Array.isArray(res.data) ? res.data : res.data?.results || [];
            setClaims(data);
        } catch (error) {
            console.error("Error fetching claims:", error);
            if (!silent) setClaims([]);
        } finally {
            if (!silent) setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchClaims();

        // Active deliveries ke liye har 12 sec par silent refresh (live tracking)
        const interval = setInterval(() => {
            fetchClaims(true);
        }, 12000);

        return () => clearInterval(interval);
    }, [fetchClaims]);

    const getStatusBadge = (status) => {
        const s = (status || "").toLowerCase();
        if (s === "completed" || s === "delivered")
            return "bg-blue-100 text-blue-700 border-blue-200";
        if (s === "claimed" || s === "assigned" || s === "picked_up" || s === "out_for_delivery")
            return "bg-amber-100 text-amber-700 border-amber-200";
        if (s === "cancelled" || s === "rejected")
            return "bg-red-100 text-red-700 border-red-200";
        return "bg-slate-100 text-slate-600 border-slate-200";
    };

    const getDeliveryStatusBadge = (status) => {
        const s = (status || "").toLowerCase();
        if (s === "delivered" || s === "completed")
            return "bg-emerald-100 text-emerald-700";
        if (s === "cancelled")
            return "bg-red-100 text-red-700";
        if (ACTIVE_DELIVERY_STATUSES.includes(s))
            return "bg-indigo-100 text-indigo-700";
        return "bg-slate-100 text-slate-600";
    };

    const isDeliveryActive = (status) => {
        const s = (status || "").toLowerCase();
        return ACTIVE_DELIVERY_STATUSES.includes(s);
    };

    return (
        <div className="min-h-screen bg-[#f8fafc] p-4 sm:p-8 font-sans">
            <div className="max-w-6xl mx-auto space-y-6">
                {/* Header */}
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
                            My Claims (History)
                        </h1>
                        <p className="text-sm text-slate-500 mt-1">
                            Track your claimed food, view Rider live location, and submit feedback.
                        </p>
                    </div>
                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => fetchClaims()}
                            className="px-4 py-2 bg-white border border-slate-300 hover:border-emerald-500 text-slate-700 text-sm font-semibold rounded-lg shadow-sm transition"
                        >
                            Refresh
                        </button>
                        <Link
                            to="/receiver"
                            className="px-4 py-2 bg-slate-700 hover:bg-slate-800 text-white text-sm font-semibold rounded-lg transition"
                        >
                            Back to Dashboard
                        </Link>
                    </div>
                </div>

                {/* Content */}
                {loading ? (
                    <div className="bg-white rounded-xl border border-slate-200 p-10 text-center text-slate-500">
                        Loading your claims...
                    </div>
                ) : claims.length === 0 ? (
                    <div className="bg-white rounded-xl border border-slate-200 p-10 text-center">
                        <p className="text-slate-700 font-semibold">No food claims yet</p>
                        <p className="text-sm text-slate-500 mt-1">
                            Browse available food to claim your first meal.
                        </p>
                        <Link
                            to="/receiver/available-food"
                            className="inline-block mt-4 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-lg transition"
                        >
                            Browse Available Food
                        </Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {claims.map((claim) => {
                            const delivery = claim.delivery || null;
                            const active = delivery ? isDeliveryActive(delivery.status) : false;
                            const hasCoords =
                                delivery &&
                                (delivery.pickup_latitude ||
                                    delivery.receiver_latitude ||
                                    delivery.rider_latitude);

                            const showMap =
                                delivery &&
                                (active || delivery.rider_latitude || delivery.location_updated_at);

                            const isCompleted =
                                (claim.status || "").toLowerCase() === "completed" ||
                                (delivery && (delivery.status || "").toLowerCase() === "delivered");

                            return (
                                <div
                                    key={claim.id}
                                    className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col justify-between"
                                >
                                    <div>
                                        {/* Image */}
                                        <div className="h-44 bg-slate-100 relative overflow-hidden">
                                            {claim.food_image ? (
                                                <img
                                                    src={claim.food_image}
                                                    alt={claim.food_name || "Food"}
                                                    className="w-full h-full object-cover"
                                                    onError={(e) => {
                                                        e.target.style.display = "none";
                                                    }}
                                                />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center text-slate-400 text-sm">
                                                    No Image Available
                                                </div>
                                            )}
                                            <span
                                                className={`absolute top-3 right-3 px-3 py-1 rounded-full text-xs font-bold uppercase border ${getStatusBadge(
                                                    claim.status
                                                )}`}
                                            >
                                                {claim.status}
                                            </span>
                                        </div>

                                        {/* Details */}
                                        <div className="p-5 space-y-2">
                                            <div className="flex items-start justify-between gap-2">
                                                <div>
                                                    <h2 className="text-lg font-bold text-slate-900">
                                                        {claim.food_name || "Food Item"}
                                                    </h2>
                                                    <p className="text-xs text-slate-500">
                                                        Donor: {claim.donor_name || "—"}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="text-sm text-slate-700 space-y-1 pt-1">
                                                <p>
                                                    <span className="font-semibold">Quantity:</span>{" "}
                                                    {claim.quantity}
                                                </p>
                                                <p className="text-xs text-slate-500">
                                                    Claimed On:{" "}
                                                    {claim.created_at
                                                        ? new Date(claim.created_at).toLocaleString()
                                                        : "—"}
                                                </p>
                                            </div>

                                            {/* Delivery / Rider Info */}
                                            {delivery && (
                                                <div className="mt-3 pt-3 border-t border-slate-100 space-y-1.5 text-xs">
                                                    <div className="flex items-center justify-between">
                                                        <span className="font-semibold text-slate-500 uppercase">
                                                            Delivery Status
                                                        </span>
                                                        <span
                                                            className={`px-2.5 py-0.5 rounded-full font-bold uppercase ${getDeliveryStatusBadge(
                                                                delivery.status
                                                            )}`}
                                                        >
                                                            {delivery.status}
                                                        </span>
                                                    </div>

                                                    <p className="text-slate-700">
                                                        <span className="font-semibold">Rider:</span>{" "}
                                                        {delivery.rider_username || "Not Assigned yet"}
                                                        {delivery.rider_phone
                                                            ? ` (${delivery.rider_phone})`
                                                            : ""}
                                                    </p>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Tracking Map + Feedback Button */}
                                    <div className="p-5 pt-0 space-y-4">
                                        {showMap && (
                                            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-2">
                                                <div className="flex items-center justify-between">
                                                    <span className="text-xs font-bold uppercase text-slate-600">
                                                        🛵 Rider Live Tracking
                                                    </span>
                                                    {active && (
                                                        <span className="text-[11px] text-emerald-600 font-semibold">
                                                            Live • auto-updates
                                                        </span>
                                                    )}
                                                </div>

                                                <DeliveryTrackingMap
                                                    pickupLat={delivery.pickup_latitude}
                                                    pickupLng={delivery.pickup_longitude}
                                                    dropLat={delivery.receiver_latitude}
                                                    dropLng={delivery.receiver_longitude}
                                                    riderLat={delivery.rider_latitude}
                                                    riderLng={delivery.rider_longitude}
                                                    updatedAt={delivery.location_updated_at}
                                                    height="210px"
                                                />

                                                {!delivery.rider_latitude && active && (
                                                    <p className="text-[11px] text-amber-600">
                                                        Rider abhi live location share nahi kar raha.
                                                    </p>
                                                )}
                                            </div>
                                        )}

                                        {!hasCoords && delivery && active && (
                                            <p className="text-xs text-slate-400 italic">
                                                Map coordinates update hote hi yahan live route dikhega.
                                            </p>
                                        )}

                                        {/* Feedback Button for completed claims */}
                                        {isCompleted && (
                                            <button
                                                onClick={() => setFeedbackDonationId(claim.id)}
                                                className="w-full py-2.5 px-4 bg-amber-500 hover:bg-amber-600 text-white text-sm font-bold rounded-lg transition shadow-sm"
                                            >
                                                ⭐ Give Feedback
                                            </button>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Feedback Modal */}
            {feedbackDonationId && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 relative">
                        <button
                            onClick={() => setFeedbackDonationId(null)}
                            className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 text-xl"
                        >
                            ✕
                        </button>
                        <h3 className="text-lg font-bold text-slate-900 mb-4">
                            Give Feedback
                        </h3>
                        <FeedbackForm
                            donationId={feedbackDonationId}
                            onSuccess={() => {
                                setFeedbackDonationId(null);
                                toast.success("Feedback submitted!");
                                fetchClaims();
                            }}
                            onCancel={() => setFeedbackDonationId(null)}
                        />
                    </div>
                </div>
            )}
        </div>
    );
};

export default MyDonations;




























// import React, { useState, useEffect } from "react";
// import { getMyDonations } from "../../../services/donationService";
// import { Link } from "react-router-dom";
// import toast from "react-hot-toast";
// import EmptyState from "../../../components/food/EmptyState";
// import StatusBadge from "../../../components/food/StatusBadge";
// import FeedbackForm from "../../../components/feedback/FeedbackForm";

// const MyDonations = () => {
//     const [donations, setDonations] = useState([]);
//     const [loading, setLoading] = useState(true);
//     const [selectedDonation, setSelectedDonation] = useState(null); // ✅ Modal state

//     // 1. Data Fetch Function
//     const fetchMyDonations = async () => {
//         setLoading(true);
//         const result = await getMyDonations();
//         if (result.success) {
//             setDonations(result.data);
//         } else {
//             toast.error("Failed to load your history.");
//         }
//         setLoading(false);
//     };

//     useEffect(() => {
//         fetchMyDonations();
//     }, []);

//     // 2. Loading State
//     if (loading) {
//         return <div className="min-h-screen flex items-center justify-center text-xl font-semibold text-gray-600">Loading history...</div>;
//     }

//     return (
//         <div className="min-h-screen bg-gray-100 p-8">
//             <div className="max-w-6xl mx-auto">
                
//                 {/* Header */}
//                 <div className="flex justify-between items-center mb-8">
//                     <h1 className="text-3xl font-bold text-gray-800">My Claims (History)</h1>
//                     <Link to="/receiver" className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition">
//                         Back to Dashboard
//                     </Link>
//                 </div>

//                 {/* Donation Grid */}
//                 {donations.length === 0 ? (
//                     <EmptyState 
//                         message="You haven't claimed any food yet." 
//                         actionText="Browse Available Food" 
//                         actionLink="/receiver/available-food" 
//                     />
//                 ) : (
//                     <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
//                         {donations.map((donation) => {
//                             const imageUrl = donation.food_image ? donation.food_image : null;

//                             return (
//                                 <div key={donation.id} className="bg-white rounded-2xl shadow-lg overflow-hidden flex flex-col justify-between hover:shadow-xl transition">
                                    
//                                     {/* Image */}
//                                     <div className="h-40 bg-gray-200 flex items-center justify-center">
//                                         {imageUrl ? (
//                                             <img src={imageUrl} alt={donation.food_name} className="w-full h-full object-cover" />
//                                         ) : (
//                                             <svg className="w-12 h-12 text-gray-400" fill="currentColor" viewBox="0 0 24 24">
//                                                 <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z"/>
//                                             </svg>
//                                         )}
//                                     </div>

//                                     {/* Content */}
//                                     <div className="p-5 flex-grow">
//                                         <div className="flex justify-between items-start mb-3">
//                                             <h3 className="text-lg font-bold text-gray-800">{donation.food_name}</h3>
//                                             <StatusBadge status={donation.status} />
//                                         </div>
//                                         <div className="space-y-1 text-sm text-gray-600">
//                                             <p><strong>Donor:</strong> {donation.donor_name}</p>
//                                             <p><strong>Quantity:</strong> {donation.quantity}</p>
//                                             <p><strong>Claimed On:</strong> {new Date(donation.created_at).toLocaleString()}</p>
//                                         </div>
//                                     </div>

//                                     {/* Footer with Button */}
//                                     <div className="px-5 pb-5 pt-2 border-t border-gray-100 flex flex-col gap-2">
//                                         {/* ✅ Give Feedback Button (sirf completed par) */}
//                                         {donation.status === "completed" && (
//                                             <button
//                                                 onClick={() => setSelectedDonation(donation)}
//                                                 className="w-full bg-yellow-500 hover:bg-yellow-600 text-white font-bold py-2 rounded-lg transition"
//                                             >
//                                                 ⭐ Give Feedback
//                                             </button>
//                                         )}
                                        
//                                         <p className="text-xs text-green-600 font-semibold text-center">
//                                             ✅ Successfully Claimed
//                                         </p>
//                                     </div>
//                                 </div>
//                             );
//                         })}
//                     </div>
//                 )}
//             </div>

//             {/* ✅ Modal (Agar donation select hui hai toh) */}
//             {selectedDonation && (
//                 <FeedbackForm 
//                     donationId={selectedDonation.id} 
//                     recipientId={selectedDonation.donor} // Donor ki ID (backend se aa rahi hai)
//                     onClose={() => setSelectedDonation(null)} 
//                     onSuccess={fetchMyDonations} 
//                 />
//             )}
//         </div>
//     );
// };

// export default MyDonations;







// import React, { useState, useEffect } from "react";
// import { getMyDonations } from "../../../services/donationService";
// import { Link } from "react-router-dom";
// import toast from "react-hot-toast";
// import EmptyState from "../../../components/food/EmptyState";
// import StatusBadge from "../../../components/food/StatusBadge";
// import FeedbackForm from "../../../components/feedback/FeedbackForm";

// const MyDonations = () => {
//     const [donations, setDonations] = useState([]);
//     const [loading, setLoading] = useState(true);
//     const [selectedDonation, setSelectedDonation] = useState(null); 

//     // 1. Data Fetch Function
//     useEffect(() => {
//         const fetchMyDonations = async () => {
//             setLoading(true);
//             const result = await getMyDonations();
//             if (result.success) {
//                 setDonations(result.data);
//             } else {
//                 toast.error("Failed to load your history.");
//             }
//             setLoading(false);
//         };

//         fetchMyDonations();
//     }, []);

//     // 2. Loading State
//     if (loading) {
//         return <div className="min-h-screen flex items-center justify-center text-xl font-semibold text-gray-600">Loading history...</div>;
//     }

//     return (
//         <div className="min-h-screen bg-gray-100 p-8">
//             <div className="max-w-6xl mx-auto">
                
//                 {/* Header Section */}
//                 <div className="flex justify-between items-center mb-8">
//                     <h1 className="text-3xl font-bold text-gray-800">My Claims (History)</h1>
//                     <Link to="/receiver" className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition">
//                         Back to Dashboard
//                     </Link>
//                 </div>

//                 {/* Donation History Grid */}
//                 {donations.length === 0 ? (
//                     <EmptyState 
//                         message="You haven't claimed any food yet." 
//                         actionText="Browse Available Food" 
//                         actionLink="/receiver/available-food" 
//                     />
//                 ) : (
//                     <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
//                         {/* ✅ LOOP YAHAN SHURU HOTA HAI */}
//                             {donations.map((donation) => {
//                                 const imageUrl = donation.food_image ? donation.food_image  // ✅ Seedha backend ka URL use karein
//                                 : null;

//                             return (
//                                 <div key={donation.id} className="bg-white rounded-2xl shadow-lg overflow-hidden flex flex-col justify-between hover:shadow-xl transition">
                                    
//                                     {/* ✅ 1. IMAGE SECTION */}
//                                     <div className="h-40 bg-gray-200 flex items-center justify-center">
//                                         {imageUrl ? (
//                                             <img 
//                                                 src={imageUrl} 
//                                                 alt={donation.food_name} 
//                                                 className="w-full h-full object-cover" 
//                                             />
//                                         ) : (
//                                             <svg className="w-12 h-12 text-gray-400" fill="currentColor" viewBox="0 0 24 24">
//                                                 <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z"/>
//                                             </svg>
//                                         )}
//                                     </div>

//                                     {/* ✅ 2. CONTENT SECTION */}
//                                     <div className="p-5 flex-grow">
//                                         <div className="flex justify-between items-start mb-3">
//                                             <h3 className="text-lg font-bold text-gray-800">{donation.food_name}</h3>
//                                             <StatusBadge status={donation.status} />
//                                         </div>
                                        
//                                         <div className="space-y-1 text-sm text-gray-600">
//                                             <p><strong>Donor:</strong> {donation.donor_name}</p>
//                                             <p><strong>Quantity:</strong> {donation.quantity}</p>
//                                             <p><strong>Claimed On:</strong> {new Date(donation.created_at).toLocaleString()}</p>
//                                         </div>
//                                     </div>
                                    
//                                     {/* ✅ 3. FOOTER SECTION */}
//                                     <div className="px-5 pb-5 pt-2 border-t border-gray-100">
//                                         <p className="text-xs text-green-600 font-semibold">
//                                             ✅ Successfully Claimed
//                                         </p>
//                                     </div>
//                                 </div>
//                             );
//                         })}
//                     </div>
//                 )}
//             </div>
//         </div>
//     );
// };

// export default MyDonations;
















// // import React, { useState, useEffect } from "react";
// // import { getMyDonations } from "../../../services/donationService";
// // import { Link } from "react-router-dom";
// // import toast from "react-hot-toast";
// // import EmptyState from "../../../components/food/EmptyState";
// // import StatusBadge from "../../../components/food/StatusBadge";

// // const MyDonations = () => {
// //     const [donations, setDonations] = useState([]);
// //     const [loading, setLoading] = useState(true);
// //     // ✅ Image URL yahan banayein
// //     const imageUrl = donation.food_image 
// //     //    ? `http://127.0.0.1:8000${donation.food_image}` 
// //         : null;

// //     // 1. Data Fetch Function
// //     useEffect(() => {
// //         const fetchMyDonations = async () => {
// //             setLoading(true);
// //             const result = await getMyDonations();
// //             if (result.success) {
// //                 setDonations(result.data);
// //             } else {
// //                 toast.error("Failed to load your history.");
// //             }
// //             setLoading(false);
// //         };

// //         fetchMyDonations();
// //     }, []);

// //     // 2. Loading State
// //     if (loading) {
// //         return <div className="min-h-screen flex items-center justify-center text-xl font-semibold text-gray-600">Loading history...</div>;
// //     }

   
// //     return (
// //         <div className="min-h-screen bg-gray-100 p-8">
// //             <div className="max-w-6xl mx-auto">
                
// //                 {/* Header Section */}
// //                 <div className="flex justify-between items-center mb-8">
// //                     <h1 className="text-3xl font-bold text-gray-800">My Claims (History)</h1>
// //                     <Link to="/receiver" className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition">
// //                         Back to Dashboard
// //                     </Link>
// //                 </div>

// //                 {/* Donation History Grid */}
// //                 {donations.length === 0 ? (
// //                     <EmptyState 
// //                         message="You haven't claimed any food yet." 
// //                         actionText="Browse Available Food" 
// //                         actionLink="/receiver/available-food" 
// //                     />
// //                 ) : (
// //                     <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
// //                         {donations.map((donation) => (
                           
// //                             <div key={donation.id} className="bg-white rounded-2xl shadow-lg p-5 flex flex-col justify-between">
// //                                 {/* ✅ 1. IMAGE SECTION (Sabse Upar) */}
// //             <div className="h-40 bg-gray-200 flex items-center justify-center">
// //                 {imageUrl ? (
// //                     <img 
// //                         src={imageUrl} 
// //                         alt={donation.food_name} 
// //                         className="w-full h-full object-cover" 
// //                     />
// //                 ) : (
// //                     <svg className="w-12 h-12 text-gray-400" fill="currentColor" viewBox="0 0 24 24">
// //                         <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z"/>
// //                     </svg>
// //                 )}
// //             </div>
// //                                 <div>
                                    
// //                                     <div className="flex justify-between items-start mb-3">
// //                                         <h3 className="text-lg font-bold text-gray-800">{donation.food_name}</h3>
// //                                         <StatusBadge status={donation.status} />
// //                                     </div>
                                    
// //                                     <div className="space-y-1 text-sm text-gray-600">
// //                                         <p><strong>Donor:</strong> {donation.donor_name}</p>
// //                                         <p><strong>Quantity:</strong> {donation.quantity}</p>
// //                                         <p><strong>Claimed On:</strong> {new Date(donation.created_at).toLocaleString()}</p>
// //                                     </div>
// //                                 </div>
                                
// //                                 {/* Additional Info / Action */}
// //                                 <div className="mt-4 pt-4 border-t border-gray-100">
// //                                     <p className="text-xs text-green-600 font-semibold">
// //                                         ✅ Successfully Claimed
// //                                     </p>
// //                                 </div>
// //                             </div>
// //                         ))}
// //                     </div>
// //                 )}
// //             </div>
// //         </div>
// //     );
// // };

// // export default MyDonations;