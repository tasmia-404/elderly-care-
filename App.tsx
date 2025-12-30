import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import DashboardPage from './pages/DashboardPage';
import RemindersPage from './pages/RemindersPage';
import RecordsPage from './pages/RecordsPage';
import SymptomCheckerPage from './pages/SymptomCheckerPage';
import EducationPage from './pages/EducationPage';
import CommunityHubPage from './pages/CommunityHubPage';
import ConsultationPage from './pages/ConsultationPage';
import WellnessPage from './pages/WellnessPage';
import LocationPage from './pages/LocationPage';
import ProfilePage from './pages/ProfilePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import AgePage from './pages/AgePage';
import RoleSelectionPage from './pages/RoleSelectionPage';
import DoctorLoginPage from './pages/DoctorLoginPage';
import DoctorRegisterPage from './pages/DoctorRegisterPage';
import DoctorDashboardPage from './pages/DoctorDashboardPage';
import DoctorSchedulePage from './pages/DoctorSchedulePage';
import DoctorRecordsPage from './pages/DoctorRecordsPage';
import DoctorProfilePage from './pages/DoctorProfilePage';
import DoctorConnectPage from './pages/DoctorConnectPage';
import DoctorRequestsPage from './pages/DoctorRequestsPage';
import DoctorSidebar from './components/DoctorSidebar';
import SosModal from './components/SosModal';
import { getCurrentLocation } from './services/locationService';
import { sendSosAlert } from './services/sosService';
import { findNearbyEmergencyServices } from './services/geminiService';
import { MOCK_COMMUNITY_POSTS, MOCK_CONNECTION_REQUESTS, MOCK_DOCTORS, MOCK_DOCTOR_CHATS, MOCK_DOCTOR_PATIENTS, MOCK_RECORDS } from './constants';
import { UserData, Page, SosStatus, CommunityPost, AmbulanceDetails, ConnectionRequest, Doctor, ChatMessage, MedicalRecord } from './types';
import AmbulanceTrackerPage from './pages/AmbulanceTrackerPage';
import { generateKeyPair, loadKeyPair, storeKeyPair, encryptMessage, encryptMockChats } from './services/encryptionService';
import VoiceAssistant from './components/VoiceAssistant';


