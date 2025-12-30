import { Reminder, MedicalRecord, Article, CommunityEvent, Doctor, ChatMessage, Appointment, CommunityPost, Comment, DoctorPatientInfo, DoctorAppointment, DoctorMessage, ConnectionRequest } from './types';

export const API_BASE_URL = '/api';

export const MOCK_DOCTORS: Doctor[] = [
  { 
    id: 'doc1', 
    name: 'Dr. Emily Carter', 
    specialty: 'General Practice', 
    avatar: 'https://i.pravatar.cc/150?u=doctor1', 
    online: true,
    bio: 'Dr. Carter has over 15 years of experience in family medicine, with a focus on geriatric care. She believes in a holistic approach to health.',
    connectionStatus: 'connected' // Start with one connected doctor for demo
  },
  { 
    id: 'doc2', 
    name: 'Dr. Ben Adams', 
    specialty: 'Cardiology', 
    avatar: 'https://i.pravatar.cc/150?u=doctor2', 
    online: false,
    bio: 'A leading cardiologist specializing in preventative care and managing chronic heart conditions. Graduated from Stanford University School of Medicine.',
    connectionStatus: 'not_connected' 
  },
  { 
    id: 'doc3', 
    name: 'Dr. Sarah Lee', 
    specialty: 'Dermatology', 
    avatar: 'https://i.pravatar.cc/150?u=doctor3', 
    online: true,
    bio: 'Dr. Lee is passionate about skin health for all ages and specializes in treating conditions common in older adults.',
    connectionStatus: 'not_connected'
  },
   { 
    id: 'doc4', 
    name: 'Dr. Marcus Allen', 
    specialty: 'Orthopedics', 
    avatar: 'https://i.pravatar.cc/150?u=doctor4', 
    online: false,
    bio: 'Expert in joint replacement and mobility issues. Committed to helping patients stay active and independent.',
    connectionStatus: 'not_connected'
  },
];

export const MOCK_CHATS: Record<string, ChatMessage[]> = {
  'doc1': [
    { id: 'chat1-1', role: 'model', content: { type: 'text', value: 'Hello! How are you feeling today?' }, timestamp: new Date(Date.now() - 1000 * 60 * 5) },
    { id: 'chat1-2', role: 'user', content: { type: 'text', value: 'A little better, thank you for asking.' }, timestamp: new Date(Date.now() - 1000 * 60 * 4) },
    { id: 'chat1-3', role: 'model', content: { type: 'text', value: 'That\'s great to hear. Don\'t forget about your appointment tomorrow at 2:00 PM.' }, timestamp: new Date(Date.now() - 1000 * 60 * 3) },
  ]
};

export const MOCK_APPOINTMENTS: Appointment[] = [
    { id: 'appt1', doctorId: 'doc1', date: '2024-08-15', time: '2:00 PM', status: 'upcoming', reminderSet: false },
    { id: 'appt2', doctorId: 'doc1', date: '2024-06-10', time: '11:00 AM', status: 'completed', reminderSet: false },
];


export const MOCK_REMINDERS: Reminder[] = [
  { id: '1', title: 'Morning Medication', time: '08:00', completed: true, medication: 'Metformin', isUrgent: false },
  { id: '2', title: 'Walk in the park', time: '10:30', completed: false, isUrgent: false },
  { id: '3', title: 'Afternoon Medication', time: '14:00', completed: false, medication: 'Lisinopril', isUrgent: true },
  { id: '4', title: 'Check Blood Pressure', time: '16:00', completed: false, isUrgent: false },
  { id: '5', title: 'Evening Medication', time: '20:00', completed: false, medication: 'Aspirin', isUrgent: false },
];

