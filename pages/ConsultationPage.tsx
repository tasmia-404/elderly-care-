import React, { useState, useEffect, useRef } from 'react';
import { Doctor, ChatMessage, Appointment, UserData, ConnectionRequest, ConnectionStatus } from '../types';
import { 
    UserPlusIcon, 
    ClockIcon, 
    InformationCircleIcon, 
    ChatIcon, 
    CheckCircleIcon, 
    PaperAirplaneIcon, 
    CalendarIcon, 
    CameraIcon,
    CheckIcon,
    DoubleCheckIcon,
    SearchIcon,
    VideoIcon,
    BellIcon,
    BellIconSolid,
    LockClosedIcon,
    TrashIcon
} from '../components/icons/Icons';
import ScheduleAppointmentModal from '../components/ScheduleAppointmentModal';
import CameraModal from '../components/CameraModal';
import VideoCallModal from '../components/VideoCallModal';
import { MOCK_APPOINTMENTS } from '../constants';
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

const TypingIndicator = () => (
    <div className="flex items-center gap-1 px-4 py-3 bg-white border border-slate-100 rounded-2xl rounded-tl-none w-fit shadow-sm mb-2 animate-fade-in-up">
        <div className="w-2 h-2 bg-slate-400 rounded-full animate-[bounce_1s_infinite_0ms]"></div>
        <div className="w-2 h-2 bg-slate-400 rounded-full animate-[bounce_1s_infinite_200ms]"></div>
        <div className="w-2 h-2 bg-slate-400 rounded-full animate-[bounce_1s_infinite_400ms]"></div>
    </div>
);

type DoctorListType = 'my_doctors' | 'find_doctors';
type ActiveTab = 'chat' | 'profile' | 'appointments';

interface ConsultationPageProps {
    doctors: Doctor[];
    userData: UserData | null;
    connectionRequests: ConnectionRequest[];
    onCreateRequest: (newRequest: Omit<ConnectionRequest, 'id' | 'timestamp' | 'status'>) => void;
    chats: Record<string, ChatMessage[]>;
    onSendMessage: (chatId: string, message: Omit<ChatMessage, 'id' | 'timestamp' | 'content'> & { content: { type: 'text' | 'image', value: string } }) => void;
    currentUserId: string | null;
    currentUserKeyPair: CryptoKeyPair | null;
}

const MessageStatus: React.FC<{ status?: ChatMessage['status'] }> = ({ status }) => {
    if (status === 'sending') return <ClockIcon className="w-3.5 h-3.5 text-white/70" />;
    if (status === 'sent') return <CheckIcon className="w-3.5 h-3.5 text-white/70" />;
    if (status === 'read') return <DoubleCheckIcon className="w-3.5 h-3.5 text-white" />;
    return null;
};

