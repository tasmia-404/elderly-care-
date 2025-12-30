

import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import { AmbulanceDetails } from '../types';

// Custom hook to simulate movement and update ETA
const useAmbulanceSimulation = (details: AmbulanceDetails | null) => {
    const [ambulancePosition, setAmbulancePosition] = useState(details?.origin);
    const [eta, setEta] = useState(details?.eta);

    useEffect(() => {
        if (!details) return;

        const totalDuration = details.eta * 60; // in seconds
        const startTime = Date.now();
        const origin = details.origin;
        const destination = details.destination;

        const latDiff = destination.lat - origin.lat;
        const lngDiff = destination.lng - origin.lng;

        const interval = setInterval(() => {
            const elapsed = (Date.now() - startTime) / 1000;
            const progress = Math.min(elapsed / totalDuration, 1);
            
            // Using an ease-out function for more realistic movement
            const easedProgress = 1 - Math.pow(1 - progress, 3);
            
            const currentLat = origin.lat + latDiff * easedProgress;
            const currentLng = origin.lng + lngDiff * easedProgress;
            
            setAmbulancePosition({ lat: currentLat, lng: currentLng });

            const remainingMinutes = (totalDuration - elapsed) / 60;
            setEta(Math.max(0, remainingMinutes));

            if (progress >= 1) {
                clearInterval(interval);
            }
        }, 1000);

        return () => clearInterval(interval);
    }, [details]);

    return { ambulancePosition, eta };
};

// Map component to adjust view
const MapViewUpdater: React.FC<{ ambulancePos?: { lat: number; lng: number }, userPos: { lat: number; lng: number } }> = ({ ambulancePos, userPos }) => {
    const map = useMap();
    useEffect(() => {
        if (ambulancePos) {
            const bounds = L.latLngBounds([
                [ambulancePos.lat, ambulancePos.lng],
                [userPos.lat, userPos.lng]
            ]);
            map.fitBounds(bounds, { padding: [50, 50] });
        } else {
            map.setView([userPos.lat, userPos.lng], 15);
        }
    }, [ambulancePos, userPos, map]);
    return null;
};

// Main component
interface AmbulanceTrackerPageProps {
    details: AmbulanceDetails | null;
}

const AmbulanceTrackerPage: React.FC<AmbulanceTrackerPageProps> = ({ details }) => {
    const { ambulancePosition, eta } = useAmbulanceSimulation(details);
    
    const ambulanceIcon = L.divIcon({
        html: `<div class="p-2 bg-primary rounded-full shadow-lg border-2 border-white"><svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-6 h-6 text-white"><path stroke-linecap="round" stroke-linejoin="round" d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z"></path></svg></div>`,
        className: '',
        iconSize: [40, 40],
        iconAnchor: [20, 20],
    });

    const userIcon = L.divIcon({
        html: `<div class="p-2 bg-secondary rounded-full shadow-lg border-2 border-white"><svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-6 h-6 text-white"><path stroke-linecap="round" stroke-linejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z"></path></svg></div>`,
        className: '',
        iconSize: [40, 40],
        iconAnchor: [20, 20],
    });

    if (!details || !ambulancePosition) {
        return (
            <div className="animate-fade-in-up h-full flex flex-col items-center justify-center text-center p-4">
                <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                <h2 className="text-2xl font-bold text-slate-800 mt-6">Loading Ambulance Tracker...</h2>
                <p className="text-slate-500 mt-2">Establishing connection to emergency services.</p>
            </div>
        );
    }
    
    const path = [
        [ambulancePosition.lat, ambulancePosition.lng],
        [details.destination.lat, details.destination.lng]
    ];

    return (
        <div className="animate-fade-in-up h-full flex flex-col relative text-center -m-8">
            <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10 w-full max-w-md px-4">
                 <div className="bg-white rounded-2xl shadow-xl p-4">
                    <div className="flex items-center justify-between text-lg">
                        <div className="flex items-center gap-3">
                            <div className="w-12 h-12 flex items-center justify-center bg-primary/10 text-primary rounded-lg">
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                            <span className="font-bold text-slate-700">ETA:</span>
                        </div>
                        <span className="font-extrabold text-3xl text-primary animate-pulse">
                            {eta !== null && eta > 0.1 ? `${Math.ceil(eta)} min` : "Arriving"}
                        </span>
                    </div>
                    <div className="mt-4 text-left space-y-1 text-slate-600 text-sm border-t pt-3">
                        <p><strong>Dispatched from:</strong> {details.hospital}</p>
                    </div>
                 </div>
            </div>

            <MapContainer center={[details.destination.lat, details.destination.lng]} zoom={13} scrollWheelZoom={true} className="flex-1 z-0">
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <Marker position={[details.destination.lat, details.destination.lng]} icon={userIcon}></Marker>
                <Marker position={[ambulancePosition.lat, ambulancePosition.lng]} icon={ambulanceIcon}></Marker>
                <Polyline pathOptions={{ color: '#ef4444', dashArray: '5, 10', weight: 4 }} positions={path as L.LatLngExpression[]} />
                <MapViewUpdater ambulancePos={ambulancePosition} userPos={details.destination} />
            </MapContainer>
        </div>
    );
};

export default AmbulanceTrackerPage;
