import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { api } from "../../../services/api";
import FoodForm from "../../../components/food/FoodForm";
import LocationPickerMap from "../../../components/location/LocationPickerMap";
import toast from "react-hot-toast";

const toDatetimeLocal = (isoString) => {
    if (!isoString) return "";
    const d = new Date(isoString);
    if (isNaN(d.getTime())) return "";
    const pad = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

const EditListing = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        food_name: "",
        food_type: "",
        description: "",
        quantity: "",
        quantity_unit: "kg",
        address: "",
        latitude: null,
        longitude: null,
        pickup_time: "",
        expiration_date: "",
        image: null,
    });

    const [loadingData, setLoadingData] = useState(true);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchListing = async () => {
            try {
                setLoadingData(true);
                const res = await api.get(`donations/food-listings/${id}/`);
                const data = res.data;
                setFormData({
                    food_name: data.food_name || "",
                    food_type: data.food_type || "",
                    description: data.description || "",
                    quantity: data.quantity || "",
                    quantity_unit: data.quantity_unit || "kg",
                    address: data.address || "",
                    latitude: data.latitude ?? null,
                    longitude: data.longitude ?? null,
                    pickup_time: toDatetimeLocal(data.pickup_time),
                    expiration_date: toDatetimeLocal(data.expiration_date),
                    image: null,
                });
            } catch (err) {
                console.error("Error fetching listing:", err);
                toast.error("Failed to load listing.");
                navigate("/dashboard/donor/my-listings");
            } finally {
                setLoadingData(false);
            }
        };

        fetchListing();
    }, [id, navigate]);

    function handleChange(e) {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    }

    const handleLocationSelect = (lat, lng) => {
        setFormData((prev) => ({
            ...prev,
            latitude: lat,
            longitude: lng,
        }));
    };

    async function handleSubmit(e) {
        e.preventDefault();
        setLoading(true);
        setError(null);

        const fd = new FormData();
        fd.append("food_name", formData.food_name);
        fd.append("food_type", formData.food_type);
        fd.append("description", formData.description);
        fd.append("quantity", parseInt(formData.quantity));
        fd.append("quantity_unit", formData.quantity_unit);
        fd.append("address", formData.address);
        fd.append("pickup_time", new Date(formData.pickup_time).toISOString());
        fd.append("expiration_date", new Date(formData.expiration_date).toISOString());

        if (formData.latitude !== null && formData.latitude !== "") {
            fd.append("latitude", formData.latitude);
        }
        if (formData.longitude !== null && formData.longitude !== "") {
            fd.append("longitude", formData.longitude);
        }
        if (formData.image) {
            fd.append("image", formData.image);
        }

        try {
            await api.patch(`donations/food-listings/${id}/`, fd, {
                headers: { "Content-Type": "multipart/form-data" },
            });
            toast.success("Listing updated successfully!");
            navigate("/dashboard/donor/my-listings");
        } catch (err) {
            console.error("Update listing error:", err);
            const errData = err.response?.data;
            const msg =
                errData?.detail ||
                (typeof errData === "object" ? Object.values(errData).flat().join(" ") : "Update failed.");
            toast.error(msg);
            setError(errData);
        } finally {
            setLoading(false);
        }
    }

    if (loadingData) {
        return <div className="p-8 text-center text-slate-500">Loading listing...</div>;
    }

    return (
        <div className="min-h-screen bg-gray-100 p-6">
            <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-xl p-8">
                <h1 className="text-3xl font-bold text-gray-800 mb-8">Edit Listing</h1>

                {error && (
                    <div className="bg-red-100 text-red-700 p-4 rounded-lg mb-4">
                        <pre>{JSON.stringify(error, null, 2)}</pre>
                    </div>
                )}

                <FoodForm
                    formData={formData}
                    handleChange={handleChange}
                    onSubmit={handleSubmit}
                    loading={loading}
                    submitText="Update Listing"
                />

                {/* ✅ Pickup Location Map */}
                <div className="mt-6">
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Pickup Location Pin
                    </label>
                    <LocationPickerMap
                        latitude={formData.latitude}
                        longitude={formData.longitude}
                        onLocationSelect={handleLocationSelect}
                    />
                </div>
            </div>
        </div>
    );
};

export default EditListing;



























// import React, { useState, useEffect } from "react";
// import { useParams, useNavigate } from "react-router-dom";
// import { getListingById, updateListing } from "../../../services/foodService";
// import FoodForm from "../../../components/food/FoodForm";
// import toast from "react-hot-toast";


// const EditListing = () => {
//     const { id } = useParams();
//     const navigate = useNavigate();
//     const [formData, setFormData] = useState({
//         food_name: "",
//         food_type: "",
//         description: "",
//         quantity: "",
//         quantity_unit: "kg",
//         address: "",
//         pickup_time: "",
//         expiration_date: "",
//     });
//     const [loading, setLoading] = useState(false);
//     const [fetching, setFetching] = useState(true);
//     const [error, setError] = useState(null);

//     useEffect(() => {
//         async function fetchListing() {
//             const result = await getListingById(id);
//             if (result.success) {
//                 const data = result.data;
//                 setFormData({
//                     food_name: data.food_name,
//                     food_type: data.food_type,
//                     description: data.description,
//                     quantity: data.quantity,
//                     quantity_unit: data.quantity_unit,
//                     address: data.address,
//                     pickup_time: data.pickup_time.slice(0, 16), // datetime-local format
//                     expiration_date: data.expiration_date.slice(0, 16),
//                 });
//             } else {
//                 setError(result.error);
//             }
//             setFetching(false);
//         }
//         fetchListing();
//     }, [id]);

//     function handleChange(e) {
//         const { name, value } = e.target;
//         setFormData(prev => ({ ...prev, [name]: value }));
//     }

//     async function handleSubmit(e) {
//         e.preventDefault();
//         setLoading(true);
//         setError(null);

//         const payload = {
//             ...formData,
//             quantity: parseInt(formData.quantity),
//             pickup_time: new Date(formData.pickup_time).toISOString(),
//             expiration_date: new Date(formData.expiration_date).toISOString(),
//         };

//         const result = await updateListing(id, payload);
//         setLoading(false);

//         if (result.success) {
//            // alert("Listing updated successfully!");
//            toast.success("Listing updated successfully!"); // ✅ Success toast
//             navigate("/dashboard/donor/my-listings");
//         } else {
//             setError(result.error);
//         }
//     }

//     if (fetching) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;

//     return (
//         <div className="min-h-screen bg-gray-100 p-6">
//             <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-xl p-8">
//                 <h1 className="text-3xl font-bold text-gray-800 mb-8">Edit Listing</h1>
//                 {error && <div className="bg-red-100 text-red-700 p-4 rounded-lg mb-4">{JSON.stringify(error)}</div>}
//                 <FoodForm
//                     formData={formData}
//                     handleChange={handleChange}
//                     onSubmit={handleSubmit}
//                     loading={loading}
//                     submitText="Update Listing"
//                 />
//             </div>
//         </div>
//     );
// };

// export default EditListing;