import React, { useState } from 'react';
import { HeartIcon } from '../components/icons/Icons';

interface AgePageProps {
  userName: string;
  onCompleteRegistration: (age: number) => void;
  onGoBack: () => void;
}

const AgePage: React.FC<AgePageProps> = ({ userName, onCompleteRegistration, onGoBack }) => {
  const [age, setAge] = useState<number>(65);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onCompleteRegistration(age);
  };

  return (
    <div className="flex flex-col items-center justify-center h-screen bg-slate-100">
        <div className="absolute top-8 flex items-center gap-3">
             <HeartIcon className="w-8 h-8 text-primary" />
            <h1 className="text-2xl font-bold text-slate-800 tracking-tight">ElderlyEase</h1>
        </div>
      <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-lg shadow-lg animate-fade-in-up">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-slate-800">Welcome, {userName.split(' ')[0]}!</h2>
          <p className="text-slate-500 mt-1">Please select your age.</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="text-center">
            <p className="text-8xl font-bold text-primary">{age}</p>
          </div>
          <div>
            <input
              type="range"
              min="1"
              max="120"
              value={age}
              onChange={(e) => setAge(parseInt(e.target.value, 10))}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-primary"
            />
            <div className="flex justify-between text-xs text-slate-500 mt-2">
                <span>1</span>
                <span>120</span>
            </div>
          </div>
          <button
            type="submit"
            className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary"
          >
            Complete Registration
          </button>
        </form>
         <p className="text-center text-sm text-slate-500">
            <button onClick={onGoBack} className="font-semibold text-slate-500 hover:underline focus:outline-none">
                &larr; Go Back
            </button>
        </p>
      </div>
    </div>
  );
};

export default AgePage;