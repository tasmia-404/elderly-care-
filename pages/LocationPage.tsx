
import React, { useState, useEffect } from 'react';
import { useWatchLocation } from '../hooks/useWatchLocation';
import { searchPlacesWithMaps } from '../services/geminiService';
import { LocationIcon, SearchIcon } from '../components/icons/Icons';
import { GenerateContentResponse } from '@google/genai';

interface Place {
    title: string;
    uri: string;
}

const LocationPage: React.FC = () => {
    const { location, loading, error } = useWatchLocation();
    const [query, setQuery] = useState('nearby hospitals');
    const [searchResults, setSearchResults] = useState<Place[]>([]);
    const [isSearching, setIsSearching] = useState(false);
    const [searchError, setSearchError] = useState<string | null>(null);

    const handleSearch = async () => {
        if (!location) {
            setSearchError("Your location is not available yet. Please wait.");
            return;
        }
        setIsSearching(true);
        setSearchError(null);
        setSearchResults([]);
        try {
            const response: GenerateContentResponse = await searchPlacesWithMaps(query, {
                lat: location.latitude,
                lng: location.longitude,
            });
            
            const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
            if (groundingChunks) {
                const places: Place[] = groundingChunks
                    .filter(chunk => chunk.maps)
                    .map(chunk => chunk.maps!)
                    .map(place => ({
                        title: place.title,
                        uri: place.uri,
                    }));
                setSearchResults(places);
                 if (places.length === 0) {
                    setSearchError("No places found. Try a different search term.");
                }
            } else {
                setSearchResults([]);
                setSearchError("No places found. Try a different search term.");
            }

        } catch (e) {
            console.error("Search failed:", e);
            setSearchError("An error occurred during the search. Please try again.");
        } finally {
            setIsSearching(false);
        }
    };
    
    // Perform an initial search when location becomes available
    useEffect(() => {
        if(location) {
            handleSearch();
        }
    }, [location]);

    return (
        <div className="animate-fade-in-up h-full flex flex-col">
            <div className="flex-shrink-0">
                <h2 className="text-3xl font-bold text-slate-800">Location Services</h2>
                <p className="text-slate-500 mt-2 mb-8">Find nearby health services based on your current location.</p>
            </div>
            
            <div className="flex-1 flex flex-col md:flex-row gap-6 min-h-0">
                {/* Map and Info Panel */}
                <div className="w-full md:w-1/3 flex flex-col">
                    <div className="bg-white rounded-lg shadow-sm p-4">
                        <h3 className="font-bold text-slate-700">Your Location</h3>
                        {loading && <p className="text-slate-500 text-sm">Fetching your location...</p>}
                        {error && <p className="text-red-500 text-sm">Error: {error}</p>}
                        {location && (
                            <div className="text-sm text-slate-600 mt-2">
                                <p>Latitude: {location.latitude.toFixed(4)}</p>
                                <p>Longitude: {location.longitude.toFixed(4)}</p>
                            </div>
                        )}
                    </div>
                     <div className="bg-white rounded-lg shadow-sm p-4 mt-4 flex-1">
                        <h3 className="font-bold text-slate-700 mb-2">Simulated Map View</h3>
                        <div className="aspect-square bg-slate-200 rounded-md flex items-center justify-center">
                            <LocationIcon className="w-16 h-16 text-slate-400"/>
                        </div>
                        <p className="text-xs text-slate-400 mt-2 text-center">In a real application, an interactive map would be displayed here.</p>
                    </div>
                </div>

                {/* Search and Results Panel */}
                <div className="w-full md:w-2/3 bg-white rounded-lg shadow-sm flex flex-col">
                    <div className="p-4 border-b border-slate-200">
                        <form onSubmit={(e) => { e.preventDefault(); handleSearch(); }} className="flex gap-2">
                             <input
                                type="text"
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                placeholder="e.g., nearby pharmacies"
                                className="flex-1 px-4 py-2 border border-slate-300 rounded-lg focus:ring-primary focus:border-primary"
                            />
                            <button type="submit" disabled={isSearching || !location} className="px-4 py-2 bg-primary text-white rounded-lg font-semibold hover:bg-primary-dark disabled:bg-slate-400 flex items-center">
                                <SearchIcon className="w-5 h-5 mr-2" />
                                Search
                            </button>
                        </form>
                    </div>
                    <div className="flex-1 overflow-y-auto p-4">
                        {isSearching && (
                             <div className="text-center text-slate-500 p-8">
                                <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto"></div>
                                <p className="mt-4">Searching...</p>
                            </div>
                        )}
                        {searchError && <p className="text-red-500 text-center">{searchError}</p>}
                        {!isSearching && searchResults.length > 0 && (
                             <ul className="space-y-3">
                                {searchResults.map((place, index) => (
                                    <li key={index} className="p-4 rounded-lg bg-slate-50 hover:bg-slate-100 transition-colors">
                                        <a href={place.uri} target="_blank" rel="noopener noreferrer" className="font-semibold text-primary hover:underline">{place.title}</a>
                                    </li>
                                ))}
                            </ul>
                        )}
                        {!isSearching && searchResults.length === 0 && !searchError && (
                            <p className="text-center text-slate-500 p-8">Enter a search term and click Search to see results.</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LocationPage;
