

export type Page = 
  'Dashboard' | 
  'Reminders' | 
  'Records' | 
  'SymptomChecker' | 
  'Education' | 
  'Community' | 
  'Connect' | 
  'Wellness' | 
  'Location' | 
  'Profile' |
  'AmbulanceTracker' |
  // Doctor Pages
  'DoctorDashboard' |
  'DoctorSchedule' |
  'Appointments' |
  'DoctorRecords' |
  'DoctorProfile' |
  'DoctorConnect' |
  'DoctorRequests';

export interface UserData {
  patientName: string;
  email: string;
  phone: string;
  age?: number;
  guardianName: string;
  guardianPhone: string;
  specialization?: string;
}

export interface Reminder {
  id: string;
  title: string;
  time: string; // e.g., "08:00 AM"
  completed: boolean;
  medication?: string;
  isUrgent?: boolean;
}

export interface MedicalRecord {
    id: string;
    patientId?: string; // Link record to a specific patient
    title: string;
    date: string;
    doctor: string;
    type: 'prescription' | 'lab_report' | 'doctor_note';
    fileUrl: string;
    mimeType: string;
}

export interface Article {
    id: string;
    title: string;
    category: string;
    summary: string;
    content: string;
    imageUrl: string;
}

export interface CommunityEvent {
    id: string;
    title: string;
    date: string;
    time: string;
    description: string;
    organizer: string;
    location: string;
    going: number;
}

export type ConnectionStatus = 'connected' | 'not_connected' | 'request_sent';

export interface Doctor {
    id: string;
    name: string;
    specialty: string;
    avatar: string;
    online: boolean;
    bio: string;
    connectionStatus: ConnectionStatus;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  senderId?: string;
  content: {
    type: 'text' | 'image';
    value: string; // Plaintext for mock data, but deprecated in favor of ciphertexts
    ciphertexts?: Record<string, string>; // { [userId]: ciphertext }
  };
  timestamp: Date;
  status?: 'sending' | 'sent' | 'read';
}


export interface Appointment {
    id: string;
    doctorId: string;
    date: string;
    time: string;
    status: 'upcoming' | 'completed';
    reminderSet: boolean;
}

export interface Comment {
    id: string;
    user: { name: string; avatar: string };
    text: string;
    likes: number;
    timestamp: Date;
}

export interface CommunityPost {
    id: string;
    user: { name: string; avatar: string };
    text: string;
    likes: number;
    comments: Comment[];
    timestamp: Date;
    media?: { type: 'image' | 'video', url: string };
}

// --- Doctor Types ---

export interface DoctorPatientInfo {
    id: string;
    name: string;
    age: number;
    lastVisit: string;
    avatar: string;
}

export interface DoctorAppointment {
    id: string;
    patientName: string;
    time: string;
    reason: string;
    patientId: string;
}

export interface DoctorMessage {
    id: string;
    patientName: string;
    snippet: string;
    timestamp: Date;
    isRead: boolean;
    patientId: string;
}

export interface ConnectionRequest {
    id: string;
    patientId: string;
    patientName: string;
    patientAvatar: string;
    patientAge: number;
    doctorId: string;
    status: 'pending' | 'accepted' | 'declined';
    timestamp: Date;
}


// --- SOS Types ---

export type SosStatus = 'idle' | 'sending' | 'searching' | 'dispatched' | 'sent' | 'failed';

export interface AmbulanceDetails {
  origin: { lat: number, lng: number };
  destination: { lat: number, lng: number };
  eta: number; // in minutes
  hospital: string;
}


// --- Wellness & Hamna Types ---
export interface MealAnalysis {
    healthScore: number;
    detectedItems: string[];
    calories: string;
    macros: {
        protein: string;
        carbohydrates: string;
        fat: string;
    };
    pros: string[];
    cons: string[];
    recommendations: string[];
}

export type Mood = "Happy" | "Calm" | "Neutral" | "Sad" | "Stressed" | "Unknown";

export interface HamnaMessage {
    id: string;
    role: 'user' | 'hamna';
    text: string;
    mood?: Mood;
    timestamp?: Date; // Added timestamp
}

// --- Voice Assistant Types ---
export type VoiceCommandAction = 'navigate' | 'diary' | 'sos' | 'logout' | 'general_query' | 'unknown';

export interface InterpretedVoiceCommand {
    action: VoiceCommandAction;
    page?: Page; // For navigate action
    entry?: string; // For diary action
    confirmation_text?: string; // Response in user's language
}

// Add global declaration for SpeechRecognition to be used across components.
// FIX: Replace the previous `declare global` block with a more complete definition
// for the Web Speech API. This defines the `SpeechRecognition` interface and its
// constructor, making the type globally available and resolving the "Cannot find name" errors.
declare global {
  // A simplified interface for the SpeechRecognition API to satisfy TypeScript.
  interface SpeechRecognition {
    continuous: boolean;
    interimResults: boolean;
    lang: string;
    start(): void;
    stop(): void;
    onresult: (event: any) => void;
    onerror: (event: any) => void;
    onend: () => void;
  }

  // The constructor for the SpeechRecognition object.
  var SpeechRecognition: {
    prototype: SpeechRecognition;
    new(): SpeechRecognition;
  };

  // The constructor for the webkit-prefixed version.
  var webkitSpeechRecognition: {
    prototype: SpeechRecognition;
    new(): SpeechRecognition;
  };

  interface Window {
    SpeechRecognition: typeof SpeechRecognition;
    webkitSpeechRecognition: typeof webkitSpeechRecognition;
  }
}