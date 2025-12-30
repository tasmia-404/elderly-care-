import React, { useState, useEffect, useRef, useMemo } from 'react';
import { MOCK_DOCTOR_PATIENTS, MOCK_APPOINTMENTS } from '../constants';
import { DoctorPatientInfo, ChatMessage, UserData, ConnectionRequest, Appointment } from '../types';
import { useRelativeTime } from '../hooks/useRelativeTime';
import { 
    PaperAirplaneIcon, 
    SearchIcon,
    ChatIcon as ChatBubbleIcon,
    CheckIcon,
    DoubleCheckIcon,
    ClockIcon,
    VideoIcon,
    CalendarIcon,
    LockClosedIcon
} from '../components/icons/Icons';
import ScheduleAppointmentModal from '../components/ScheduleAppointmentModal';
import VideoCallModal from '../components/VideoCallModal';
import { decryptMessage } from '../services/encryptionService';

// --- Sub-components for E2EE Chat ---

const DecryptedMessageContent: React.FC<{
    message: ChatMessage;
    currentUserId: string;
    privateKey: CryptoKey;
}> = ({ message, currentUserId, privateKey }) => {
    const [decryptedText, setDecryptedText] = useState<string | null>(null);
    const [isDecrypting, setIsDecrypting] = useState(true);

    useEffect(() => {
        const decrypt = async () => {
            if (!message.content.ciphertexts || !privateKey) {
                setDecryptedText("Error: Missing data for decryption.");
                setIsDecrypting(false);
                return;
            }
            const ciphertext = message.content.ciphertexts[currentUserId];
            if (!ciphertext) {
                setDecryptedText("Error: No message content for you.");
                setIsDecrypting(false);
                return;
            }
            try {
                const plaintext = await decryptMessage(ciphertext, privateKey);
                setDecryptedText(plaintext);
            } catch (error) {
                console.error("Decryption failed:", error);
                setDecryptedText("Could not decrypt message.");
            } finally {
                setIsDecrypting(false);
            }
        };
        decrypt();
    }, [message, currentUserId, privateKey]);

    if (isDecrypting) {
        return <p className="p-2 pb-0 text-sm italic text-slate-400">Decrypting...</p>;
    }

    return <p className="p-2 pb-0 leading-relaxed">{decryptedText}</p>;
};

// Typing Indicator Component
const TypingIndicator = () => (
    <div className="flex items-center gap-1 px-4 py-3 bg-white border border-slate-100 rounded-2xl rounded-tl-none w-fit shadow-sm mb-2 animate-fade-in-up">
        <div className="w-2 h-2 bg-slate-400 rounded-full animate-[bounce_1s_infinite_0ms]"></div>
        <div className="w-2 h-2 bg-slate-400 rounded-full animate-[bounce_1s_infinite_200ms]"></div>
        <div className="w-2 h-2 bg-slate-400 rounded-full animate-[bounce_1s_infinite_400ms]"></div>
    </div>
);

interface DoctorConnectPageProps {
    userData: UserData | null;
    connectionRequests: ConnectionRequest[];
    chats: Record<string, ChatMessage[]>;
    onSendMessage: (chatId: string, message: Omit<ChatMessage, 'id' | 'timestamp' | 'content'> & { content: { type: 'text' | 'image', value: string } }) => void;
    currentUserId: string | null;
    currentUserKeyPair: CryptoKeyPair | null;
}

const MessageStatus: React.FC<{ status?: ChatMessage['status'] }> = ({ status }) => {
    if (status === 'sending') return <ClockIcon className="w-3.5 h-3.5 text-primary-light/70" />;
    if (status === 'sent') return <CheckIcon className="w-3.5 h-3.5 text-primary-light/70" />;
    if (status === 'read') return <DoubleCheckIcon className="w-3.5 h-3.5 text-sky-500" />;
    return null;
};

