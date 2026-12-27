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
        const interval = setInterval(() => fetchListings(true), 12000);
        return () => clearInterval(interval);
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
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
                        {listings.map((listing) => (
                            <FoodCard
                                key={listing.id}
                                listing={listing}
                                onDelete={handleDelete}
                            >
                                {(listing.status === "claimed" || listing.status === "completed") && (
                                    <FoodDeliveryTracker foodId={listing.id} height="160px" />
                                )}
                            </FoodCard>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default MyListings;













// import React, { useEffect, useState } from "react";
// import { getMyListings, deleteListing } from "../../../services/foodService";
// import FoodCard from "../../../components/food/FoodCard";
// import EmptyState from "../../../components/food/EmptyState";
// import FoodDeliveryTracker from "../../../components/location/FoodDeliveryTracker";
// import toast from "react-hot-toast";

// const MyListings = () => {
//     const [listings, setListings] = useState([]);
//     const [loading, setLoading] = useState(true);
//     const [error, setError] = useState(null);

//     async function fetchListings() {
//         setLoading(true);
//         const result = await getMyListings();
//         if (result.success) {
//             setListings(result.data);
//         } else {
//             setError(result.error);
//         }
//         setLoading(false);
//     }

//     useEffect(() => {
//         fetchListings();
//     }, []);

//     async function handleDelete(id) {
//         if (!window.confirm("Are you sure you want to delete this listing?")) return;

//         const result = await deleteListing(id);
//         if (result.success) {
//             toast.success("Listing deleted successfully!");
//             fetchListings();
//         } else {
//             toast.error("Error deleting listing.");
//         }
//     }

//     if (loading) {
//         return (
//             <div className="min-h-screen flex items-center justify-center">
//                 Loading...
//             </div>
//         );
//     }

//     return (
//         <div className="min-h-screen bg-gray-100 p-6">
//             <div className="max-w-6xl mx-auto">
//                 <h1 className="text-3xl font-bold text-gray-800 mb-8">My Food Listings</h1>

//                 {error && (
//                     <div className="bg-red-100 text-red-700 p-4 rounded-lg mb-4">
//                         {JSON.stringify(error)}
//                     </div>
//                 )}

//                 {listings.length === 0 ? (
//                     <EmptyState
//                         message="You haven't created any listings yet."
//                         actionText="Create Your First Listing"
//                         actionLink="/dashboard/donor/create-listing"
//                     />
//                 ) : (
//                     <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
//                         {listings.map((listing) => (
//                             <div key={listing.id} className="flex flex-col gap-2">
//                                 <FoodCard
//                                     listing={listing}
//                                     onDelete={handleDelete}
//                                 />

//                                 {(listing.status === "claimed" || listing.status === "completed") && (
//                                     <div className="mt-1">
//                                         <FoodDeliveryTracker foodId={listing.id} height="180px" />
//                                     </div>
//                                 )}
//                             </div>
//                         ))}
//                     </div>
//                 )}
//             </div>
//         </div>
//     );
// };

// export default MyListings;