const App: React.FC = () => {
    type AppState = 'role_selection' | 'login' | 'register' | 'age_gate' | 'doctor_login' | 'doctor_register' | 'logged_in';

    const [appState, setAppState] = useState<AppState>('role_selection');
    const [userRole, setUserRole] = useState<'patient' | 'doctor' | null>(null);
    const [currentPage, setCurrentPage] = useState<Page>('Dashboard');
    const [userData, setUserData] = useState<UserData | null>(null);
    const [tempUserData, setTempUserData] = useState<Omit<UserData, 'age'> | null>(null);
    
    const [doctors, setDoctors] = useState<Doctor[]>(MOCK_DOCTORS);

    // Shared Medical Records State
    const [medicalRecords, setMedicalRecords] = useState<MedicalRecord[]>(MOCK_RECORDS);

    // SOS State
    const [isSosModalOpen, setIsSosModalOpen] = useState(false);
    const [sosStatus, setSosStatus] = useState<SosStatus>('idle');
    const [sosDetails, setSosDetails] = useState<string | null>(null);
    const [ambulanceDetails, setAmbulanceDetails] = useState<AmbulanceDetails | null>(null);

    // Community Posts State
    const [posts, setPosts] = useState<CommunityPost[]>(MOCK_COMMUNITY_POSTS);
    
    // Connection Requests State
    const [connectionRequests, setConnectionRequests] = useState<ConnectionRequest[]>(MOCK_CONNECTION_REQUESTS);
    
    // Centralized Chat State for real-time interaction (now stores encrypted messages)
    const [chats, setChats] = useState<Record<string, ChatMessage[]>>({});

    // E2EE State
    const [isEncryptionReady, setIsEncryptionReady] = useState(false);
    const [currentUserKeyPair, setCurrentUserKeyPair] = useState<CryptoKeyPair | null>(null);
    const [publicKeys, setPublicKeys] = useState<Record<string, CryptoKey>>({});
    const [currentUserId, setCurrentUserId] = useState<string | null>(null);


    const initEncryption = async (userId: string, role: 'patient' | 'doctor') => {
        console.log("Initializing encryption for user:", userId);

        const allUserIds = [
            ...MOCK_DOCTOR_PATIENTS.map(p => p.id),
            ...MOCK_DOCTORS.map(d => d.id)
        ];

        const allKeys: Record<string, CryptoKey> = {};
        
        for (const id of allUserIds) {
            let keyPair = await loadKeyPair(id);
            if (!keyPair) {
                console.log(`Generating new key pair for mock user ${id}`);
                keyPair = await generateKeyPair();
                await storeKeyPair(id, keyPair);
            }
            allKeys[id] = keyPair.publicKey;
        }

        let userKeyPair = await loadKeyPair(userId);
        if (!userKeyPair) {
            console.log(`Generating new key pair for current user ${userId}`);
            userKeyPair = await generateKeyPair();
            await storeKeyPair(userId, userKeyPair);
        }
        allKeys[userId] = userKeyPair.publicKey;
        
        setCurrentUserKeyPair(userKeyPair);
        setPublicKeys(allKeys);
        
        // Encrypt mock chats on first load
        console.log("Encrypting mock chat history...");
        const encryptedMockChats = await encryptMockChats(MOCK_DOCTOR_CHATS, allKeys);
        setChats(encryptedMockChats);
        
        setIsEncryptionReady(true);
        console.log("Encryption ready.");
    };


    // Check for saved user data on initial load
    useEffect(() => {
        const savedUserData = localStorage.getItem('userData');
        const savedUserRole = localStorage.getItem('userRole');
        if (savedUserData && savedUserRole) {
            const parsedUserData = JSON.parse(savedUserData);
            const role = savedUserRole as 'patient' | 'doctor';
            const userId = role === 'patient' ? 'p1' : 'doc1'; // Mock user IDs

            setUserData(parsedUserData);
            setUserRole(role);
            setAppState('logged_in');
            setCurrentUserId(userId);

            if (role === 'doctor') {
                setCurrentPage('DoctorDashboard');
            }
            // Initialize encryption with the loaded user ID
            initEncryption(userId, role);
        }
    }, []);

    const handleLogin = () => {
        const mockUserData: UserData = {
            patientName: 'Tasmia',
            email: 'tasmia@email.com',
            phone: '123-456-7890',
            age: 72,
            guardianName: 'Ahmed',
            guardianPhone: '098-765-4321'
        };
        localStorage.setItem('userData', JSON.stringify(mockUserData));
        localStorage.setItem('userRole', 'patient');
        const userId = 'p1';
        setUserData(mockUserData);
        setUserRole('patient');
        setAppState('logged_in');
        setCurrentPage('Dashboard');
        setCurrentUserId(userId);
        initEncryption(userId, 'patient');
    };
    
    const handleDoctorLogin = () => {
         const mockDoctorData: UserData = { 
            patientName: 'Dr. Emily Carter',
            email: 'dr.carter@email.com',
            phone: '555-123-4567',
            specialization: 'General Practice',
            guardianName: '', 
            guardianPhone: '' 
        };
        localStorage.setItem('userData', JSON.stringify(mockDoctorData));
        localStorage.setItem('userRole', 'doctor');
        const userId = 'doc1';
        setUserData(mockDoctorData);
        setUserRole('doctor');
        setAppState('logged_in');
        setCurrentPage('DoctorDashboard');
        setCurrentUserId(userId);
        initEncryption(userId, 'doctor');
    };

    const handleRegister = (newUserData: Omit<UserData, 'age'>) => {
        setTempUserData(newUserData);
        setAppState('age_gate');
    };

    const handleDoctorRegister = (newDoctorData: UserData) => {
        const newDoctor: Doctor = {
            id: `doc-${Date.now()}`,
            name: newDoctorData.patientName,
            specialty: newDoctorData.specialization || 'General Practice',
            avatar: `https://i.pravatar.cc/150?u=${Date.now()}`,
            online: true,
            bio: `A newly registered doctor specializing in ${newDoctorData.specialization || 'General Practice'}.`,
            connectionStatus: 'not_connected',
        };
        
        setDoctors(prevDoctors => [...prevDoctors, newDoctor]);
        
        localStorage.setItem('userData', JSON.stringify(newDoctorData));
        localStorage.setItem('userRole', 'doctor');
        const userId = newDoctor.id; // Use the new doctor's ID
        setUserData(newDoctorData);
        setUserRole('doctor');
        setAppState('logged_in');
        setCurrentPage('DoctorDashboard');
        setCurrentUserId(userId);
        initEncryption(userId, 'doctor');
    };
    
    const handleCompleteRegistration = (age: number) => {
        if(tempUserData){
            const finalUserData = { ...tempUserData, age };
            localStorage.setItem('userData', JSON.stringify(finalUserData));
            localStorage.setItem('userRole', 'patient');
            const userId = 'p1'; // For now, new registrations still map to the mock 'p1'
            setUserData(finalUserData);
            setUserRole('patient');
            setAppState('logged_in');
            setCurrentPage('Dashboard');
            setCurrentUserId(userId);
            initEncryption(userId, 'patient');
        }
    };
    
     const handleUpdateProfile = (newUserData: UserData) => {
        setUserData(newUserData);
        localStorage.setItem('userData', JSON.stringify(newUserData));
        window.dispatchEvent(new Event('userDataChanged'));
    };

    const handleLogout = () => {
        localStorage.removeItem('userData');
        localStorage.removeItem('userRole');
        setUserData(null);
        setAppState('role_selection');
        setUserRole(null);
        setCurrentPage('Dashboard');
        // Clear encryption state
        setCurrentUserKeyPair(null);
        setCurrentUserId(null);
        setPublicKeys({});
        setIsEncryptionReady(false);
    };
    
    const handleCreateRequest = (newRequest: Omit<ConnectionRequest, 'id' | 'timestamp' | 'status'>) => {
        const request: ConnectionRequest = {
            ...newRequest,
            id: `req-${Date.now()}`,
            timestamp: new Date(),
            status: 'pending',
        };
        setConnectionRequests(prev => [...prev, request]);
    };

    const handleUpdateRequestStatus = (requestId: string, status: 'accepted' | 'declined') => {
        setConnectionRequests(prev => prev.map(req => req.id === requestId ? { ...req, status } : req));
    };
    
    const handleSendMessage = async (chatId: string, message: Omit<ChatMessage, 'id' | 'timestamp' | 'content'> & { content: { type: 'text' | 'image', value: string } }) => {
        if (!isEncryptionReady || !currentUserId) {
            alert("Encryption is not ready. Cannot send message.");
            return;
        }

        const plaintext = message.content.value;
        const senderId = currentUserId;
        const receiverId = userRole === 'patient' ? chatId : Object.keys(publicKeys).find(k => k === chatId) || '';

        if (!receiverId) {
            alert("Recipient not found.");
            return;
        }

        const senderPublicKey = publicKeys[senderId];
        const receiverPublicKey = publicKeys[receiverId];
        
        if (!senderPublicKey || !receiverPublicKey) {
            alert("Cannot find encryption keys for sender or receiver.");
            return;
        }

        try {
            const ciphertextForSender = await encryptMessage(plaintext, senderPublicKey);
            const ciphertextForReceiver = await encryptMessage(plaintext, receiverPublicKey);

            const newMessageId = `msg-${Date.now()}`;
            const encryptedMessage: ChatMessage = {
                id: newMessageId,
                senderId: senderId,
                role: message.role,
                content: {
                    type: 'text',
                    value: '', // Deprecated, use ciphertexts
                    ciphertexts: {
                        [senderId]: ciphertextForSender,
                        [receiverId]: ciphertextForReceiver,
                    }
                },
                timestamp: new Date(),
                status: 'sending'
            };

            setChats(prev => {
                const currentChat = prev[chatId] || [];
                return {
                    ...prev,
                    [chatId]: [...currentChat, encryptedMessage]
                };
            });

            // Simulate status updates
            setTimeout(() => {
                setChats(prev => {
                    const currentChat = prev[chatId] || [];
                    return {
                        ...prev,
                        [chatId]: currentChat.map(m => m.id === newMessageId ? { ...m, status: 'sent' } : m)
                    };
                });
            }, 1000);

            setTimeout(() => {
                setChats(prev => {
                    const currentChat = prev[chatId] || [];
                    return {
                        ...prev,
                        [chatId]: currentChat.map(m => m.id === newMessageId ? { ...m, status: 'read' } : m)
                    };
                });
            }, 3000);

        } catch (error) {
            console.error("Failed to encrypt and send message:", error);
            alert("An error occurred while sending the message.");
        }
    };

    const handleAddMedicalRecord = (record: MedicalRecord) => {
        setMedicalRecords(prev => [record, ...prev]);
    };

    const handleSos = async () => {
        if (!userData) {
            alert("Please log in to use the SOS feature.");
            return;
        }
        if (!userData.guardianPhone) {
            alert("Guardian phone number is not set. Please update your profile.");
            return;
        }

        setIsSosModalOpen(true);
        setSosStatus('sending');
        setSosDetails("Getting your location...");

        try {
            const location = await getCurrentLocation();
            const guardianPhone = userData.guardianPhone.replace(/\D/g, '');
            const message = `EMERGENCY! ${userData.patientName} needs help.\nCurrent location: https://www.google.com/maps?q=${location.lat},${location.lng}`;
            const whatsappUrl = `https://wa.me/${guardianPhone}?text=${encodeURIComponent(message)}`;
            window.open(whatsappUrl, '_blank');
            
            await new Promise(resolve => setTimeout(resolve, 1000));

            setSosStatus('searching');
            setSosDetails("Guardian alerted via WhatsApp. Finding nearest emergency services...");
            await sendSosAlert(location); 

            const emergencyResponse = await findNearbyEmergencyServices(location);
            const groundingChunks = emergencyResponse.candidates?.[0]?.groundingMetadata?.groundingChunks;

            let details = "An ambulance has been dispatched.";
            let hospitalName = "City General Hospital";
            let originCoords = { lat: location.lat + 0.05, lng: location.lng + 0.05 };

            if (groundingChunks && groundingChunks.length > 0 && groundingChunks[0].maps) {
                const nearestService = groundingChunks[0].maps;
                hospitalName = nearestService.title;
                details = `${hospitalName} has been notified and is on the way.`;
                const uri = nearestService.uri;
                const match = uri.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
                if (match && match[1] && match[2]) {
                    originCoords = { lat: parseFloat(match[1]), lng: parseFloat(match[2]) };
                }
            }

            setSosStatus('dispatched');
            setSosDetails(details);

            setTimeout(() => {
                setSosStatus('sent');
                setSosDetails("Help is on the way. Tracking ambulance now.");
                setAmbulanceDetails({
                    origin: originCoords,
                    destination: { lat: location.lat, lng: location.lng },
                    eta: 8,
                    hospital: hospitalName,
                });
                setCurrentPage('AmbulanceTracker');
                setIsSosModalOpen(false);
            }, 2000);

        } catch (error) {
            console.error("SOS process failed:", error);
            setSosStatus('failed');
            setSosDetails(error instanceof Error ? error.message : "An unknown error occurred.");
        }
    };


    const renderPage = () => {
        if (currentPage === 'AmbulanceTracker') return <AmbulanceTrackerPage details={ambulanceDetails} />;
        
        switch (currentPage) {
            case 'Dashboard': return <DashboardPage setCurrentPage={setCurrentPage} onSos={handleSos} userData={userData} />;
            case 'Reminders': return <RemindersPage />;
            case 'SymptomChecker': return <SymptomCheckerPage />;
            case 'Education': return <EducationPage />;
            case 'Community': return <CommunityHubPage posts={posts} setPosts={setPosts} userData={userData} />;
            case 'Connect': return <ConsultationPage doctors={doctors} userData={userData} connectionRequests={connectionRequests} onCreateRequest={handleCreateRequest} chats={chats} onSendMessage={handleSendMessage} currentUserId={currentUserId} currentUserKeyPair={currentUserKeyPair} />;
            case 'Wellness': return <WellnessPage />;
            case 'Location': return <LocationPage />;
            case 'Profile': return userData ? <ProfilePage userData={userData} onUpdateProfile={handleUpdateProfile} /> : null;
            
            case 'Records': 
                if (userRole === 'doctor') return <DoctorRecordsPage records={medicalRecords} onAddRecord={handleAddMedicalRecord} />;
                return <RecordsPage records={medicalRecords} onAddRecord={handleAddMedicalRecord} />; 

            case 'DoctorDashboard': return <DoctorDashboardPage setCurrentPage={setCurrentPage} />;
            case 'DoctorConnect': return <DoctorConnectPage userData={userData} connectionRequests={connectionRequests} chats={chats} onSendMessage={handleSendMessage} currentUserId={currentUserId} currentUserKeyPair={currentUserKeyPair} />;
            case 'DoctorRequests': return <DoctorRequestsPage requests={connectionRequests} onUpdateRequestStatus={handleUpdateRequestStatus} />;
            case 'Appointments': return <DoctorSchedulePage />;
            case 'DoctorProfile': return userData ? <DoctorProfilePage userData={userData} onUpdateProfile={handleUpdateProfile} /> : null;
            
            default: 
                return userRole === 'doctor' 
                    ? <DoctorDashboardPage setCurrentPage={setCurrentPage} /> 
                    : <DashboardPage setCurrentPage={setCurrentPage} onSos={handleSos} userData={userData} />;
        }
    };

    if (appState === 'role_selection') {
        return <RoleSelectionPage onSelectRole={(role) => {
            setUserRole(role);
            setAppState(role === 'patient' ? 'login' : 'doctor_login');
        }} />;
    }
    
    if (appState === 'login') {
        return <LoginPage onLogin={handleLogin} onGoToRegister={() => setAppState('register')} />;
    }

    if (appState === 'register') {
        return <RegisterPage onRegister={handleRegister} onGoToLogin={() => setAppState('login')} />;
    }
    
    if (appState === 'age_gate' && tempUserData) {
        return <AgePage userName={tempUserData.patientName} onCompleteRegistration={handleCompleteRegistration} onGoBack={() => setAppState('register')} />;
    }
    
    if (appState === 'doctor_login') {
        return <DoctorLoginPage onLogin={handleDoctorLogin} onGoToRegister={() => setAppState('doctor_register')} />;
    }

    if (appState === 'doctor_register') {
        return <DoctorRegisterPage onRegister={handleDoctorRegister} onGoToLogin={() => setAppState('doctor_login')} />;
    }

    if (appState === 'logged_in' && userData && userRole) {
        return (
            <div className="flex h-screen bg-slate-50 font-sans overflow-hidden">
                {userRole === 'patient' ? (
                    <Sidebar 
                        currentPage={currentPage} 
                        setCurrentPage={setCurrentPage}
                        onLogout={handleLogout}
                        onSos={handleSos}
                        userData={userData}
                    />
                ) : (
                    <DoctorSidebar
                        currentPage={currentPage}
                        setCurrentPage={setCurrentPage}
                        onLogout={handleLogout}
                        userData={userData}
                        pendingRequests={connectionRequests.filter(r => r.status === 'pending').length}
                    />
                )}
                <main className="flex-1 p-4 md:p-6 overflow-y-auto relative scroll-smooth">
                    <div className="max-w-7xl mx-auto h-full flex flex-col">
                         {renderPage()}
                    </div>
                </main>
                <VoiceAssistant 
                    setCurrentPage={setCurrentPage}
                    onLogout={handleLogout}
                    onSos={userRole === 'patient' ? handleSos : undefined}
                    userRole={userRole}
                />
                <SosModal 
                    isOpen={isSosModalOpen} 
                    onClose={() => {
                        setIsSosModalOpen(false);
                        if (sosStatus !== 'sent') {
                            setCurrentPage('Dashboard');
                        }
                    }} 
                    status={sosStatus} 
                    details={sosDetails} 
                />
            </div>
        );
    }
    
    return null; 
};

export default App;