const Timestamp: React.FC<{ date: Date }> = ({ date }) => {
    const timeString = new Date(date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    return <span>{timeString}</span>;
};

const DoctorConnectPage: React.FC<DoctorConnectPageProps> = ({ userData, connectionRequests, chats, onSendMessage, currentUserId, currentUserKeyPair }) => {
    const [patients, setPatients] = useState<DoctorPatientInfo[]>(MOCK_DOCTOR_PATIENTS);
    const [selectedPatient, setSelectedPatient] = useState<DoctorPatientInfo | null>(null);
    const [newMessage, setNewMessage] = useState('');
    const [patientSearch, setPatientSearch] = useState('');
    const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
    const [isVideoCallOpen, setIsVideoCallOpen] = useState(false);
    const [appointments, setAppointments] = useState<Appointment[]>(MOCK_APPOINTMENTS);
    const [isPatientTyping, setIsPatientTyping] = useState(false);

    const chatEndRef = useRef<HTMLDivElement>(null);

    const connectedPatientIds = useMemo(() => 
        new Set(connectionRequests.filter(r => r.status === 'accepted').map(r => r.patientId)),
    [connectionRequests]);
    
    const connectedPatients = useMemo(() =>
        patients.filter(p => connectedPatientIds.has(p.id) || p.id === 'p1'),
    [patients, connectedPatientIds]);


    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [chats, selectedPatient, isPatientTyping]);
    
    const handleBookAppointment = (details: { date: string, time: string }) => {
        if (!selectedPatient || !currentUserId) return;
        const newAppointment: Appointment = {
            id: `appt-${Date.now()}`,
            doctorId: currentUserId,
            date: details.date,
            time: details.time,
            status: 'upcoming',
            reminderSet: false,
        };
        setAppointments([...appointments, newAppointment]);
        setIsBookingModalOpen(false);
        const confirmationMsg = {
            role: 'model' as const,
            content: { type: 'text' as const, value: `I've scheduled an appointment for you on ${new Date(details.date).toLocaleDateString()} at ${details.time}.`},
        }
        onSendMessage(selectedPatient.id, confirmationMsg);
    };

    const handleSendMessage = () => {
        if (!newMessage.trim() || !selectedPatient) return;
        
        const patientId = selectedPatient.id;
        const doctorMsg = {
            role: 'model' as const,
            content: { type: 'text' as const, value: newMessage },
        };
        
        onSendMessage(patientId, doctorMsg);
        setNewMessage('');
        
        // Simulate patient typing briefly after doctor sends a message
        setTimeout(() => setIsPatientTyping(true), 2000);
        setTimeout(() => setIsPatientTyping(false), 5000);
    };

    const filteredPatients = useMemo(() =>
        connectedPatients.filter(p =>
            p.name.toLowerCase().includes(patientSearch.toLowerCase())
        ), [patientSearch, connectedPatients]
    );

    return (
        <div className="animate-fade-in-up h-full flex flex-col">
            <div className="flex justify-between items-center mb-6 flex-shrink-0">
                <div>
                    <h2 className="text-3xl font-bold text-slate-800">Connect</h2>
                    <p className="text-slate-500 mt-2">Securely message your patients.</p>
                </div>
            </div>
            
            <div className="flex-1 bg-white rounded-2xl shadow-lg flex overflow-hidden min-h-0">
                <div className="w-1/3 border-r border-slate-200/80 flex flex-col">
                    <div className="p-4 border-b border-slate-200/80">
                       <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <SearchIcon className="w-5 h-5 text-slate-400" />
                            </div>
                            <input
                                type="text"
                                placeholder="Search patients..."
                                value={patientSearch}
                                onChange={(e) => setPatientSearch(e.target.value)}
                                className="w-full pl-10 pr-4 py-2 bg-slate-100 border border-transparent rounded-lg text-sm focus:ring-secondary focus:border-secondary transition"
                            />
                        </div>
                    </div>
                    <ul className="overflow-y-auto flex-1">
                        {filteredPatients.map(patient => (
                            <li key={patient.id} onClick={() => setSelectedPatient(patient)}
                                className={`p-4 flex items-center cursor-pointer hover:bg-slate-100/70 transition-colors border-l-4 ${selectedPatient?.id === patient.id ? 'bg-secondary/10 border-secondary' : 'border-transparent'}`}>
                                <img src={patient.avatar} alt={patient.name} className="w-12 h-12 rounded-full"/>
                                <div className="ml-4 flex-1 overflow-hidden">
                                    <p className="font-semibold text-slate-800 truncate">{patient.name}</p>
                                    <p className="text-sm text-slate-500 truncate">{patient.age} years old</p>
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>

                <div className="w-2/3 flex flex-col bg-slate-50">
                    {selectedPatient ? (
                        <>
                            <div className="p-4 border-b border-slate-200/80 flex items-center justify-between flex-shrink-0 bg-white">
                                <div className="flex items-center">
                                    <img src={selectedPatient.avatar} alt={selectedPatient.name} className="w-12 h-12 rounded-full"/>
                                    <div className="ml-4">
                                        <h3 className="text-lg font-bold text-slate-800">{selectedPatient.name}</h3>
                                        <p className="text-sm text-slate-500">Last visit: {new Date(selectedPatient.lastVisit).toLocaleDateString()}</p>
                                    </div>
                                </div>
                                <div className="flex items-center space-x-2">
                                    <button onClick={() => setIsVideoCallOpen(true)} className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg transition-colors" title="Start Video Call">
                                        <VideoIcon className="w-6 h-6" />
                                    </button>
                                     <button onClick={() => setIsBookingModalOpen(true)} className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg transition-colors" title="Schedule Appointment">
                                        <CalendarIcon className="w-6 h-6" />
                                    </button>
                                </div>
                            </div>
                            
                            <div className="flex-1 p-6 overflow-y-auto min-h-0">
                                <div className="text-center text-xs text-slate-400 mb-4 flex items-center justify-center gap-2">
                                    <LockClosedIcon className="w-3 h-3"/>
                                    Messages are end-to-end encrypted.
                                </div>
                                <div className="space-y-4">
                                    {(chats[selectedPatient.id] || []).map(msg => (
                                        <div key={msg.id} className={`flex items-end gap-3 ${
                                            msg.role === 'model' ? 'justify-end' : 'justify-start'
                                        }`}>
                                            {msg.role === 'user' && <img src={selectedPatient.avatar} className="w-8 h-8 rounded-full"/>}
                                            
                                            <div className={`max-w-xs md:max-w-md p-1 rounded-2xl shadow-md ${
                                                msg.role === 'model'
                                                    ? 'bg-gradient-to-br from-primary to-teal-600 text-white rounded-br-none'
                                                    : 'bg-white text-slate-700 rounded-bl-none border'
                                            }`}>
                                                {msg.content.type === 'text' && currentUserId && currentUserKeyPair ? (
                                                     <DecryptedMessageContent message={msg} currentUserId={currentUserId} privateKey={currentUserKeyPair.privateKey} />
                                                ) : (
                                                    <p className="p-2 pb-0 leading-relaxed italic text-slate-400">[Unsupported encrypted content]</p>
                                                )}
                                                <div className={`flex items-center justify-end gap-1.5 text-[10px] px-3 pb-1.5 pt-0 ${
                                                    msg.role === 'model'
                                                        ? 'text-primary-light/70'
                                                        : 'text-slate-400'
                                                }`}>
                                                    <Timestamp date={msg.timestamp} />
                                                    {msg.role === 'model' && <MessageStatus status={msg.status} />}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                    {isPatientTyping && (
                                        <div className="flex items-end gap-3">
                                            <img src={selectedPatient.avatar} className="w-8 h-8 rounded-full"/>
                                            <TypingIndicator />
                                        </div>
                                    )}
                                    <div ref={chatEndRef} />
                                </div>
                            </div>
                            
                            <div className="p-4 bg-white/80 backdrop-blur-sm border-t border-slate-200/80 flex-shrink-0">
                                <form onSubmit={(e) => { e.preventDefault(); handleSendMessage(); }} className="flex items-center bg-slate-100 rounded-full p-1">
                                    <input type="text" placeholder={`Message ${selectedPatient.name}...`} value={newMessage} onChange={(e) => setNewMessage(e.target.value)}
                                        className="flex-1 bg-transparent px-3 py-2 text-slate-700 focus:outline-none"/>
                                    <button type="submit" className="p-2.5 rounded-full bg-secondary text-white hover:bg-sky-600 transition-colors disabled:bg-slate-400" disabled={!newMessage.trim() || !currentUserKeyPair}>
                                        <PaperAirplaneIcon className="w-5 h-5" />
                                    </button>
                                </form>
                            </div>
                        </>
                    ) : (
                        <div className="flex flex-col items-center justify-center h-full text-slate-400 text-center p-8">
                            <ChatBubbleIcon className="w-24 h-24 mb-4" />
                            <h3 className="text-xl font-semibold text-slate-600">Select a Patient</h3>
                            <p>Choose a patient from the list to view your conversation.</p>
                        </div>
                    )}
                </div>
            </div>
            {selectedPatient && <ScheduleAppointmentModal isOpen={isBookingModalOpen} onClose={() => setIsBookingModalOpen(false)} doctorName={selectedPatient.name} onBook={handleBookAppointment} />}
            <VideoCallModal isOpen={isVideoCallOpen} onClose={() => setIsVideoCallOpen(false)} doctor={{ id: 'doc-dummy', name: selectedPatient?.name || 'Patient', specialty: '', avatar: selectedPatient?.avatar || '', online: true, bio: '', connectionStatus: 'connected' }} />
        </div>
    );
};

export default DoctorConnectPage;