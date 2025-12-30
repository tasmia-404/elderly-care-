import React, { useState, useEffect } from 'react';

interface LocationState {
    loading: boolean;
    error: string | null;
    location: {
        latitude: number;
        longitude: number;
    } | null;
}

export const useWatchLocation = () => {
    const [state, setState] = useState<LocationState>({
        loading: true,
        error: null,
        location: null,
    });

    useEffect(() => {
        if (!navigator.geolocation) {
            setState({
                loading: false,
                error: "Geolocation is not supported by your browser.",
                location: null
            });
            return;
        }

        const success = (position: GeolocationPosition) => {
            setState({
                loading: false,
                error: null,
                location: {
                    latitude: position.coords.latitude,
                    longitude: position.coords.longitude,
                },
            });
        };

        const error = (err: GeolocationPositionError) => {
            setState(prevState => ({
                ...prevState,
                loading: false,
                error: err.message,
            }));
        };

        const watchId = navigator.geolocation.watchPosition(success, error, {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 0,
        });

        // Cleanup function to clear the watch when the component unmounts
        return () => {
            navigator.geolocation.clearWatch(watchId);
        };
    }, []);

    return state;
};
