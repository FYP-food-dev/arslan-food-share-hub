import React, { useEffect, useRef, useState } from 'react';
import { api } from '../../services/api';
import toast from 'react-hot-toast';

const LiveLocationSharer = ({ deliveryId, isActive, onLocationUpdate }) => {
    const [sharing, setSharing] = useState(false);
    const [lastSent, setLastSent] = useState(null);
    const watchIdRef = useRef(null);
    const lastSentTimeRef = useRef(0);
    const lastCoordsRef = useRef(null);

    const haversineMeters = (lat1, lon1, lat2, lon2) => {
        const R = 6371e3;
        const toRad = (v) => (v * Math.PI) / 180;
        const dLat = toRad(lat2 - lat1);
        const dLon = toRad(lon2 - lon1);
        const a =
            Math.sin(dLat / 2) ** 2 +
            Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
        return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    };

    const sendLocation = async (lat, lng) => {
        try {
            const res = await api.patch(`deliveries/${deliveryId}/location/`, {
                latitude: lat,
                longitude: lng,
            });
            setLastSent(new Date());
            if (onLocationUpdate) onLocationUpdate(lat, lng, res.data.location_updated_at);
        } catch (err) {
            console.error('Location update failed:', err?.response?.data || err.message);
        }
    };

    const startSharing = () => {
        if (!navigator.geolocation) {
            toast.error('Geolocation not supported on this device.');
            return;
        }
        setSharing(true);
        watchIdRef.current = navigator.geolocation.watchPosition(
            (pos) => {
                const { latitude, longitude } = pos.coords;
                const now = Date.now();
                const moved = lastCoordsRef.current
                    ? haversineMeters(
                          lastCoordsRef.current[0],
                          lastCoordsRef.current[1],
                          latitude,
                          longitude
                      )
                    : Infinity;

                // Har 12 sec ya 30m+ move par bhejein
                if (now - lastSentTimeRef.current > 12000 || moved > 30) {
                    lastSentTimeRef.current = now;
                    lastCoordsRef.current = [latitude, longitude];
                    sendLocation(latitude, longitude);
                }
            },
            (err) => {
                console.error('Watch position error:', err);
                toast.error('Location permission required for live tracking.');
                stopSharing();
            },
            { enableHighAccuracy: true, maximumAge: 5000, timeout: 15000 }
        );
    };

    const stopSharing = () => {
        if (watchIdRef.current !== null) {
            navigator.geolocation.clearWatch(watchIdRef.current);
            watchIdRef.current = null;
        }
        setSharing(false);
    };

    useEffect(() => {
        return () => stopSharing();
    }, []);

    useEffect(() => {
        if (!isActive) stopSharing();
    }, [isActive]);

    return (
        <div className="flex flex-wrap items-center gap-3 text-xs">
            {sharing ? (
                <button
                    type="button"
                    onClick={stopSharing}
                    className="px-3 py-1.5 rounded-md bg-red-600 hover:bg-red-700 text-white font-semibold"
                >
                    Stop Live Location
                </button>
            ) : (
                <button
                    type="button"
                    onClick={startSharing}
                    disabled={!isActive}
                    className="px-3 py-1.5 rounded-md bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold"
                >
                    Share Live Location
                </button>
            )}
            {lastSent && (
                <span className="text-[11px] text-slate-500">
                    Last updated: {lastSent.toLocaleTimeString()}
                </span>
            )}
        </div>
    );
};

export default LiveLocationSharer;