export const MOCK_RECORDS: MedicalRecord[] = [
  { id: 'rec1', patientId: 'p1', title: 'Annual Check-up Summary', date: '2023-10-15', doctor: 'Dr. Emily Carter', type: 'doctor_note', fileUrl: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?q=80&w=800', mimeType: 'image/jpeg' },
  { id: 'rec2', patientId: 'p1', title: 'Blood Test Results', date: '2023-09-22', doctor: 'Dr. Ben Adams', type: 'lab_report', fileUrl: 'https://images.unsplash.com/photo-1581093450021-4a7360e9a1c8?q=80&w=800', mimeType: 'image/jpeg' },
  { id: 'rec3', patientId: 'p1', title: 'Metformin Prescription', date: '2023-08-01', doctor: 'Dr. Emily Carter', type: 'prescription', fileUrl: 'https://images.unsplash.com/photo-1550572013-3c5b5a2f16e6?q=80&w=800', mimeType: 'image/jpeg' },
];

export const MOCK_ARTICLES: Article[] = [
  {
    id: 'art1',
    title: 'The Importance of a Balanced Diet for Seniors',
    category: 'Nutrition',
    summary: 'Discover why a balanced diet is crucial for maintaining health and vitality in your golden years.',
    content: 'A balanced diet rich in fruits, vegetables, lean proteins, and whole grains provides essential nutrients that support heart health, bone density, and immune function. For seniors, it\'s particularly important to focus on calcium for bones, vitamin B12 for nerve function, and fiber for digestive health. Reducing sodium and sugar intake can also help manage blood pressure and weight. Staying hydrated by drinking a lot of water throughout the day is equally vital.',
    imageUrl: 'https://images.unsplash.com/photo-1540420773420-2850a26b0f51?q=80&w=800',
  },
  {
    id: 'art2',
    title: 'Exercises for Elder People',
    category: 'Fitness',
    summary: 'Discover safe and effective exercises to improve strength, balance, and flexibility.',
    content: 'Regular physical activity is key to healthy aging. Gentle exercises like walking, swimming, and tai chi can improve cardiovascular health without putting stress on joints. Chair yoga and resistance bands are excellent for building strength and flexibility from the comfort of your home. Aim for at least 30 minutes of moderate activity most days of the week, but always listen to your body and consult a doctor before starting a new exercise regimen.\n\nKey areas to focus on:\n1. Balance Exercises: Helps prevent falls. Try standing on one foot or walking heel-to-toe.\n2. Strength Training: Use light weights or resistance bands to maintain muscle mass, which is crucial for metabolism and strength.\n3. Flexibility and Stretching: Gentle stretching can improve your range of motion and reduce stiffness. Yoga and Tai Chi are fantastic for this.\n4. Endurance: Activities like brisk walking or swimming improve heart and lung health.',
    imageUrl: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?q=80&w=800',
  },
   {
    id: 'art3',
    title: 'Mental Wellness and Cognitive Health',
    category: 'Mental Health',
    summary: 'Tips for keeping your mind sharp and maintaining emotional well-being as you age.',
    content: 'Cognitive health is just as important as physical health. Engaging in activities that challenge your brain, such as puzzles, reading, learning a new skill, or playing an instrument, can help maintain cognitive function. Social interaction is also crucial for mental wellness. Staying connected with friends, family, and community groups can combat feelings of loneliness and depression. Mindfulness and meditation can reduce stress and improve focus.',
    imageUrl: 'https://images.unsplash.com/photo-1517498394979-91512b963166?q=80&w=800',
  },
];


export const MOCK_EVENTS: CommunityEvent[] = [
    { id: 'evt2', title: 'Weekly Book Club', date: '2024-08-07', time: '2:00 PM', description: 'This week we are discussing "The Midnight Library".', organizer: 'Jane Smith', location: 'Community Center', going: 8 },
    { id: 'evt1', title: 'Morning Yoga in the Park', date: '2024-08-10', time: '09:00 AM', description: 'Gentle yoga session suitable for all levels.', organizer: 'Community Center', location: 'Central Park', going: 15 },
    { id: 'evt3', title: 'Gardening Group Meetup', date: '2024-08-12', time: '11:00 AM', description: 'Join us to tend to the community garden.', organizer: 'Tom Harris', location: 'Community Garden', going: 12 },
];

const MOCK_COMMENTS: Comment[] = [
    {
        id: 'comment1',
        user: { name: 'Arthur Harris', avatar: 'https://i.pravatar.cc/150?u=arthur' },
        text: 'That sounds wonderful, Eleanor!',
        likes: 2,
        timestamp: new Date(Date.now() - 1000 * 60 * 60), // 1 hour ago
    }
];

export const MOCK_COMMUNITY_POSTS: CommunityPost[] = [
    {
        id: 'post1',
        user: { name: 'Eleanor Vance', avatar: 'https://i.pravatar.cc/150?u=eleanor' },
        text: 'Just came back from a lovely morning walk in the park. The weather was perfect! ☀️',
        likes: 12,
        comments: MOCK_COMMENTS,
        timestamp: new Date(Date.now() - 1000 * 60 * 120), // 2 hours ago
    },
    {
        id: 'post2',
        user: { name: 'David Chen', avatar: 'https://i.pravatar.cc/150?u=david' },
        text: 'Finished a great book today for our book club. Can\'t wait to discuss it with everyone next week!',
        likes: 8,
        comments: [],
        timestamp: new Date(Date.now() - 1000 * 60 * 300), // 5 hours ago
    },
];

export const YOUTUBE_PLAYLIST_URL = 'https://www.youtube.com/watch?v=Gg48H-lrZHo&list=RDGMEMCMFH2exzjBeE_zAHHJOdxg&start_radio=1&rv=K1m7S6YqmfM';

// --- Data for Doctor Dashboard ---

export const MOCK_DOCTOR_PATIENTS: DoctorPatientInfo[] = [
    { id: 'p1', name: 'Tasmia', age: 72, lastVisit: '2024-07-15', avatar: 'https://i.pravatar.cc/150?u=tasmia' },
    { id: 'p2', name: 'Arthur Harris', age: 78, lastVisit: '2024-07-10', avatar: 'https://i.pravatar.cc/150?u=arthur' },
    { id: 'p3', name: 'Eleanor Vance', age: 81, lastVisit: '2024-06-28', avatar: 'https://i.pravatar.cc/150?u=eleanor' },
    { id: 'p4', name: 'David Chen', age: 75, lastVisit: '2024-07-05', avatar: 'https://i.pravatar.cc/150?u=david' },
    { id: 'p5', name: 'Maria Garcia', age: 69, lastVisit: '2024-07-18', avatar: 'https://i.pravatar.cc/150?u=maria' },
];

export const MOCK_DOCTOR_APPOINTMENTS: DoctorAppointment[] = [
    { id: 'da1', patientName: 'Tasmia', time: '09:30 AM', reason: 'Follow-up Check-up', patientId: 'p1' },
    { id: 'da2', patientName: 'Arthur Harris', time: '10:00 AM', reason: 'Blood Pressure Monitoring', patientId: 'p2' },
    { id: 'da3', patientName: 'Maria Garcia', time: '11:30 AM', reason: 'Annual Physical', patientId: 'p5' },
    { id: 'da4', patientName: 'David Chen', time: '02:00 PM', reason: 'Medication Review', patientId: 'p4' },
];

export const MOCK_DOCTOR_MESSAGES: DoctorMessage[] = [
    { id: 'dm1', patientName: 'Eleanor Vance', snippet: 'Just a quick question about my prescription...', timestamp: new Date(Date.now() - 1000 * 60 * 15), isRead: false, patientId: 'p3' },
    { id: 'dm2', patientName: 'Tasmia', snippet: 'Feeling much better today, thank you!', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2), isRead: false, patientId: 'p1' },
    { id: 'dm3', patientName: 'Arthur Harris', snippet: 'Is it okay to take this with food?', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 5), isRead: true, patientId: 'p2' },
];


