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

const FoodDeliveryTracker = ({ foodId, height = "160px" }) => {
    const [delivery, setDelivery] = useState(null);
    const [loading, setLoading] = useState(true);

    const fetchTracking = useCallback(
        async (silent = false) => {
            if (!foodId) return;
            try {
                if (!silent) setLoading(true);
                const res = await api.get(`deliveries/tracking/food/${foodId}/`);
                setDelivery(res.data);
            } catch (err) {
                if (err?.response?.status === 404) {
                    setDelivery(null);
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
            <div className="text-xs text-slate-400 text-center py-2">
                Loading rider tracking...
            </div>
        );
    }

    if (!delivery) return null;

    const statusLower = (delivery.status || "").toLowerCase();
    const isActive = ACTIVE_STATUSES.includes(statusLower);

    return (
        <div className="space-y-2 bg-white">
            <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-600 uppercase">
                    🛵 Rider Tracking
                </span>
                <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        statusLower === "delivered"
                            ? "bg-emerald-100 text-emerald-700"
                            : isActive
                            ? "bg-indigo-100 text-indigo-700"
                            : "bg-slate-200 text-slate-600"
                    }`}
                >
                    {delivery.status}
                </span>
            </div>

            <p className="text-[11px] text-slate-500">
                Rider: <strong className="text-slate-800">{delivery.rider_username || "Not Assigned"}</strong>
            </p>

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
        </div>
    );
};

export default FoodDeliveryTracker;