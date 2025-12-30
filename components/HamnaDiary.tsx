
import React, { useState, useEffect, useRef } from 'react';
import { getHamnaDiaryResponse, generateHamnaSpeech, generateDiaryInsight } from '../services/geminiService';
import { playEncodedAudio } from '../services/audioService';
import { 
    AiBotIcon, MicrophoneIcon, PaperAirplaneIcon, TrashIcon, SparklesIcon,
    HeadphonesIcon, LightbulbIcon, XMarkIcon
} from './icons/Icons';
import { HamnaMessage, Mood } from '../types';
import { YOUTUBE_PLAYLIST_URL } from '../constants';

// --- Helper Data & Sub-components ---

const moodEmojis: Record<Mood, string> = {
  Happy: '😊',
  Calm: '😌',
  Neutral: '😐',
  Sad: '😢',
  Stressed: '😩',
  Unknown: '🤔',
};

const suggestions = [
    "I'm feeling happy today",
    "I had a good sleep",
    "I'm worried about my health",
    "Tell me a story",
    "I miss my family",
    "What should I eat today?"
];

const Header: React.FC<{
    messages: HamnaMessage[];
    onClearDiary: () => void;
    onGetInsight: () => void;
    isGeneratingInsight: boolean;
}> = ({ 
    messages, onClearDiary, onGetInsight, isGeneratingInsight
}) => {
    const recentMoods = messages
        .filter(msg => msg.role === 'user' && msg.mood && msg.mood !== 'Unknown')
        .slice(-6);

    const openMusicLink = () => {
        window.open(YOUTUBE_PLAYLIST_URL, '_blank', 'noopener,noreferrer');
    };
    
    return (
        <div className="p-4 bg-white/90 backdrop-blur-md border-b border-slate-100 sticky top-0 z-10 shadow-sm">
            <div className="flex justify-between items-center flex-wrap gap-3">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-white shadow-md">
                        <AiBotIcon className="w-6 h-6" />
                    </div>
                    <div>
                        <h2 className="text-lg font-bold text-slate-800 leading-tight">Hamna</h2>
                        <p className="text-xs text-slate-500 font-medium">AI Companion</p>
                    </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                    {messages.length > 3 && (
                        <button 
                            onClick={onGetInsight}
                            disabled={isGeneratingInsight}
                            className="flex items-center gap-1.5 bg-amber-50 border border-amber-200 rounded-full py-1.5 px-3 text-xs font-bold text-amber-700 hover:bg-amber-100 transition-colors disabled:opacity-50"
                            aria-label="Get AI Insight"
                        >
                            <LightbulbIcon className="w-4 h-4"/>
                            <span className="hidden sm:inline">{isGeneratingInsight ? "Thinking..." : "Insight"}</span>
                        </button>
                    )}
                    <button 
                        onClick={openMusicLink}
                        className="flex items-center gap-1.5 bg-indigo-50 border border-indigo-100 rounded-full py-1.5 px-3 text-xs font-bold text-indigo-600 hover:bg-indigo-100 transition-colors"
                        aria-label="Open music playlist"
                    >
                        <HeadphonesIcon className="w-4 h-4"/>
                        <span className="hidden sm:inline">Music</span>
                    </button>
                    <button 
                        onClick={onClearDiary} 
                        className="p-2 text-slate-400 hover:bg-slate-100 hover:text-red-500 rounded-full transition-colors"
                        aria-label="Clear Diary"
                    >
                        <TrashIcon className="w-5 h-5" />
                    </button>
                </div>
            </div>
            {recentMoods.length > 0 && (
                <div className="mt-3 flex items-center gap-1 overflow-x-auto py-1 no-scrollbar">
                    <p className="text-[10px] uppercase tracking-wider font-bold text-slate-400 mr-2">Moods:</p>
                    {recentMoods.map((msg, index) => (
                        <div 
                            key={`${msg.id}-${index}`}
                            className="w-6 h-6 flex items-center justify-center rounded-full bg-slate-50 border border-slate-100 text-sm shadow-sm"
                            title={msg.mood}
                        >
                            {moodEmojis[msg.mood!]}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

const Message: React.FC<{ message: HamnaMessage }> = ({ message }) => {
    const isUser = message.role === 'user';
    const timeString = message.timestamp ? new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '';

    return (
        <div className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} mb-6 animate-fade-in-up group`}>
             <div className={`relative px-5 py-3.5 rounded-2xl max-w-[85%] sm:max-w-md text-base leading-relaxed shadow-sm
                ${isUser 
                    ? 'bg-gradient-to-br from-indigo-600 to-purple-600 text-white rounded-tr-none' 
                    : 'bg-white border border-slate-100 text-slate-700 rounded-tl-none'
                }`}>
                <p className="whitespace-pre-wrap">{message.text}</p>
                
                {/* Timestamp and Mood tag inside bubble */}
                <div className={`mt-1.5 flex items-center ${isUser ? 'justify-between text-indigo-100' : 'justify-end text-slate-400'} gap-3 text-[10px] font-medium`}>
                     {isUser && message.mood && (
                        <span className="bg-white/20 px-2 py-0.5 rounded-full backdrop-blur-sm flex items-center gap-1">
                            {moodEmojis[message.mood]} {message.mood}
                        </span>
                    )}
                    {timeString && <span>{timeString}</span>}
                </div>
             </div>
        </div>
    );
};

const DateSeparator: React.FC<{ date: Date }> = ({ date }) => (
    <div className="flex items-center justify-center my-6 opacity-60">
        <div className="bg-slate-100 text-slate-500 text-[10px] uppercase tracking-widest font-bold px-3 py-1 rounded-full">
            {date.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}
        </div>
    </div>
);

export const HamnaDiary: React.FC = () => {
    type BotStatus = 'idle' | 'listening' | 'processing' | 'speaking';
    
    const [messages, setMessages] = useState<HamnaMessage[]>(() => {
        const saved = localStorage.getItem('hamnaDiary');
        return saved ? JSON.parse(saved) : [];
    });
    const [input, setInput] = useState('');
    const [botStatus, setBotStatus] = useState<BotStatus>('idle');
    const [isGeneratingInsight, setIsGeneratingInsight] = useState(false);
    
    const recognitionRef = useRef<SpeechRecognition | null>(null);
    const isMicActiveRef = useRef(false); // Track if user INTENDS for mic to be on
    const endOfMessagesRef = useRef<HTMLDivElement>(null);

    // Persist messages to localStorage
    useEffect(() => {
        localStorage.setItem('hamnaDiary', JSON.stringify(messages));
        scrollToBottom();
    }, [messages]);
    
    const scrollToBottom = () => {
        setTimeout(() => {
             endOfMessagesRef.current?.scrollIntoView({ behavior: 'smooth' });
        }, 100);
    }
    
    // Listen for custom event from Voice Assistant (external command)
    useEffect(() => {
        const handleAddEntry = (event: Event) => {
            const customEvent = event as CustomEvent<string>;
            const entry = customEvent.detail;
            if (entry) {
                handleSend(entry);
            }
        };
        window.addEventListener('addHamnaEntry', handleAddEntry);
        return () => window.removeEventListener('addHamnaEntry', handleAddEntry);
    }, []);

    const speak = async (text: string, onEndCallback?: () => void) => {
        setBotStatus('speaking');
        try {
            // Temporarily pause listening while speaking to avoid self-feedback
            if (recognitionRef.current) recognitionRef.current.stop();

            const audioData = await generateHamnaSpeech(text);
            if (audioData) {
                await playEncodedAudio(audioData, () => {
                    setBotStatus('idle');
                    onEndCallback?.();
                    // Resume listening if it was active before speaking? 
                    // For diary, usually better to wait for user to press mic again, 
                    // OR we could auto-resume. Let's stick to manual toggle for control.
                });
            } else {
                 setBotStatus('idle');
                 onEndCallback?.();
            }
        } catch (error) {
            console.error("Speech generation/playback failed", error);
            setBotStatus('idle');
            onEndCallback?.();
        }
    };
    
    // Setup Speech Recognition
    useEffect(() => {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRecognition) {
            console.warn('Speech Recognition not supported in this browser.');
            return;
        }

        const recognition = new SpeechRecognition();
        recognition.continuous = true; // Keep listening even if user pauses
        recognition.interimResults = true;
        recognition.lang = ''; // Allow browser to detect language or use default

        recognition.onresult = (event: any) => {
            let interimTranscript = '';
            for (let i = event.resultIndex; i < event.results.length; ++i) {
                interimTranscript += event.results[i][0].transcript;
            }
            // If connected to an input field, we update it.
            // Note: For 'continuous' to work well with input fields, we usually append.
            // But for simplicity in this chat UI, we'll just replace current input 
            // or append if we were building a long paragraph.
            // Here we replace for the current "turn".
            if (interimTranscript) {
                setInput(prev => {
                   // Logic to append if needed, but simple replacement is often less buggy for short queries
                   return interimTranscript; 
                });
            }
        };
        
        recognition.onerror = (event: any) => {
            console.debug('Hamna Speech recognition error:', event.error);
            if (event.error === 'no-speech') {
                // Ignore no-speech, keep trying if active
                return;
            }
            // If denied or other fatal error, stop.
            if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
                 setBotStatus('idle');
                 isMicActiveRef.current = false;
            }
        };

        recognition.onend = () => {
            // Robustness: If we think we should be listening, restart!
            if (isMicActiveRef.current) {
                try {
                    recognition.start();
                    console.debug('Hamna Mic restarted');
                } catch (e) {
                    console.debug('Hamna Mic restart failed:', e);
                    setBotStatus('idle');
                    isMicActiveRef.current = false;
                }
            } else {
                // Prevent overwriting 'processing' or 'speaking' states if onend fires late
                setBotStatus(prev => {
                    if (prev === 'processing' || prev === 'speaking') return prev;
                    return 'idle';
                });
            }
        };
        recognitionRef.current = recognition;
        
        return () => {
            isMicActiveRef.current = false;
            if (recognitionRef.current) {
                recognitionRef.current.stop();
            }
        };
    }, []);

    const toggleMic = () => {
        if (botStatus === 'listening') {
            // Stop
            isMicActiveRef.current = false;
            recognitionRef.current?.stop();
            setBotStatus('idle');
        } else {
            // Start
            isMicActiveRef.current = true;
            try {
                recognitionRef.current?.start();
                setBotStatus('listening');
            } catch (e: any) {
                // Handle "already started" error specifically
                if (e?.name === 'InvalidStateError' || e?.message?.includes('already started')) {
                     console.log("Mic already started, syncing state.");
                     setBotStatus('listening');
                } else {
                    console.error("Start failed", e);
                    isMicActiveRef.current = false;
                }
            }
        }
    };

    const handleSend = async (textToSend?: string) => {
        const userText = (textToSend || input).trim();
        if (!userText) return;

        // Stop listening when sending
        isMicActiveRef.current = false;
        recognitionRef.current?.stop();

        setInput('');
        setBotStatus('processing');
        
        const newUserMessage: HamnaMessage = { 
            id: `user-${Date.now()}`, 
            role: 'user', 
            text: userText,
            timestamp: new Date() 
        };
        const updatedHistory = [...messages, newUserMessage];
        setMessages(updatedHistory);

        try {
            const responseString = await getHamnaDiaryResponse(updatedHistory);
            const hamnaResponse = JSON.parse(responseString);

            // Update user message with detected mood
            setMessages(prev => prev.map(msg => msg.id === newUserMessage.id ? { ...msg, mood: hamnaResponse.mood } : msg));
            
            // Hamna Reply
            const newHamnaMessage: HamnaMessage = {
                id: `hamna-${Date.now()}`,
                role: 'hamna',
                text: hamnaResponse.responseText,
                timestamp: new Date()
            };
            setMessages(prev => [...prev, newHamnaMessage]);
            
            // Speak response
            await speak(hamnaResponse.responseText);

        } catch (error) {
            console.error("Failed to get Hamna's response", error);
             const errorMsg: HamnaMessage = {
                id: `hamna-error-${Date.now()}`,
                role: 'hamna',
                text: "I'm having a little trouble gathering my thoughts. Please try sharing again in a moment.",
                timestamp: new Date()
            };
            setMessages(prev => [...prev, errorMsg]);
            setBotStatus('idle');
        }
    };
    
    const handleGetInsight = async () => {
        setIsGeneratingInsight(true);
        try {
            const insight = await generateDiaryInsight(messages);
            const insightMsg: HamnaMessage = {
                id: `hamna-insight-${Date.now()}`,
                role: 'hamna',
                text: `🌟 **Weekly Insight:**\n${insight}`,
                timestamp: new Date()
            };
            setMessages(prev => [...prev, insightMsg]);
            // Optionally speak the insight
            speak(insight);
        } catch (e) {
            console.error("Failed to generate insight", e);
        } finally {
            setIsGeneratingInsight(false);
        }
    };
    
    const handleClearDiary = () => {
        if (window.confirm("Are you sure you want to permanently delete your entire diary? This cannot be undone.")) {
            setMessages([]);
        }
    };

    // Render messages with date separators
    const renderMessages = () => {
        const rendered: React.ReactNode[] = [];
        let lastDateString = '';

        messages.forEach((msg) => {
            const msgDate = msg.timestamp ? new Date(msg.timestamp) : new Date(); 
            const dateString = msgDate.toLocaleDateString();

            if (dateString !== lastDateString) {
                rendered.push(<DateSeparator key={`date-${dateString}`} date={msgDate} />);
                lastDateString = dateString;
            }
            rendered.push(<Message key={msg.id} message={msg} />);
        });

        return rendered;
    };

    return (
        <div className="h-full bg-slate-50/50 flex flex-col relative font-sans">
            {/* Main Content Area */}
            <div className="flex-1 flex flex-col max-w-5xl mx-auto w-full bg-white shadow-2xl shadow-slate-200 overflow-hidden rounded-none sm:rounded-3xl my-0 sm:my-4 border border-slate-100">
                <Header 
                    messages={messages} 
                    onClearDiary={handleClearDiary} 
                    onGetInsight={handleGetInsight}
                    isGeneratingInsight={isGeneratingInsight}
                />
                
                <div className="flex-1 p-4 sm:p-8 overflow-y-auto custom-scrollbar relative bg-slate-50">
                     {/* Background Pattern */}
                     <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>

                     {messages.length === 0 ? (
                        <div className="text-center text-slate-500 h-full flex flex-col items-center justify-center animate-fade-in-up p-8">
                            <div className="w-32 h-32 bg-indigo-50 rounded-full flex items-center justify-center mb-8 shadow-inner">
                                <SparklesIcon className="w-16 h-16 text-indigo-300" />
                            </div>
                            <h3 className="font-bold text-2xl text-slate-700 mb-3">Your Private Sanctuary</h3>
                            <p className="max-w-md mx-auto text-lg leading-relaxed">
                                Share your thoughts, feelings, or just talk about your day. Hamna is here to listen, understand, and support you.
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-2 pb-20">
                            {renderMessages()}
                            {botStatus === 'processing' && (
                                 <div className="flex items-start gap-3 animate-fade-in-up">
                                    <div className="w-8 h-8 flex-shrink-0 flex items-center justify-center rounded-full bg-slate-200 text-slate-500">
                                        <AiBotIcon className="w-5 h-5" />
                                    </div>
                                    <div className="p-4 rounded-2xl bg-white border border-slate-100 rounded-tl-none shadow-sm">
                                        <div className="flex items-center gap-1.5">
                                            <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce"></div>
                                            <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                                            <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                    <div ref={endOfMessagesRef} />
                </div>
                
                {/* Input Area */}
                <div className="bg-white border-t border-slate-100 p-4 sm:p-6 relative z-20">
                    {/* Listening Indicator */}
                    {botStatus === 'listening' && (
                         <div className="absolute -top-10 left-0 right-0 flex justify-center pointer-events-none">
                            <div className="bg-indigo-600 text-white text-xs font-bold px-4 py-1.5 rounded-full shadow-lg animate-bounce flex items-center gap-2">
                                <span className="relative flex h-2 w-2">
                                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
                                  <span className="relative inline-flex rounded-full h-2 w-2 bg-white"></span>
                                </span>
                                Listening...
                            </div>
                        </div>
                    )}

                    {/* Suggestion Chips */}
                    {(messages.length === 0 || botStatus === 'idle') && !input && (
                        <div className="flex gap-2 overflow-x-auto pb-4 mb-2 no-scrollbar">
                            {suggestions.map((suggestion, index) => (
                                <button
                                    key={index}
                                    onClick={() => handleSend(suggestion)}
                                    className="flex-shrink-0 px-4 py-2 bg-slate-50 text-slate-600 text-sm font-medium rounded-xl hover:bg-indigo-50 hover:text-indigo-600 transition-all border border-slate-200 whitespace-nowrap"
                                >
                                    {suggestion}
                                </button>
                            ))}
                        </div>
                    )}

                    <form onSubmit={(e) => { e.preventDefault(); handleSend(); }} className="flex items-end gap-3">
                        <div className="flex-1 bg-slate-100 rounded-3xl flex items-center p-2 border border-transparent focus-within:border-indigo-300 focus-within:bg-white focus-within:ring-4 focus-within:ring-indigo-100 transition-all">
                            <button 
                                type="button" 
                                onClick={toggleMic} 
                                className={`p-3 rounded-full transition-all flex-shrink-0 ${
                                    botStatus === 'listening' 
                                        ? 'bg-red-500 text-white shadow-md hover:bg-red-600' 
                                        : 'bg-white text-slate-400 hover:text-indigo-500 hover:bg-indigo-50'
                                }`}
                                title={botStatus === 'listening' ? 'Stop Listening' : 'Start Voice Input'}
                            >
                                {botStatus === 'listening' ? <span className="animate-pulse"><XMarkIcon className="w-6 h-6"/></span> : <MicrophoneIcon className="w-6 h-6" />}
                            </button>
                            
                            <input 
                                type="text"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                placeholder={botStatus === 'listening' ? "Speak now..." : "Type your thoughts..."}
                                className="flex-1 bg-transparent text-slate-800 placeholder:text-slate-400 focus:outline-none text-lg px-3 py-2 min-w-0"
                                disabled={botStatus === 'processing'}
                            />
                        </div>
                        
                        <button 
                            type="submit" 
                            className="p-4 rounded-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:shadow-lg hover:scale-105 transition-all disabled:opacity-50 disabled:scale-100 flex-shrink-0" 
                            disabled={!input.trim() && botStatus !== 'listening'}
                            aria-label="Send message"
                        >
                            <PaperAirplaneIcon className="w-6 h-6 translate-x-0.5 -translate-y-0.5" />
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};
