import React from 'react';
// FIX: Changed to a named import to match the export from HamnaDiary.tsx
import { HamnaDiary } from '../components/HamnaDiary';

const WellnessPage: React.FC = () => {
    return (
        <div className="animate-fade-in-up bg-sky-50 -m-8 p-8 h-[calc(100%+4rem)]">
             <HamnaDiary />
        </div>
    );
};

export default WellnessPage;
