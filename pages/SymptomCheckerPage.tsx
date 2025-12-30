
import React, { useState } from 'react';
import { analyzeSymptoms } from '../services/geminiService';
import { SymptomCheckerIcon } from '../components/icons/Icons';

const SymptomCheckerPage: React.FC = () => {
    const [symptoms, setSymptoms] = useState('');
    const [analysis, setAnalysis] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleAnalyze = async () => {
        if (!symptoms.trim()) return;
        setIsLoading(true);
        setAnalysis('');
        const result = await analyzeSymptoms(symptoms);
        setAnalysis(result);
        setIsLoading(false);
    };

    return (
        <div className="animate-fade-in-up">
            <h2 className="text-3xl font-bold text-slate-800">AI Symptom Checker</h2>
            <p className="text-slate-500 mt-2 mb-8">Describe your symptoms to get general health information. <span className="font-bold">This is not a substitute for professional medical advice.</span></p>

            <div className="bg-white rounded-lg shadow-md p-6">
                <div className="space-y-4">
                    <div>
                        <label htmlFor="symptoms" className="block text-lg font-medium text-slate-700">How are you feeling?</label>
                        <textarea
                            id="symptoms"
                            rows={4}
                            value={symptoms}
                            onChange={(e) => setSymptoms(e.target.value)}
                            className="mt-2 w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:ring-primary focus:border-primary"
                            placeholder="e.g., I have a headache and a slight cough..."
                        />
                    </div>
                    <button
                        onClick={handleAnalyze}
                        disabled={isLoading || !symptoms.trim()}
                        className="w-full px-4 py-3 bg-primary text-white rounded-lg font-semibold hover:bg-primary-dark transition-colors shadow-sm disabled:bg-slate-400 flex items-center justify-center"
                    >
                        {isLoading ? (
                            <>
                                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                Analyzing...
                            </>
                        ) : 'Analyze Symptoms'}
                    </button>
                </div>

                {analysis && (
                    <div className="mt-8 border-t pt-6">
                        <div className="flex items-center mb-4">
                            <div className="w-10 h-10 flex items-center justify-center bg-primary/10 text-primary rounded-lg mr-3">
                                <SymptomCheckerIcon className="w-6 h-6" />
                            </div>
                            <h3 className="text-xl font-bold text-slate-700">AI Health Companion Response</h3>
                        </div>
                        <div className="bg-slate-50 p-4 rounded-lg prose max-w-none text-slate-600">
                           <p style={{ whiteSpace: 'pre-wrap' }}>{analysis}</p>
                        </div>
                         <p className="text-xs text-slate-400 mt-4 text-center">
                            Disclaimer: This AI-generated information is for educational purposes only and not a medical diagnosis. Always consult a healthcare professional for medical advice.
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default SymptomCheckerPage;
