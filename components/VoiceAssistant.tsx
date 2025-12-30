
import React, { useState, useEffect, useRef } from 'react';
import { AiBotIcon, MicrophoneIcon } from './icons/Icons';
import { interpretVoiceCommand, getConversationalResponse, generateCompanionSpeech } from '../services/geminiService';
import { playEncodedAudio, resumeAudioContext } from '../services/audioService';
import { Page, InterpretedVoiceCommand } from '../types';

interface VoiceAssistantProps {
    setCurrentPage: (page: Page) => void;
    onLogout: () => void;
    onSos?: () => void;
    userRole: 'patient' | 'doctor';
}

const VoiceAssistant: React.FC<VoiceAssistantProps> = ({ setCurrentPage, onLogout, onSos, userRole }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [status, setStatus] = useState<'idle' | 'listening' | 'processing' | 'responding'>('idle');
    const [feedbackText, setFeedbackText] = useState("Hello! I'm your ElderlyEase Companion.");
    const [transcript, setTranscript] = useState('');
    const [micPermission, setMicPermission] = useState<'granted' | 'denied' | 'prompt'>('prompt');
    
    const recognitionRef = useRef<SpeechRecognition | null>(null);
    const timeoutRef = useRef<number | null>(null);
    
    // Refs to track state inside event listeners without triggering re-renders/re-effects
    const isOpenRef = useRef(isOpen);
    const statusRef = useRef(status);
    const isProcessingResult = useRef(false);

    // Sync refs with state
    useEffect(() => {
        isOpenRef.current = isOpen;
    }, [isOpen]);

    useEffect(() => {
        statusRef.current = status;
    }, [status]);

    const speakWithCompanionVoice = async (text: string, onEndCallback?: () => void) => {
        try {
            const audioData = await generateCompanionSpeech(text);
            if (audioData) {
                await playEncodedAudio(audioData, onEndCallback);
            } else {
                 onEndCallback?.();
            }
        } catch (error) {
            console.error("Failed to speak with companion voice:", error);
            onEndCallback?.();
        }
    };
    
    const startListening = () => {
        if (!recognitionRef.current || !isOpenRef.current) return;
        if (statusRef.current === 'listening') return;

        try {
            recognitionRef.current.start();
            setStatus('listening');
            setFeedbackText('Listening...');
            setTranscript('');
            isProcessingResult.current = false;
        } catch (e) {
             console.debug("Recognition start error (likely already active):", e);
             setStatus('listening');
        }
    };

    const stopListening = () => {
        if (recognitionRef.current) {
            try {
                recognitionRef.current.stop();
            } catch (e) {
                console.debug("Error stopping recognition:", e);
            }
        }
    };

    const processCommand = async (command: string) => {
        if (!command) return;
        
        isProcessingResult.current = true;
        stopListening();
        
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
        setStatus('processing');
        setFeedbackText('Thinking...');
        
        try {
            const resultString = await interpretVoiceCommand(command, userRole);
            let result: InterpretedVoiceCommand;
            try {
                result = JSON.parse(resultString);
            } catch (e) {
                console.error("Failed to parse JSON", e);
                result = { action: 'general_query' };
            }
            
            if (!result || !result.action) {
                result = { action: 'general_query' };
            }
            
            let shouldClose = true;
            setStatus('responding');

            if (result.action !== 'general_query' && result.confirmation_text) {
                setFeedbackText(result.confirmation_text);
                await speakWithCompanionVoice(result.confirmation_text);
            }
            
            switch (result.action) {
                case 'navigate':
                    if (result.page) setCurrentPage(result.page);
                    break;
                case 'diary':
                     if (result.entry) {
                        const event = new CustomEvent('addHamnaEntry', { detail: result.entry });
                        window.dispatchEvent(event);
                        setCurrentPage('Wellness');
                    }
                    break;
                case 'sos':
                    if (onSos) {
                        onSos();
                    } else {
                        const sosMessage = "SOS is not available for your account type.";
                        setFeedbackText(sosMessage);
                        await speakWithCompanionVoice(sosMessage);
                    }
                    break;
                case 'logout':
                    onLogout();
                    break;
                case 'general_query':
                    shouldClose = false;
                    const conversationalResponse = await getConversationalResponse(command, userRole);
                    setFeedbackText(conversationalResponse);
                    
                    await speakWithCompanionVoice(conversationalResponse, () => {
                        if (isOpenRef.current) {
                             // Automatically start listening again for conversation flow
                             setTimeout(() => {
                               startListening();
                            }, 100);
                        }
                    });
                    return; 
                case 'unknown':
                default:
                    shouldClose = false; 
                    if (!result.confirmation_text) {
                        const unknownMessage = "Sorry, I didn't catch that. Can you say it again?";
                        setFeedbackText(unknownMessage);
                        await speakWithCompanionVoice(unknownMessage, startListening);
                    } else {
                        startListening();
                    }
                    return; 
            }

            if (shouldClose) {
                 timeoutRef.current = window.setTimeout(() => {
                    setIsOpen(false);
                    setStatus('idle');
                }, 3000);
            }
        } catch (error) {
            console.error("Error processing command:", error);
            setStatus('responding');
            const errorMessage = "I'm having trouble connecting. Please check your internet.";
            setFeedbackText(errorMessage);
            await speakWithCompanionVoice(errorMessage, startListening);
        }
    };

    useEffect(() => {
        if (!isOpen) return;

        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRecognition) {
            console.warn('Speech Recognition not supported.');
            setFeedbackText("Voice not supported in this browser.");
            return;
        }

        const recognition = new SpeechRecognition();
        recognition.continuous = false; 
        recognition.interimResults = true;
        
        recognition.onresult = (event: any) => {
            let finalTranscript = '';
            let interimTranscript = '';
            for (let i = event.resultIndex; i < event.results.length; ++i) {
                if (event.results[i].isFinal) {
                    finalTranscript += event.results[i][0].transcript;
                } else {
                    interimTranscript += event.results[i][0].transcript;
                }
            }
            
            if (interimTranscript) setTranscript(interimTranscript);
            
            if (finalTranscript) {
                const command = finalTranscript.trim();
                if (command) {
                    setTranscript(command);
                    processCommand(command);
                }
            }
        };

        recognition.onerror = (event: any) => {
            if (statusRef.current === 'processing' || statusRef.current === 'responding') return;
            if (event.error === 'no-speech') return;

            if (event.error === 'not-allowed') {
                setFeedbackText("Microphone access was denied.");
                setMicPermission('denied');
                setStatus('idle');
                return;
            }
            console.debug('Speech recognition error:', event.error);
        };

        recognition.onend = () => {
            const shouldRestart = 
                isOpenRef.current && 
                !isProcessingResult.current && 
                statusRef.current === 'listening';

            if (shouldRestart) {
                setTimeout(() => {
                    if (isOpenRef.current && statusRef.current === 'listening') {
                        try {
                            recognition.start();
                        } catch (e) {}
                    }
                }, 200);
            } else if (!isOpenRef.current) {
                setStatus('idle');
            }
        };

        recognitionRef.current = recognition;
        startListening();

        return () => {
            if (recognitionRef.current) {
                 try {
                    recognitionRef.current.stop();
                } catch (e) {}
            }
            if (timeoutRef.current) clearTimeout(timeoutRef.current);
        };
    }, [isOpen]);

    const handleMicClick = async () => {
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
    
        // CRITICAL: Resume AudioContext on user gesture to allow playback later
        await resumeAudioContext();

        if (!isOpen) {
            setIsOpen(true);
            return;
        }
    
        if (status === 'listening') {
            setStatus('idle'); 
            stopListening();
            return;
        } else if (status === 'idle') {
             startListening();
        }
    };

    if (!isOpen) {
        return (
            <div className="fixed bottom-8 right-8 z-50 group">
                 {/* Pulsing Effect */}
                <div className="absolute inset-0 bg-primary rounded-full opacity-0 group-hover:animate-ping"></div>
                
                <button 
                    onClick={handleMicClick}
                    className="relative bg-gradient-to-br from-primary to-teal-600 text-white p-4 rounded-full shadow-2xl hover:shadow-primary/50 hover:scale-110 transition-all duration-300 flex items-center justify-center"
                    aria-label="Open Voice Assistant"
                >
                    <AiBotIcon className="w-8 h-8" />
                </button>
            </div>
        );
    }

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-end justify-center sm:items-center animate-fade-in">
            <div className="bg-white w-full sm:w-[32rem] sm:rounded-[2.5rem] rounded-t-[2.5rem] shadow-2xl overflow-hidden flex flex-col relative mb-0 sm:mb-10 animate-slide-in-up">
                {/* Header / Visualizer Area */}
                <div className="h-48 bg-gradient-to-br from-slate-900 to-slate-800 flex flex-col items-center justify-center relative p-6">
                    <button 
                        onClick={() => setIsOpen(false)}
                        className="absolute top-6 right-6 text-white/50 hover:text-white transition-colors bg-white/10 p-2 rounded-full"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>

                    <div className={`relative w-24 h-24 flex items-center justify-center rounded-full transition-all duration-500 ${status === 'listening' ? 'scale-110' : 'scale-100'}`}>
                        <div className={`absolute inset-0 bg-primary rounded-full blur-xl opacity-40 ${status === 'listening' ? 'animate-pulse' : ''}`}></div>
                        <div className="bg-white/10 backdrop-blur-md border border-white/20 p-5 rounded-full z-10 shadow-2xl">
                            <AiBotIcon className="w-12 h-12 text-white" />
                        </div>
                        
                        {/* Listening Rings */}
                        {status === 'listening' && (
                            <>
                                <div className="absolute inset-0 border-4 border-primary/30 rounded-full animate-[ping_2s_infinite]"></div>
                                <div className="absolute inset-0 border-4 border-primary/20 rounded-full animate-[ping_2s_infinite_0.5s]"></div>
                            </>
                        )}
                    </div>

                    <h3 className="text-white font-bold text-xl mt-6 tracking-tight">
                        {status === 'listening' ? 'Listening...' : status === 'processing' ? 'Thinking...' : status === 'responding' ? 'Speaking...' : 'Tap mic to speak'}
                    </h3>
                </div>

                {/* Transcript & Feedback Area */}
                <div className="p-8 text-center flex-1 flex flex-col justify-center bg-slate-50">
                     {transcript && (
                        <p className="text-lg font-medium text-slate-400 mb-4 italic">"{transcript}"</p>
                    )}
                    <p className={`text-xl font-semibold leading-relaxed transition-all ${status === 'responding' ? 'text-primary' : 'text-slate-700'}`}>
                        {feedbackText}
                    </p>
                </div>

                {/* Controls */}
                <div className="p-6 pb-8 bg-white flex justify-center">
                    <button 
                        onClick={handleMicClick}
                        className={`p-6 rounded-full transition-all duration-300 shadow-xl hover:scale-105 ${
                            status === 'listening' 
                                ? 'bg-red-500 text-white shadow-red-500/40' 
                                : 'bg-primary text-white shadow-primary/40'
                        }`}
                    >
                        <MicrophoneIcon className={`w-8 h-8 ${status === 'listening' ? 'animate-pulse' : ''}`} />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default VoiceAssistant;
