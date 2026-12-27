import React, { useEffect, useState } from "react";
import { getMyListings, deleteListing } from "../../../services/foodService";
import FoodCard from "../../../components/food/FoodCard";
import EmptyState from "../../../components/food/EmptyState";
import FoodDeliveryTracker from "../../../components/location/FoodDeliveryTracker";
import toast from "react-hot-toast";

const MyListings = () => {
    const [listings, setListings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // ✅ Map Modal ke liye selected food listing ID
    const [trackingFoodId, setTrackingFoodId] = useState(null);

    async function fetchListings(silent = false) {
        if (!silent) setLoading(true);
        const result = await getMyListings();
        if (result.success) {
            setListings(result.data);
        } else {
            setError(result.error);
        }
        if (!silent) setLoading(false);
    }

    useEffect(() => {
        fetchListings();
    }, []);

    async function handleDelete(id) {
        if (!window.confirm("Are you sure you want to delete this listing?")) return;

        const result = await deleteListing(id);
        if (result.success) {
            toast.success("Listing deleted successfully!");
            fetchListings();
        } else {
            toast.error("Error deleting listing.");
        }
    }

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                Loading...
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-100 p-6">
            <div className="max-w-6xl mx-auto">
                <h1 className="text-3xl font-bold text-gray-800 mb-8">My Food Listings</h1>

                {error && (
                    <div className="bg-red-100 text-red-700 p-4 rounded-lg mb-4">
                        {JSON.stringify(error)}
                    </div>
                )}

                {listings.length === 0 ? (
                    <EmptyState
                        message="You haven't created any listings yet."
                        actionText="Create Your First Listing"
                        actionLink="/dashboard/donor/create-listing"
                    />
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-start">
                        {listings.map((listing) => (
                            <FoodCard
                                key={listing.id}
                                listing={listing}
                                onDelete={handleDelete}
                                onViewMap={(foodId) => setTrackingFoodId(foodId)}
                            />
                        ))}
                    </div>
                )}
            </div>

            {/* ✅ Rider Tracking Modal */}
            {trackingFoodId && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl shadow-2xl max-w-xl w-full p-5 relative max-h-[90vh] overflow-y-auto">
                        <div className="flex items-center justify-between mb-3 border-b pb-2">
                            <h3 className="text-lg font-bold text-gray-800">
                                📍 Live Rider Tracking
                            </h3>
                            <button
                                onClick={() => setTrackingFoodId(null)}
                                className="text-gray-400 hover:text-gray-700 text-2xl leading-none"
                            >
                                ✕
                            </button>
                        </div>

                        <FoodDeliveryTracker foodId={trackingFoodId} height="280px" />
                    </div>
                </div>
            )}
        </div>
    );
};

export default MyListings;