import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import '../../utils/leafletFix';

// Custom colored icons
const pickupIcon = new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
});

const dropIcon = new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
});

const riderIcon = new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
});

function FitBounds({ points }) {
    const map = useMap();
    useEffect(() => {
        const valid = points.filter((p) => Array.isArray(p) && p[0] && p[1]);
        if (valid.length > 0) {
            map.fitBounds(valid, { padding: [40, 40] });
        }
    }, [points, map]);
    return null;
}

const DeliveryTrackingMap = ({
    pickupLat,
    pickupLng,
    dropLat,
    dropLng,
    riderLat,
    riderLng,
    updatedAt,
    height = '320px',
}) => {
    const hasPickup = pickupLat && pickupLng;
    const hasDrop = dropLat && dropLng;
    const hasRider = riderLat && riderLng;

    const points = [];
    if (hasPickup) points.push([Number(pickupLat), Number(pickupLng)]);
    if (hasDrop) points.push([Number(dropLat), Number(dropLng)]);
    if (hasRider) points.push([Number(riderLat), Number(riderLng)]);

    const center = points.length > 0 ? points[0] : [31.5204, 74.3587];

    return (
        <div className="space-y-2">
            <div
                className="rounded-xl overflow-hidden border border-slate-200 shadow-sm"
                style={{ height }}
            >
                <MapContainer center={center} zoom={13} style={{ height: '100%', width: '100%' }}>
                    <TileLayer
                        attribution='&copy; OpenStreetMap contributors'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />

                    {hasPickup && (
                        <Marker position={[Number(pickupLat), Number(pickupLng)]} icon={pickupIcon}>
                            <Popup>Pickup Location</Popup>
                        </Marker>
                    )}

                    {hasDrop && (
                        <Marker position={[Number(dropLat), Number(dropLng)]} icon={dropIcon}>
                            <Popup>Delivery / Drop Location</Popup>
                        </Marker>
                    )}

                    {hasRider && (
                        <Marker position={[Number(riderLat), Number(riderLng)]} icon={riderIcon}>
                            <Popup>Rider Live Location</Popup>
                        </Marker>
                    )}

                    <FitBounds points={points} />
                </MapContainer>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
                <span className="flex items-center gap-1">🟢 Pickup</span>
                <span className="flex items-center gap-1">🔴 Drop</span>
                <span className="flex items-center gap-1">🔵 Rider</span>
                {updatedAt && (
                    <span className="ml-auto text-[11px] text-slate-400">
                        Rider location updated: {new Date(updatedAt).toLocaleTimeString()}
                    </span>
                )}
            </div>
        </div>
    );
};

export default DeliveryTrackingMap;