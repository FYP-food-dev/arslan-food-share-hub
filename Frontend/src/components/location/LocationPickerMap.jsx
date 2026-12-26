import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import '../../utils/leafletFix';

function LocationMarker({ position, setPosition }) {
    const map = useMapEvents({
        click(e) {
            setPosition([e.latlng.lat, e.latlng.lng]);
            map.flyTo(e.latlng, map.getZoom());
        },
    });

    return position ? (
        <Marker
            position={position}
            draggable={true}
            eventHandlers={{
                dragend: (e) => {
                    const { lat, lng } = e.target.getLatLng();
                    setPosition([lat, lng]);
                },
            }}
        />
    ) : null;
}

const LocationPickerMap = ({
    latitude,
    longitude,
    onLocationSelect,
    height = '260px',
}) => {
    const defaultCenter = [31.5204, 74.3587]; // Lahore fallback
    const [position, setPosition] = useState(
        latitude && longitude ? [Number(latitude), Number(longitude)] : null
    );
    const [locating, setLocating] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (latitude && longitude) {
            setPosition([Number(latitude), Number(longitude)]);
        }
    }, [latitude, longitude]);

    const updatePosition = (newPos) => {
        setPosition(newPos);
        if (onLocationSelect) {
            onLocationSelect(newPos[0], newPos[1]);
        }
    };

    const handleUseCurrentLocation = () => {
        setError('');
        if (!navigator.geolocation) {
            setError('Geolocation is not supported by your browser.');
            return;
        }
        setLocating(true);
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                const lat = pos.coords.latitude;
                const lng = pos.coords.longitude;
                updatePosition([lat, lng]);
                setLocating(false);
            },
            (err) => {
                console.error(err);
                setError('Location permission denied or unavailable.');
                setLocating(false);
            },
            { enableHighAccuracy: true, timeout: 10000 }
        );
    };

    return (
        <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
                <button
                    type="button"
                    onClick={handleUseCurrentLocation}
                    disabled={locating}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white rounded-md shadow-sm transition"
                >
                    📍 {locating ? 'Getting location...' : 'Use My Current Location'}
                </button>
                {position && (
                    <span className="text-[11px] text-slate-500">
                        Lat: {position[0].toFixed(5)}, Lng: {position[1].toFixed(5)}
                    </span>
                )}
            </div>

            {error && <p className="text-xs text-red-600">{error}</p>}

            <div
                className="rounded-lg overflow-hidden border border-slate-200"
                style={{ height }}
            >
                <MapContainer
                    center={position || defaultCenter}
                    zoom={position ? 15 : 11}
                    style={{ height: '100%', width: '100%' }}
                >
                    <TileLayer
                        attribution='&copy; OpenStreetMap contributors'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />
                    <LocationMarker position={position} setPosition={updatePosition} />
                </MapContainer>
            </div>
            <p className="text-[11px] text-slate-400">
                Map par click karein ya marker drag karein taake exact pin set ho jaye.
            </p>
        </div>
    );
};

export default LocationPickerMap;