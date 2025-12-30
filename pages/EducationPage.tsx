import React, { useState, useRef, useEffect } from 'react';
import { MOCK_ARTICLES } from '../constants';
import { Article, MealAnalysis } from '../types';
import ArticleModal from '../components/ArticleModal';
import CameraModal from '../components/CameraModal';
import { analyzeMealImage, generateHamnaSpeech, getMealAnalysisFollowUp } from '../services/geminiService';
import { playEncodedAudio } from '../services/audioService';
import { 
    LightbulbIcon, 
    ArrowLeftIcon, 
    UploadIcon,
    CheckCircleIcon,
    XCircleIcon,
    SparklesIcon,
    StarIcon,
    CameraIcon,
    MicrophoneIcon
} from '../components/icons/Icons';

type EducationCategory = 'All' | 'Fitness' | 'Nutrition';
type View = 'library' | 'analyzer';

// --- Health Education Library View ---
const HealthEducationLibrary: React.FC<{ onStartAnalysis: () => void; }> = ({ onStartAnalysis }) => {
    // This component remains unchanged from the previous version.
    const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
    const [filter, setFilter] = useState<EducationCategory>('All');

    const handleLearnMore = (articleCategory: string) => {
        const article = MOCK_ARTICLES.find(a => a.category === articleCategory);
        if (article) {
            setSelectedArticle(article);
        }
    };

    const educationCards = [
        {
            category: 'Fitness',
            title: 'Exercises for Elder People',
            description: 'Discover safe and effective exercises to improve strength, balance, and flexibility.',
            imageUrl: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?q=80&w=800',
            buttonLabel: 'Learn More',
            action: () => handleLearnMore('Fitness'),
        },
        {
            category: 'Nutrition',
            title: 'AI-Powered Meal Analyzer',
            description: '',
            imageUrl: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?q=80&w=800',
            buttonLabel: 'Analyze Meal',
            action: onStartAnalysis,
            features: [
                'Take a picture of your meal to get an instant health rating.',
                'Our AI provides personalized feedback to help you make better choices.'
            ]
        },
    ];

    const filteredCards = filter === 'All' ? educationCards : educationCards.filter(card => card.category === filter);

    return (
        <>
            <h2 className="text-3xl font-bold text-slate-800">Health Education Library</h2>
            <p className="text-slate-500 mt-2 mb-8">Knowledge to help you live a healthier, happier life.</p>
            
            <div className="mb-6 flex items-center justify-center space-x-2">
                {(['All', 'Fitness', 'Nutrition'] as EducationCategory[]).map(category => (
                    <button
                        key={category}
                        onClick={() => setFilter(category)}
                        className={`px-6 py-2 rounded-full text-sm font-semibold transition-all duration-200 ${
                            filter === category 
                                ? 'bg-primary text-white shadow-md' 
                                : 'bg-white text-slate-600 hover:bg-slate-100/80'
                        }`}
                    >
                        {category}
                    </button>
                ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-8">
                {filteredCards.map(card => (
                    <div 
                        key={card.title}
                        className="bg-white rounded-2xl shadow-lg overflow-hidden flex flex-col group"
                    >
                        <div className="overflow-hidden">
                             <img src={card.imageUrl} alt={card.title} className="w-full h-56 object-cover group-hover:scale-105 transition-transform duration-300" />
                        </div>
                        <div className="p-6 flex flex-col flex-1">
                            <p className="text-sm font-bold text-primary uppercase tracking-wider">{card.category}</p>
                            <h3 className="text-2xl font-bold text-slate-800 mt-2">{card.title}</h3>
                            {card.description && <p className="text-slate-500 mt-3 text-base flex-1">{card.description}</p>}
                            {card.features && (
                                <ul className="mt-4 space-y-3 text-slate-600 flex-1">
                                    {card.features.map((feature, index) => (
                                        <li key={index} className="flex items-start">
                                            <LightbulbIcon className="w-5 h-5 text-yellow-500 mr-3 mt-0.5 flex-shrink-0" />
                                            <span>{feature}</span>
                                        </li>
                                    ))}
                                </ul>
                            )}
                            <button 
                                onClick={card.action}
                                className="mt-6 w-full py-3 bg-primary/10 text-primary-dark font-semibold rounded-lg hover:bg-primary/20 hover:text-primary-dark transition-colors"
                            >
                                {card.buttonLabel}
                            </button>
                        </div>
                    </div>
                ))}
            </div>
            
            <ArticleModal 
                isOpen={!!selectedArticle} 
                onClose={() => setSelectedArticle(null)} 
                article={selectedArticle}
            />
        </>
    );
};

// --- Meal Analyzer Components (Rewritten for Voice-driven Experience) ---

const MealAnalyzer: React.FC<{ onBack: () => void }> = ({ onBack }) => {
    type AnalyzerStep = 'goal_select' | 'upload' | 'analyzing' | 'result';
    type BotStatus = 'idle' | 'speaking' | 'listening' | 'processing';
    type ConversationMode = 'command' | 'follow-up';

    const [step, setStep] = useState<AnalyzerStep>('goal_select');
    const [dietaryGoal, setDietaryGoal] = useState<string>('General Health');
    const [analysisResult, setAnalysisResult] = useState<MealAnalysis | null>(null);
    const [analyzedImageSrc, setAnalyzedImageSrc] = useState<string>('');
    const [isCameraOpen, setIsCameraOpen] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);
    
    // Voice Bot State
    const [botStatus, setBotStatus] = useState<BotStatus>('idle');
    const [conversationMode, setConversationMode] = useState<ConversationMode>('command');
    const [micPermission, setMicPermission] = useState<'granted' | 'denied' | 'prompt'>('prompt');
    const recognitionRef = useRef<SpeechRecognition | null>(null);
    const isMounted = useRef(true);

    // --- Voice and Speech Recognition Logic ---
    const speak = async (text: string, onEndCallback?: () => void) => {
        if (!isMounted.current) return;
        setBotStatus('speaking');
        try {
            const audioData = await generateHamnaSpeech(text);
            if (audioData && isMounted.current) {
                await playEncodedAudio(audioData, () => {
                    if (isMounted.current) {
                        setBotStatus('idle');
                        onEndCallback?.();
                    }
                });
            } else {
                if (isMounted.current) {
                    setBotStatus('idle');
                    onEndCallback?.();
                }
            }
        } catch (error) {
            console.error("Speech generation/playback failed", error);
            if (isMounted.current) {
                setBotStatus('idle');
                onEndCallback?.();
            }
        }
    };
    
    const startListening = () => {
        if (recognitionRef.current && botStatus !== 'listening') {
            try {
                // Intentionally NOT setting lang, letting browser default to user preference
                recognitionRef.current.start();
                setBotStatus('listening');
            } catch (e) {
                // Catches "recognition has already started" error
                console.error("Speech recognition start failed:", e);
                setBotStatus('idle');
            }
        }
    };

    useEffect(() => {
        isMounted.current = true;
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRecognition) return;

        const recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = false;
        
        recognition.onresult = (event: any) => {
            const transcript = event.results[0][0].transcript.toLowerCase().trim();
            handleSpeechResult(transcript);
        };
        
        recognition.onerror = (event: any) => {
            console.error('Speech recognition error:', event.error);
            // alert("There was an unexpected error. Finish what you were doing."); // Removed intrusive alert
            setBotStatus('idle');
        };

        recognition.onend = () => {
            if (isMounted.current) {
                setBotStatus('idle');
            }
        };
        recognitionRef.current = recognition;

        return () => {
            isMounted.current = false;
            if (recognitionRef.current) {
                recognitionRef.current.stop();
            }
        };
    }, []);

    const requestMicPermission = async (): Promise<boolean> => {
        try {
            await navigator.mediaDevices.getUserMedia({ audio: true });
            setMicPermission('granted');
            return true;
        } catch (err) {
            setMicPermission('denied');
            alert("Microphone access is required for the voice bot. Please allow it in your browser settings.");
            return false;
        }
    };

    const handleMicClick = async () => {
        if (botStatus === 'listening') {
            recognitionRef.current?.stop();
            return;
        }
        let hasPermission = micPermission === 'granted';
        if (!hasPermission) {
            hasPermission = await requestMicPermission();
        }
        if (hasPermission) startListening();
    };

    // --- Conversational Flow Logic ---
    useEffect(() => {
        // Initial greeting. 
        speak("Welcome to the Meal Analyzer. Please select your health goal.");
    }, []);

    useEffect(() => {
        // Speak results when analysis is done
        if (step === 'result' && analysisResult) {
            // We construct a basic summary in English, but the user's reading might be different.
            // Ideally, we'd ask Gemini to generate this speech summary in the detected language, 
            // but for now we keep it simple as per the main request.
            const summary = `I've analyzed your meal. It has a health score of ${analysisResult.healthScore} out of 10.`;
            speak(summary, () => {
                setConversationMode('follow-up');
                speak("If you have any questions about this analysis, tap the microphone and ask.");
            });
        }
    }, [step, analysisResult]);
    
    const handleSpeechResult = async (transcript: string) => {
        if (conversationMode === 'command') {
            if (transcript.includes('upload') || transcript.includes('photo')) {
                fileInputRef.current?.click();
            } else if (transcript.includes('camera')) {
                setIsCameraOpen(true);
            }
        } else if (conversationMode === 'follow-up' && analysisResult) {
            setBotStatus('processing');
            // Language is auto-detected by the service based on transcript
            const response = await getMealAnalysisFollowUp(transcript, analysisResult);
            speak(response, startListening);
        }
    };

    // --- Standard UI and Analysis Logic ---
    const dietaryGoals = ['General Health', 'Low Sodium', 'Diabetic Friendly', 'Weight Loss', 'Heart Health'];
    
    const handleGoalSelect = (goal: string) => {
        setDietaryGoal(goal);
        setStep('upload');
        speak(`Great, goal set to ${goal}. Please provide a photo.`);
    };

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            const imageUrl = URL.createObjectURL(file);
            setAnalyzedImageSrc(imageUrl);
            handleAnalysis(imageUrl, file.type);
        }
    };

    const handleImageFromCamera = (imageDataUrl: string) => {
        setIsCameraOpen(false);
        setAnalyzedImageSrc(imageDataUrl);
        handleAnalysis(imageDataUrl);
    };

    const handleAnalysis = async (imageSrc: string, mimeType?: string) => {
        setStep('analyzing');
        try {
            let base64Data: string;
            let finalMimeType: string;

            if (imageSrc.startsWith('data:')) {
                const parts = imageSrc.split(',');
                finalMimeType = parts[0].split(':')[1].split(';')[0];
                base64Data = parts[1];
            } else {
                const response = await fetch(imageSrc);
                const blob = await response.blob();
                finalMimeType = mimeType || blob.type;
                const reader = new FileReader();
                base64Data = await new Promise((resolve, reject) => {
                    reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
                    reader.onerror = reject;
                    reader.readAsDataURL(blob);
                });
            }

            // No language parameter passed; service defaults to English unless instructed otherwise by context
            const resultString = await analyzeMealImage(base64Data, finalMimeType, dietaryGoal);
            const result = JSON.parse(resultString) as MealAnalysis;
            setAnalysisResult(result);
            setStep('result');

        } catch (error) {
            console.error("Meal analysis failed:", error);
            alert("Sorry, the meal analysis failed. Please try again.");
            resetAnalyzer();
        }
    };

    const resetAnalyzer = () => {
        setStep('goal_select');
        setAnalysisResult(null);
        setAnalyzedImageSrc('');
        setDietaryGoal('General Health');
        setConversationMode('command');
        speak("Welcome back.");
    };

    // ... (AnalysisResultDisplay component remains the same)
    const AnalysisResultDisplay: React.FC<{ data: MealAnalysis; imageSrc: string; onReset: () => void; }> = ({ data, imageSrc, onReset }) => {
     const scoreColor = data.healthScore >= 8 ? 'text-green-600' : data.healthScore >= 5 ? 'text-yellow-600' : 'text-red-600';
     const scoreBgColor = data.healthScore >= 8 ? 'bg-green-100' : data.healthScore >= 5 ? 'bg-yellow-100' : 'bg-red-100';
     const getScoreEmoji = (score: number) => {
        if (score >= 8) return '😊';
        if (score >= 5) return '😐';
        return '😩';
     };
     const renderStars = (score: number) => {
         const starCount = Math.round(score / 2);
         return (
            <div className="flex">
                {Array.from({ length: 5 }, (_, i) => <StarIcon key={i} className={`w-6 h-6 ${i < starCount ? 'text-yellow-400' : 'text-slate-300'}`} />)}
            </div>
         );
     }
    return (
        <div className="bg-white rounded-2xl shadow-lg p-6 sm:p-8 animate-fade-in-up">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="space-y-6">
                    <img src={imageSrc} alt="Analyzed meal" className="rounded-xl shadow-md w-full object-cover" />
                    <div className={`p-4 rounded-lg flex flex-col items-center justify-center ${scoreBgColor}`}>
                       <div className="flex items-center gap-4">
                           <span className="text-5xl">{getScoreEmoji(data.healthScore)}</span>
                           <div>
                                <span className="font-bold text-lg text-slate-700">Health Score</span>
                                <span className={`block text-4xl font-extrabold ${scoreColor}`}>{data.healthScore}<span className="text-xl">/10</span></span>
                           </div>
                       </div>
                       <div className="mt-2">{renderStars(data.healthScore)}</div>
                    </div>
                </div>
                <div className="space-y-6">
                    <div>
                        <p className="text-sm text-slate-500">AI Detected:</p>
                        <h3 className="text-2xl font-bold text-slate-800">{data.detectedItems.join(', ')}</h3>
                    </div>
                    <div className="grid grid-cols-3 gap-4 text-center bg-slate-50 p-3 rounded-lg">
                        <div><p className="text-sm text-slate-500">Calories</p><p className="font-bold text-primary text-lg">{data.calories}</p></div>
                        <div><p className="text-sm text-slate-500">Protein</p><p className="font-bold text-primary text-lg">{data.macros.protein}</p></div>
                        <div><p className="text-sm text-slate-500">Carbs</p><p className="font-bold text-primary text-lg">{data.macros.carbohydrates}</p></div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <h4 className="font-semibold text-slate-700 mb-2 flex items-center"><CheckCircleIcon className="w-5 h-5 text-green-500 mr-2"/> Pros</h4>
                            <ul className="list-disc list-inside text-slate-600 space-y-1 text-sm">{data.pros.map((pro, i) => <li key={i}>{pro}</li>)}</ul>
                        </div>
                        <div>
                            <h4 className="font-semibold text-slate-700 mb-2 flex items-center"><XCircleIcon className="w-5 h-5 text-red-500 mr-2"/> Cons</h4>
                            <ul className="list-disc list-inside text-slate-600 space-y-1 text-sm">{data.cons.map((con, i) => <li key={i}>{con}</li>)}</ul>
                        </div>
                    </div>
                     <div className="bg-primary-bg-light p-4 rounded-lg">
                        <h4 className="font-semibold text-primary-dark mb-2 flex items-center"><SparklesIcon className="w-5 h-5 mr-2"/> Recommendations</h4>
                        <ul className="list-disc list-inside text-slate-700 space-y-1 text-sm">{data.recommendations.map((rec, i) => <li key={i}>{rec}</li>)}</ul>
                    </div>
                </div>
            </div>
            <div className="mt-8 pt-6 border-t border-slate-200">
                <button
                    onClick={onReset}
                    className="w-full text-center block px-4 py-3 bg-primary text-white rounded-lg font-semibold hover:bg-primary-dark transition-colors"
                >
                    Analyze Another Meal
                </button>
            </div>
        </div>
    );
};

    return (
        <div className="h-full flex flex-col">
            <CameraModal isOpen={isCameraOpen} onClose={() => setIsCameraOpen(false)} onSendImage={handleImageFromCamera} />
            <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden" />

            <div className="flex justify-between items-center mb-4 flex-shrink-0">
                <button onClick={onBack} className="flex items-center gap-2 text-slate-600 font-semibold hover:text-primary">
                    <ArrowLeftIcon className="w-5 h-5" />
                    Back to Library
                </button>
                <div className="flex items-center gap-2">
                    {/* Language selector removed */}
                    <button onClick={handleMicClick} className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${botStatus === 'listening' ? 'bg-danger text-white animate-pulse' : 'bg-primary text-white'}`}>
                        <MicrophoneIcon className="w-5 h-5" />
                    </button>
                </div>
            </div>
            
            <div className="flex-1 flex items-center justify-center">
                <div className="w-full max-w-3xl">
                    {step === 'result' && analysisResult ? (
                        <AnalysisResultDisplay data={analysisResult} imageSrc={analyzedImageSrc} onReset={resetAnalyzer} />
                    ) : (
                         <div className={`bg-white rounded-2xl shadow-lg p-8 text-center animate-fade-in-up transition-opacity ${step === 'analyzing' ? 'opacity-50' : ''}`}>
                            {step === 'analyzing' && (
                                <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/80 rounded-2xl z-10">
                                    <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                                    <p className="mt-4 text-slate-700 font-semibold text-lg">Analyzing your meal...</p>
                                </div>
                            )}
                            <SparklesIcon className="w-16 h-16 text-primary mx-auto mb-4" />
                            <h3 className="text-2xl font-bold text-slate-800">AI Meal Analyzer</h3>
                            <p className="text-slate-500 mt-2 mb-6">
                                {botStatus === 'listening' ? 'Listening...' : botStatus === 'speaking' ? 'Hamna is speaking...' : 'Select a goal or use a voice command.'}
                            </p>
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-6">
                                {dietaryGoals.map(goal => (
                                    <button key={goal} onClick={() => handleGoalSelect(goal)} className={`p-4 rounded-lg font-semibold transition-colors ${dietaryGoal === goal && step !== 'goal_select' ? 'bg-primary text-white' : 'bg-slate-50 text-slate-700 hover:bg-primary/10 hover:text-primary'}`}>
                                        {goal}
                                    </button>
                                ))}
                            </div>
                            <div className="flex flex-col sm:flex-row gap-4 justify-center">
                                <button onClick={() => fileInputRef.current?.click()} className="flex-1 px-6 py-4 bg-primary text-white rounded-lg font-semibold text-lg flex items-center justify-center gap-2 hover:bg-primary-dark transition-colors">
                                    <UploadIcon className="w-6 h-6"/> Upload Photo
                                </button>
                                <button onClick={() => setIsCameraOpen(true)} className="flex-1 px-6 py-4 bg-secondary text-white rounded-lg font-semibold text-lg flex items-center justify-center gap-2 hover:bg-sky-600 transition-colors">
                                    <CameraIcon className="w-6 h-6"/> Use Camera
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

const EducationPage: React.FC = () => {
    const [view, setView] = useState<View>('library');

    return (
        <div className="animate-fade-in-up h-full">
            {view === 'library' ? (
                <HealthEducationLibrary onStartAnalysis={() => setView('analyzer')} />
            ) : (
                <MealAnalyzer onBack={() => setView('library')} />
            )}
        </div>
    );
};

export default EducationPage;