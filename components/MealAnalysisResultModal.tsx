import React from 'react';
import Modal from './Modal';
import { LightbulbIcon, SparklesIcon } from './icons/Icons';

export interface MealAnalysisResult {
  mealName: string;
  rating: number; // A number from 1 to 10
  feedback: string;
}

interface MealAnalysisResultModalProps {
  isOpen: boolean;
  onClose: () => void;
  result: MealAnalysisResult | null;
  isLoading: boolean;
  imageSrc: string | null;
}

const RatingBar: React.FC<{ rating: number }> = ({ rating }) => {
  const percentage = Math.max(0, Math.min(100, rating * 10));
  let colorClass = 'bg-gradient-to-r from-green-400 to-green-600';
  if (rating < 4) {
    colorClass = 'bg-gradient-to-r from-red-400 to-red-600';
  } else if (rating < 7) {
    colorClass = 'bg-gradient-to-r from-yellow-400 to-yellow-600';
  }

  return (
    <div>
      <div className="flex justify-between mb-1">
        <span className="text-sm font-medium text-slate-500">Health Rating</span>
        <span className={`text-sm font-bold ${rating < 4 ? 'text-red-600' : rating < 7 ? 'text-yellow-600' : 'text-green-600'}`}>{rating} / 10</span>
      </div>
      <div className="w-full bg-slate-200 rounded-full h-2.5">
        <div 
          className={`h-2.5 rounded-full ${colorClass} transition-all duration-500`} 
          style={{ width: `${percentage}%` }}
        ></div>
      </div>
    </div>
  );
};

const MealAnalysisResultModal: React.FC<MealAnalysisResultModalProps> = ({ isOpen, onClose, result, isLoading, imageSrc }) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="AI Meal Analysis" size="md">
      <div className="space-y-4">
        {imageSrc && (
          <div className="rounded-lg overflow-hidden border border-slate-200">
            <img src={imageSrc} alt="Analyzed meal" className="w-full h-auto max-h-64 object-cover" />
          </div>
        )}

        {isLoading && (
          <div className="text-center py-8">
            <div className="flex justify-center items-center mb-4">
              <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
            </div>
            <p className="text-slate-600 font-medium">Analyzing your meal...</p>
            <p className="text-sm text-slate-400">This may take a moment.</p>
          </div>
        )}

        {!isLoading && result && (
          <div className="space-y-4 animate-fade-in-up">
            <div>
                <p className="text-slate-500">Identified Meal:</p>
                <h3 className="text-2xl font-bold text-slate-800">{result.mealName}</h3>
            </div>
            
            <RatingBar rating={result.rating} />
            
            <div className="bg-slate-50 p-4 rounded-lg">
                <div className="flex items-center text-slate-700 font-semibold mb-2">
                    <SparklesIcon className="w-5 h-5 text-primary mr-2" />
                    <h4 >Personalized Feedback</h4>
                </div>
                <p className="text-slate-600 whitespace-pre-wrap">{result.feedback}</p>
            </div>
          </div>
        )}
        
        <div className="pt-4 border-t border-slate-200">
            <button 
                onClick={onClose}
                className="w-full text-center block px-4 py-3 bg-primary text-white rounded-lg font-semibold hover:bg-primary-dark transition-colors"
            >
                Done
            </button>
        </div>
      </div>
    </Modal>
  );
};

export default MealAnalysisResultModal;