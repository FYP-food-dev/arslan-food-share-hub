import React, { useEffect, useState, useCallback } from "react";
import { api } from "../../services/api";
import DeliveryTrackingMap from "./DeliveryTrackingMap";

const ACTIVE_STATUSES = [
    "assigned",
    "picked_up",
    "out_for_delivery",
    "in_transit",
    "picked up",
    "out for delivery",
];

const FoodDeliveryTracker = ({ foodId, height = "240px" }) => {
    const [delivery, setDelivery] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchTracking = useCallback(
        async (silent = false) => {
            if (!foodId) return;
            try {
                if (!silent) setLoading(true);
                const res = await api.get(`deliveries/tracking/food/${foodId}/`);
                setDelivery(res.data);
                setError("");
            } catch (err) {
                const statusCode = err?.response?.status;
                if (statusCode === 404) {
                    setDelivery(null);
                    setError("Abhi tak koi delivery create nahi hui.");
                } else {
                    setError(err?.response?.data?.error || "Tracking load nahi ho saki.");
                }
            } finally {
                if (!silent) setLoading(false);
            }
        },
        [foodId]
    );

    useEffect(() => {
        fetchTracking();
        const interval = setInterval(() => fetchTracking(true), 12000);
        return () => clearInterval(interval);
    }, [fetchTracking]);

    if (loading) {
        return (
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-500 text-center">
                Loading rider tracking...
            </div>
        );
    }

    if (!delivery) {
        return null; // Ya error message dikhana ho to <p className="text-xs text-slate-400">{error}</p>
    }

    const statusLower = (delivery.status || "").toLowerCase();
    const isActive = ACTIVE_STATUSES.includes(statusLower);

    return (
        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                    <p className="text-xs font-bold uppercase text-slate-600">
                        🛵 Rider Tracking
                    </p>
                    <p className="text-xs text-slate-500">
                        Rider: <strong className="text-slate-800">{delivery.rider_username || "Not Assigned"}</strong>
                        {delivery.rider_phone ? ` (${delivery.rider_phone})` : ""}
                    </p>
                </div>
                <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase ${
                        statusLower === "delivered"
                            ? "bg-emerald-100 text-emerald-700"
                            : isActive
                            ? "bg-indigo-100 text-indigo-700"
                            : "bg-slate-200 text-slate-700"
                    }`}
                >
                    {delivery.status}
                </span>
            </div>

            <DeliveryTrackingMap
                pickupLat={delivery.pickup_latitude}
                pickupLng={delivery.pickup_longitude}
                dropLat={delivery.receiver_latitude}
                dropLng={delivery.receiver_longitude}
                riderLat={delivery.rider_latitude}
                riderLng={delivery.rider_longitude}
                updatedAt={delivery.location_updated_at}
                height={height}
            />

            {isActive && !delivery.rider_latitude && (
                <p className="text-[11px] text-amber-600">
                    Rider abhi live location share karne ka intezar hai...
                </p>
            )}
        </div>
    );
};

export default FoodDeliveryTracker;