// --- Data for Doctor Connect Page ---
export const MOCK_DOCTOR_CHATS: Record<string, ChatMessage[]> = {
  'p1': [ // Tasmia
    { id: 'chat1-1', role: 'model', content: { type: 'text', value: 'Hello Tasmia! How are you feeling today?' }, timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2) },
    { id: 'chat1-2', role: 'user', content: { type: 'text', value: 'A little better, thank you for asking.' }, timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2 + 1000 * 60 * 5) },
    { id: 'chat1-3', role: 'model', content: { type: 'text', value: 'That\'s great to hear. Don\'t forget about your appointment tomorrow at 2:00 PM.' }, timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2 + 1000 * 60 * 10) },
    { id: 'chat1-4', role: 'user', content: { type: 'text', value: 'I won\'t, thank you!' }, timestamp: new Date(Date.now() - 1000 * 60 * 5) , status: 'read'},
  ],
  'p2': [ // Arthur Harris
    { id: 'chat2-1', role: 'user', content: { type: 'text', value: 'Dr. Carter, is it okay to take my blood pressure medication with food?' }, timestamp: new Date(Date.now() - 1000 * 60 * 60 * 5) },
    { id: 'chat2-2', role: 'model', content: { type: 'text', value: 'Hello Arthur, yes, it\'s perfectly fine to take it with food. In fact, it can sometimes help prevent stomach upset.' }, timestamp: new Date(Date.now() - 1000 * 60 * 60 * 4) },
    { id: 'chat2-3', role: 'user', content: { type: 'text', value: 'Thank you, that\'s very helpful.'}, timestamp: new Date(Date.now() - 1000 * 60 * 60 * 3), status: 'sent' },
  ],
  'p3': [ // Eleanor Vance
    { id: 'chat3-1', role: 'user', content: { type: 'text', value: 'Just a quick question about my prescription...' }, timestamp: new Date(Date.now() - 1000 * 60 * 15), status: 'sent' },
  ],
  'p4': [ // David Chen
    // No messages yet
  ],
  'p5': [ // Maria Garcia
    { id: 'chat5-1', role: 'user', content: { type: 'text', value: 'Good morning Dr. Carter, just confirming my physical for next week.' }, timestamp: new Date(Date.now() - 1000 * 60 * 60 * 48) },
    { id: 'chat5-2', role: 'model', content: { type: 'text', value: 'Good morning Maria. Yes, I have you down for next Tuesday. See you then!' }, timestamp: new Date(Date.now() - 1000 * 60 * 60 * 47) },
  ]
};


export const MOCK_CONNECTION_REQUESTS: ConnectionRequest[] = [
    {
        id: 'req1',
        patientId: 'p3',
        patientName: 'Eleanor Vance',
        patientAvatar: 'https://i.pravatar.cc/150?u=eleanor',
        patientAge: 81,
        doctorId: 'doc2', // Request to Dr. Ben Adams
        status: 'pending',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 3), // 3 hours ago
    }
];