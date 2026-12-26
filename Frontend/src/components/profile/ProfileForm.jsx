import React, { useState, useEffect } from "react";
import ProfileField from "./ProfileField";
import LocationPickerMap from "../location/LocationPickerMap";
import { CreateProfile, UpdateProfile, GetProfile } from "../../services/profileservice";
import toast from "react-hot-toast";

const ProfileForm = ({ activeRole }) => {
    const [previewImage, setPreviewImage] = useState(null);
    const [existProfile, setExistProfile] = useState(false);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [profileData, setProfileData] = useState({
        username: "",
        email: "",
        phone: "",
        address: "",
        latitude: null,
        longitude: null,
        // Donor
        organization: "",
        organization_address: "",
        // Rider
        vehicle_type: "",
        vehicle_number: "",
        availability: false,
        // common
        profile_picture: null,
    });

    useEffect(() => {
        async function fetchData() {
            try {
                setLoading(true);
                const result = await GetProfile();
                const data = result?.data;

                if (data?.profile) {
                    setProfileData({
                        username: data.profile.username || "",
                        email: data.profile.email || "",
                        phone: data.profile.phone || "",
                        address: data.profile.address || "",
                        latitude: data.profile.latitude ?? null,
                        longitude: data.profile.longitude ?? null,
                        organization: data.profile.organization || "",
                        organization_address: data.profile.organization_address || "",
                        vehicle_type: data.profile.vehicle_type || "",
                        vehicle_number: data.profile.vehicle_number || "",
                        availability: data.profile.availability || false,
                        profile_picture: null,
                    });

                    if (typeof data.profile.profile_picture === "string" && data.profile.profile_picture) {
                        setPreviewImage(data.profile.profile_picture);
                    }
                }

                setExistProfile(Boolean(data?.exists));
            } catch (error) {
                console.error("Error fetching profile:", error);
            } finally {
                setLoading(false);
            }
        }

        fetchData();
    }, [activeRole]);

    function getPayload() {
        const base = {
            username: profileData.username,
            email: profileData.email,
            phone: profileData.phone,
            address: profileData.address,
            latitude: profileData.latitude ?? "",
            longitude: profileData.longitude ?? "",
            profile_picture: profileData.profile_picture,
        };

        if (activeRole === "Donor") {
            return {
                ...base,
                organization: profileData.organization,
                organization_address: profileData.organization_address,
            };
        }

        if (activeRole === "Rider") {
            return {
                ...base,
                vehicle_type: profileData.vehicle_type,
                vehicle_number: profileData.vehicle_number,
                availability: profileData.availability,
            };
        }

        return base;
    }

    async function submitProfile(event) {
        event.preventDefault();
        if (saving) return;
        setSaving(true);

        const payload = getPayload();
        const result = existProfile
            ? await UpdateProfile(payload)
            : await CreateProfile(payload);

        setSaving(false);

        if (result && (result.status === 200 || result.status === 201 || result.success)) {
            setExistProfile(true);

            const updatedProfile = result.data?.profile || {};
            if (updatedProfile.profile_picture) {
                localStorage.setItem("profile_picture", updatedProfile.profile_picture);
            }

            try {
                const storedUser = JSON.parse(localStorage.getItem("user") || "{}");
                const mergedUser = {
                    ...storedUser,
                    username: updatedProfile.username || storedUser.username,
                    email: updatedProfile.email || storedUser.email,
                    profile_picture: updatedProfile.profile_picture || storedUser.profile_picture || "",
                };
                localStorage.setItem("user", JSON.stringify(mergedUser));
            } catch (e) {
                console.error("localStorage user update error:", e);
            }

            window.dispatchEvent(new Event("profile-updated"));
            toast.success(
                existProfile ? "Profile updated successfully!" : "Profile saved successfully!"
            );
        } else {
            const errMsg =
                result?.response?.data?.detail ||
                result?.detail ||
                "Profile save failed. Please check fields.";
            console.error("Profile save error:", result);
            toast.error(errMsg);
        }
    }

    function handleChange(event) {
        const { name, value } = event.target;
        setProfileData((prev) => ({
            ...prev,
            [name]: value,
        }));
    }

    function handleImageChange(event) {
        const file = event.target.files[0];
        if (!file) return;

        setProfileData((prev) => ({
            ...prev,
            profile_picture: file,
        }));
        setPreviewImage(URL.createObjectURL(file));
    }

    function handleAvailabilityChange(event) {
        setProfileData((prev) => ({
            ...prev,
            availability: event.target.checked,
        }));
    }

    const handleLocationSelect = (lat, lng) => {
        setProfileData((prev) => ({
            ...prev,
            latitude: lat,
            longitude: lng,
        }));
    };

    if (loading) {
        return <div className="text-center py-10 text-gray-500">Loading profile...</div>;
    }

    return (
        <div className="min-h-screen bg-gray-100 flex items-center justify-center py-8">
            <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl p-8">
                <h1 className="text-2xl font-bold text-center text-gray-800 mb-8">
                    Profile
                </h1>

                <form className="space-y-3" onSubmit={submitProfile}>
                    {/* Profile Picture */}
                    <div className="flex flex-col items-center mb-6">
                        <label htmlFor="profile_picture" className="relative cursor-pointer group">
                            <div className="w-32 h-32 rounded-full border-4 border-green-500 overflow-hidden flex items-center justify-center bg-gray-100 group-hover:border-green-600 transition">
                                {previewImage ? (
                                    <img src={previewImage} alt="Profile" className="w-full h-full object-cover" />
                                ) : (
                                    <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        className="w-16 h-16 text-green-500"
                                        fill="currentColor"
                                        viewBox="0 0 24 24"
                                    >
                                        <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
                                    </svg>
                                )}
                            </div>

                            <div className="absolute bottom-0 right-0 bg-green-500 text-white rounded-full p-2 shadow-md group-hover:bg-green-600 transition">
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    className="w-4 h-4"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                    strokeWidth={2}
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
                                    />
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"
                                    />
                                </svg>
                            </div>
                        </label>

                        <input
                            id="profile_picture"
                            type="file"
                            name="profile_picture"
                            accept="image/*"
                            onChange={handleImageChange}
                            className="hidden"
                        />
                    </div>

                    <ProfileField
                        label="Username"
                        name="username"
                        value={profileData.username}
                        onChange={handleChange}
                    />

                    <ProfileField
                        label="Email"
                        name="email"
                        value={profileData.email}
                        onChange={handleChange}
                    />

                    <ProfileField
                        label="Phone"
                        name="phone"
                        value={profileData.phone}
                        onChange={handleChange}
                    />

                    <ProfileField
                        label="Address"
                        name="address"
                        value={profileData.address}
                        onChange={handleChange}
                    />

                    {/* ✅ Base Location Map */}
                    <div className="pt-2">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Base Location Pin
                        </label>
                        <LocationPickerMap
                            latitude={profileData.latitude}
                            longitude={profileData.longitude}
                            onLocationSelect={handleLocationSelect}
                            height="220px"
                        />
                    </div>

                    {activeRole === "Donor" && (
                        <>
                            <ProfileField
                                label="Organization"
                                name="organization"
                                value={profileData.organization}
                                onChange={handleChange}
                            />
                            <ProfileField
                                label="Organization Address"
                                name="organization_address"
                                value={profileData.organization_address}
                                onChange={handleChange}
                            />
                        </>
                    )}

                    {activeRole === "Rider" && (
                        <>
                            <ProfileField
                                label="Vehicle Type"
                                name="vehicle_type"
                                value={profileData.vehicle_type}
                                onChange={handleChange}
                            />
                            <ProfileField
                                label="Vehicle Number"
                                name="vehicle_number"
                                value={profileData.vehicle_number}
                                onChange={handleChange}
                            />
                            <label className="flex items-center gap-2 text-sm text-gray-700">
                                <input
                                    type="checkbox"
                                    name="availability"
                                    checked={profileData.availability || false}
                                    onChange={handleAvailabilityChange}
                                />
                                Available for delivery
                            </label>
                        </>
                    )}

                    <button
                        className="w-full bg-green-500 hover:bg-green-600 disabled:opacity-60 text-white font-bold py-3 rounded-lg transition mt-2"
                        type="submit"
                        disabled={saving}
                    >
                        {saving
                            ? "Saving..."
                            : existProfile
                            ? "Update Profile"
                            : "Save Profile"}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default ProfileForm;