const Timestamp: React.FC<{ date: Date }> = ({ date }) => {
    const timeString = new Date(date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    return <span>{timeString}</span>;
};


const ConsultationPage: React.FC<ConsultationPageProps> = ({ doctors, userData, connectionRequests, onCreateRequest, chats, onSendMessage, currentUserId, currentUserKeyPair }) => {
    const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
    const [doctorListType, setDoctorListType] = useState<DoctorListType>('my_doctors');
    const [activeTab, setActiveTab] = useState<ActiveTab>('chat');
    
    const [appointments, setAppointments] = useState<Appointment[]>(MOCK_APPOINTMENTS);

    const [newMessage, setNewMessage] = useState('');
    const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
    const [isCameraOpen, setIsCameraOpen] = useState(false);
    const [isVideoCallOpen, setIsVideoCallOpen] = useState(false);
    const [specialtyFilter, setSpecialtyFilter] = useState('');
    const [isDoctorTyping, setIsDoctorTyping] = useState(false);


    const chatEndRef = useRef<HTMLDivElement>(null);
    
    const quickReplies = [
        "Yes, I took my medication.",
        "I'm feeling much better.",
        "Can we reschedule?",
        "Thank you, Doctor.",
        "I have a question about my prescription."
    ];

    const getDoctorConnectionStatus = (doctorId: string): ConnectionStatus => {
        const acceptedRequest = connectionRequests.find(r => r.doctorId === doctorId && r.status === 'accepted');
        if (acceptedRequest) return 'connected';
        
        const pendingRequest = connectionRequests.find(r => r.doctorId === doctorId && r.status === 'pending');
        if (pendingRequest) return 'request_sent';
        
        return 'not_connected';
    };
    
    const doctorsWithStatus = React.useMemo(() => {
        return doctors.map(doc => ({
            ...doc,
            connectionStatus: getDoctorConnectionStatus(doc.id)
        }));
    }, [doctors, connectionRequests]);


    useEffect(() => {
        const firstConnected = doctorsWithStatus.find(d => d.connectionStatus === 'connected');
        if (firstConnected) {
            setSelectedDoctor(firstConnected);
        } else {
            setSelectedDoctor(null);
        }
    }, [doctorsWithStatus]);
    

    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [chats, selectedDoctor, isDoctorTyping]);

    const handleConnectRequest = (doctor: Doctor) => {
        if (!userData) return;
        onCreateRequest({
            patientId: currentUserId || 'p1',
            patientName: userData.patientName,
            patientAvatar: localStorage.getItem('profilePicUrl') || 'https://i.pravatar.cc/150?u=tasmia',
            patientAge: userData.age || 0,
            doctorId: doctor.id,
        });
    };

    const handleSendMessage = (text: string = newMessage) => {
        if (!text.trim() || !selectedDoctor || !currentUserId) return;
        
        const doctorId = selectedDoctor.id;
        const userMsg = {
            role: 'user' as const,
            content: { type: 'text' as const, value: text },
            status: 'sent' as const
        };
        
        onSendMessage(doctorId, userMsg);
        setNewMessage('');
        
        // Simulate doctor typing response (mock visual only)
        setTimeout(() => setIsDoctorTyping(true), 1500);
        setTimeout(() => setIsDoctorTyping(false), 4000);
    };
    
    const handleSendImage = (imageDataUrl: string) => {
        if (!selectedDoctor) return;
        const doctorId = selectedDoctor.id;
        setIsCameraOpen(false);
    };

    const handleBookAppointment = (details: { date: string, time: string }) => {
        if (!selectedDoctor) return;
        const newAppointment: Appointment = {
            id: `appt-${Date.now()}`,
            doctorId: selectedDoctor.id,
            date: details.date,
            time: details.time,
            status: 'upcoming',
            reminderSet: false,
        };
        setAppointments([...appointments, newAppointment]);
        setIsBookingModalOpen(false);
    };

    const handleToggleReminder = (appointmentId: string) => {
        let appointmentDate: string | undefined;
        let isSettingReminder = false;

        setAppointments(prev =>
            prev.map(apt => {
                if (apt.id === appointmentId) {
                    if (!apt.reminderSet) {
                        appointmentDate = apt.date;
                        isSettingReminder = true;
                    }
                    return { ...apt, reminderSet: !apt.reminderSet };
                }
                return apt;
            })
        );
        
        if (isSettingReminder && appointmentDate) {
            const reminderDay = new Date(appointmentDate);
            reminderDay.setDate(reminderDay.getDate() - 1); 
            alert(`Reminder set! You will be notified on ${reminderDay.toLocaleDateString()}.`);
        }
    };
    
    const handleDeleteAppointment = (appointmentId: string) => {
        if (window.confirm("Are you sure you want to cancel this appointment?")) {
            setAppointments(prev => prev.filter(apt => apt.id !== appointmentId));
        }
    };


    const myDoctors = doctorsWithStatus.filter(d => d.connectionStatus === 'connected');
    const findDoctors = doctorsWithStatus
        .filter(d => 
            d.specialty.toLowerCase().includes(specialtyFilter.toLowerCase())
        );

    return (
        <div className="animate-fade-in-up h-full flex flex-col">
            <div className="flex justify-between items-end mb-6 flex-shrink-0">
                <div>
                    <h2 className="text-4xl font-extrabold text-slate-800 tracking-tight">Connect</h2>
                    <p className="text-slate-500 font-medium mt-2">Chat with your doctors and book appointments.</p>
                </div>
            </div>
            
            <div className="flex-1 flex gap-6 min-h-0">
                {/* Sidebar List */}
                <div className="w-1/3 bg-white rounded-[2rem] shadow-sm border border-slate-100 flex flex-col overflow-hidden">
                    <div className="p-5 border-b border-slate-100">
                        <div className="flex bg-slate-100 p-1 rounded-xl">
                            <button onClick={() => { setDoctorListType('my_doctors'); setSpecialtyFilter(''); }} className={`flex-1 py-2.5 rounded-lg text-sm font-bold transition-all ${doctorListType === 'my_doctors' ? 'bg-white shadow-sm text-slate-800' : 'text-slate-500'}`}>My Doctors</button>
                            <button onClick={() => setDoctorListType('find_doctors')} className={`flex-1 py-2.5 rounded-lg text-sm font-bold transition-all ${doctorListType === 'find_doctors' ? 'bg-white shadow-sm text-slate-800' : 'text-slate-500'}`}>Find Doctors</button>
                        </div>
                        {doctorListType === 'find_doctors' && (
                            <div className="mt-4 relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <SearchIcon className="w-5 h-5 text-slate-400" />
                                </div>
                                <input
                                    type="text"
                                    placeholder="Search specialty..."
                                    value={specialtyFilter}
                                    onChange={(e) => setSpecialtyFilter(e.target.value)}
                                    className="w-full pl-10 pr-4 py-2 bg-slate-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-primary/20 focus:bg-white transition-all"
                                />
                            </div>
                        )}
                    </div>
                    <div className="overflow-y-auto flex-1 p-2">
                        {(doctorListType === 'my_doctors' ? myDoctors : findDoctors).map(doc => (
                            <div key={doc.id} onClick={() => { setSelectedDoctor(doc); if (doc.connectionStatus === 'connected') setActiveTab('chat'); }}
                                className={`p-3 mb-2 flex items-center cursor-pointer rounded-2xl transition-all ${selectedDoctor?.id === doc.id ? 'bg-primary/10 ring-2 ring-primary/20' : 'hover:bg-slate-50'}`}>
                                <div className="relative">
                                    <img src={doc.avatar} alt={doc.name} className="w-14 h-14 rounded-full object-cover border-2 border-white shadow-sm"/>
                                    {doc.online && <span className="absolute bottom-0 right-0 block h-3.5 w-3.5 rounded-full bg-green-500 border-2 border-white"></span>}
                                </div>
                                <div className="ml-4 flex-1 overflow-hidden">
                                    <p className="font-bold text-slate-800 truncate">{doc.name}</p>
                                    <p className="text-xs font-semibold text-slate-500 truncate">{doc.specialty}</p>
                                </div>
                                {doctorListType === 'find_doctors' && (
                                    doc.connectionStatus === 'not_connected' ?
                                        <button onClick={(e) => { e.stopPropagation(); handleConnectRequest(doc); }} className="p-2 bg-primary text-white rounded-full hover:bg-primary-dark transition-colors"><UserPlusIcon className="w-5 h-5" /></button> :
                                        <span className="text-[10px] font-bold uppercase text-slate-400 bg-slate-100 px-2 py-1 rounded-full">Sent</span>
                                )}
                            </div>
                        ))}
                    </div>
                </div>

                {/* Main Content Panel */}
                <div className="w-2/3 bg-white rounded-[2rem] shadow-sm border border-slate-100 flex flex-col overflow-hidden">
                    {selectedDoctor ? (
                        <>
                            <div className="p-4 px-6 border-b border-slate-100 flex items-center justify-between flex-shrink-0 bg-white/80 backdrop-blur-md">
                                <div className="flex items-center">
                                    <img src={selectedDoctor.avatar} alt={selectedDoctor.name} className="w-12 h-12 rounded-full object-cover"/>
                                    <div className="ml-4">
                                        <h3 className="text-lg font-bold text-slate-800">{selectedDoctor.name}</h3>
                                        <p className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center">
                                            {selectedDoctor.online ? <span className="text-green-500 mr-1">●</span> : <span className="text-slate-300 mr-1">●</span>}
                                            {selectedDoctor.online ? 'Online' : 'Offline'}
                                        </p>
                                    </div>
                                </div>
                                {selectedDoctor.connectionStatus === 'connected' && (
                                <div className="flex items-center gap-2">
                                    <div className="flex bg-slate-100 p-1 rounded-xl">
                                        <button onClick={() => setActiveTab('chat')} className={`p-2.5 rounded-lg transition-all ${activeTab === 'chat' ? 'bg-white shadow-sm text-primary' : 'text-slate-400 hover:text-slate-600'}`}><ChatIcon className="w-5 h-5"/></button>
                                        <button onClick={() => setActiveTab('appointments')} className={`p-2.5 rounded-lg transition-all ${activeTab === 'appointments' ? 'bg-white shadow-sm text-primary' : 'text-slate-400 hover:text-slate-600'}`}><ClockIcon className="w-5 h-5"/></button>
                                        <button onClick={() => setActiveTab('profile')} className={`p-2.5 rounded-lg transition-all ${activeTab === 'profile' ? 'bg-white shadow-sm text-primary' : 'text-slate-400 hover:text-slate-600'}`}><InformationCircleIcon className="w-5 h-5"/></button>
                                    </div>
                                    <div className="w-px h-8 bg-slate-200 mx-1"></div>
                                    <button onClick={() => setIsVideoCallOpen(true)} className="p-3 rounded-xl bg-secondary/10 text-secondary hover:bg-secondary hover:text-white transition-all shadow-sm" aria-label="Start video call">
                                        <VideoIcon className="w-5 h-5"/>
                                    </button>
                                </div>
                                )}
                            </div>
                            
                            <div className="flex-1 p-6 overflow-y-auto min-h-0 bg-slate-50">
                                {activeTab === 'chat' && (selectedDoctor.connectionStatus === 'connected' ? (
                                    <>
                                        <div className="flex justify-center mb-6">
                                            <span className="bg-slate-200/50 text-slate-500 text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full flex items-center gap-2">
                                                <LockClosedIcon className="w-3 h-3"/> End-to-End Encrypted
                                            </span>
                                        </div>
                                        <div className="space-y-6">
                                            {(chats[selectedDoctor.id] || []).map(msg => (
                                                <div key={msg.id} className={`flex items-end gap-3 ${msg.role === 'user' ? 'justify-end' : ''}`}>
                                                    {msg.role === 'model' && <img src={selectedDoctor.avatar} className="w-8 h-8 rounded-full object-cover shadow-sm"/>}
                                                    <div className={`max-w-xs md:max-w-md p-4 rounded-2xl text-sm shadow-sm ${msg.role === 'user' ? 'bg-gradient-to-br from-primary to-teal-500 text-white rounded-br-none' : 'bg-white text-slate-700 rounded-bl-none'}`}>
                                                        {msg.content.type === 'text' && currentUserId && currentUserKeyPair ? (
                                                            <DecryptedMessageContent message={msg} currentUserId={currentUserId} privateKey={currentUserKeyPair.privateKey} />
                                                        ) : (
                                                            <img src={msg.content.value} alt="User submission" className="rounded-xl max-w-full h-auto" />
                                                        )}
                                                         <div className={`flex items-center justify-end gap-1.5 text-[10px] mt-1 ${msg.role === 'user' ? 'text-primary-light/80' : 'text-slate-400'}`}>
                                                            <Timestamp date={msg.timestamp} />
                                                            {msg.role === 'user' && <MessageStatus status={msg.status} />}
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                            {isDoctorTyping && (
                                                <div className="flex items-end gap-3">
                                                    <img src={selectedDoctor.avatar} className="w-8 h-8 rounded-full object-cover"/>
                                                    <TypingIndicator />
                                                </div>
                                            )}
                                            <div ref={chatEndRef} />
                                        </div>
                                    </>
                                ) : (
                                    <div className="text-center text-slate-500 h-full flex flex-col items-center justify-center p-6">
                                        <div className="bg-white p-8 rounded-[2rem] shadow-sm max-w-sm">
                                            {selectedDoctor.connectionStatus === 'request_sent' ? (
                                                <>
                                                    <CheckCircleIcon className="w-16 h-16 text-slate-200 mb-4 mx-auto" />
                                                    <h3 className="font-bold text-xl text-slate-700">Request Sent</h3>
                                                    <p className="mt-2">You can chat with Dr. {selectedDoctor.name} once they accept your request.</p>
                                                </>
                                            ) : (
                                                <>
                                                    <UserPlusIcon className="w-16 h-16 text-slate-200 mb-4 mx-auto" />
                                                    <h3 className="font-bold text-xl text-slate-700">Connect with Dr. {selectedDoctor.name}</h3>
                                                    <p className="mb-6 mt-2">Send a request to start a secure conversation.</p>
                                                    <button onClick={(e) => { e.stopPropagation(); handleConnectRequest(selectedDoctor); }} className="px-6 py-3 font-bold bg-primary text-white rounded-xl hover:bg-primary-dark transition-colors shadow-lg shadow-primary/30">Send Request</button>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                ))}

                                {activeTab === 'profile' && (
                                    <div className="bg-white rounded-3xl shadow-sm p-8">
                                        <h4 className="font-bold text-slate-800 text-xl mb-4">About Dr. {selectedDoctor.name}</h4>
                                        <p className="text-slate-600 leading-relaxed text-lg">{selectedDoctor.bio}</p>
                                    </div>
                                )}

                                {activeTab === 'appointments' && (
                                    <div className="space-y-4">
                                        <div className="flex justify-between items-center mb-2">
                                            <h4 className="font-bold text-slate-800 text-lg">Your Appointments</h4>
                                            <button onClick={() => setIsBookingModalOpen(true)} className="px-4 py-2 bg-primary text-white rounded-xl font-bold text-sm hover:bg-primary-dark transition-colors shadow-lg shadow-primary/20">+ Book New</button>
                                        </div>
                                        <ul className="space-y-3">
                                            {appointments.filter(a => a.doctorId === selectedDoctor.id).map(apt => (
                                                <li key={apt.id} className="p-5 bg-white rounded-2xl flex items-center shadow-sm border border-slate-100 group hover:shadow-md transition-all">
                                                    <div className={`w-14 h-14 rounded-2xl flex-shrink-0 mr-5 flex items-center justify-center ${apt.status === 'upcoming' ? 'bg-blue-50 text-blue-600' : 'bg-green-50 text-green-600'}`}>
                                                      {apt.status === 'upcoming' ? <CalendarIcon className="w-7 h-7" /> : <CheckCircleIcon className="w-7 h-7" />}
                                                    </div>
                                                    <div className="flex-1">
                                                        <p className="font-bold text-slate-800 text-lg">{new Date(apt.date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                                                        <p className="text-slate-500 font-medium">{apt.time}</p>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <span className={`px-3 py-1 text-xs font-bold uppercase tracking-wider rounded-lg ${apt.status === 'upcoming' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'}`}>{apt.status}</span>
                                                        {apt.status === 'upcoming' && (
                                                            <button 
                                                                onClick={() => handleToggleReminder(apt.id)}
                                                                className={`p-2 rounded-xl transition-colors ${apt.reminderSet ? 'text-accent bg-accent/10' : 'text-slate-400 hover:bg-slate-100'}`}
                                                                title={apt.reminderSet ? 'Cancel Reminder' : 'Set Reminder'}
                                                            >
                                                                {apt.reminderSet ? <BellIconSolid className="w-5 h-5"/> : <BellIcon className="w-5 h-5"/>}
                                                            </button>
                                                        )}
                                                        {apt.status === 'upcoming' && (
                                                            <button 
                                                                onClick={() => handleDeleteAppointment(apt.id)}
                                                                className="p-2 rounded-xl text-slate-400 hover:bg-red-50 hover:text-danger transition-colors"
                                                                title="Cancel Appointment"
                                                            >
                                                                <TrashIcon className="w-5 h-5"/>
                                                            </button>
                                                        )}
                                                    </div>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                            </div>
                            
                            {activeTab === 'chat' && selectedDoctor.connectionStatus === 'connected' && (
                                <div className="p-4 bg-white border-t border-slate-100 flex-shrink-0">
                                    <div className="flex gap-2 overflow-x-auto pb-3 mb-2 no-scrollbar">
                                        {quickReplies.map((reply, idx) => (
                                            <button
                                                key={idx}
                                                onClick={() => handleSendMessage(reply)}
                                                className="flex-shrink-0 px-4 py-1.5 bg-slate-50 text-slate-600 text-xs font-bold rounded-full hover:bg-primary/10 hover:text-primary transition-colors border border-slate-100"
                                            >
                                                {reply}
                                            </button>
                                        ))}
                                    </div>
                                    
                                    <div className="flex items-center gap-2 bg-slate-50 rounded-[1.5rem] p-2 border border-slate-100 focus-within:border-primary/30 focus-within:bg-white focus-within:ring-4 focus-within:ring-primary/10 transition-all">
                                        <button onClick={() => setIsCameraOpen(true)} className="p-3 text-slate-400 hover:text-primary bg-white rounded-xl shadow-sm transition-colors">
                                            <CameraIcon className="w-5 h-5" />
                                        </button>
                                        <input type="text" placeholder="Type your message..." value={newMessage} onChange={(e) => setNewMessage(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                                            className="flex-1 bg-transparent px-2 text-slate-800 focus:outline-none font-medium"/>
                                        <button onClick={() => handleSendMessage()} className="p-3 rounded-xl bg-gradient-to-r from-primary to-teal-500 text-white hover:shadow-lg hover:shadow-primary/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed" disabled={!newMessage.trim() || !currentUserKeyPair}>
                                            <PaperAirplaneIcon className="w-5 h-5 translate-x-0.5 -translate-y-0.5" />
                                        </button>
                                    </div>
                                </div>
                            )}
                        </>
                    ) : (
                        <div className="flex flex-col items-center justify-center h-full text-slate-400 text-center p-12 bg-slate-50/50">
                            <div className="w-32 h-32 bg-white rounded-full flex items-center justify-center shadow-sm mb-6">
                                <ChatIcon className="w-16 h-16 text-slate-200" />
                            </div>
                            <h3 className="text-2xl font-bold text-slate-700">Select a conversation</h3>
                            <p className="text-lg mt-2 max-w-xs mx-auto">Choose a doctor from the list to view your chat history and appointments.</p>
                        </div>
                    )}
                </div>
            </div>
            {selectedDoctor && <ScheduleAppointmentModal isOpen={isBookingModalOpen} onClose={() => setIsBookingModalOpen(false)} doctorName={selectedDoctor.name} onBook={handleBookAppointment} />}
            <CameraModal isOpen={isCameraOpen} onClose={() => setIsCameraOpen(false)} onSendImage={handleSendImage} />
            <VideoCallModal isOpen={isVideoCallOpen} onClose={() => setIsVideoCallOpen(false)} doctor={selectedDoctor} />
        </div>
    );
};

export default ConsultationPage;