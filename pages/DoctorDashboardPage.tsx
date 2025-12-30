
import React, { useState, useMemo } from 'react';
import { Page, DoctorPatientInfo } from '../types';
import { MOCK_DOCTOR_APPOINTMENTS, MOCK_DOCTOR_MESSAGES, MOCK_DOCTOR_PATIENTS } from '../constants';
import { CalendarIcon, ChatBubbleIcon, UsersIcon, SearchIcon, RecordsIcon } from '../components/icons/Icons';
import { useRelativeTime } from '../hooks/useRelativeTime';

interface DoctorDashboardProps {
    setCurrentPage: (page: Page) => void;
}

const StatCard: React.FC<{ icon: React.ReactNode; label: string; value: string | number; color: string }> = ({ icon, label, value, color }) => (
    <div className="bg-white rounded-[2rem] shadow-soft p-6 flex items-center gap-5 border border-white/50">
        <div className={`w-14 h-14 flex-shrink-0 flex items-center justify-center rounded-2xl ${color} shadow-sm`}>
            {icon}
        </div>
        <div>
            <p className="text-3xl font-extrabold text-slate-800 tracking-tight">{value}</p>
            <p className="text-sm font-bold text-slate-400 uppercase tracking-wider">{label}</p>
        </div>
    </div>
);

const AppointmentItem: React.FC<{ appointment: typeof MOCK_DOCTOR_APPOINTMENTS[0], onPatientClick: () => void }> = ({ appointment, onPatientClick }) => (
    <div className="flex items-center gap-5 p-4 rounded-2xl bg-slate-50 hover:bg-slate-100 transition-colors cursor-pointer group">
        <div className="w-14 h-14 flex-shrink-0 flex flex-col items-center justify-center bg-white rounded-xl font-bold shadow-sm border border-slate-100 text-secondary">
            <span className="text-xs uppercase">{appointment.time.split(' ')[1]}</span>
            <span className="text-xl -mt-1 font-black">{appointment.time.split(' ')[0]}</span>
        </div>
        <div className="flex-1">
            <p className="font-bold text-slate-800 text-lg">{appointment.patientName}</p>
            <p className="text-sm text-slate-500 font-medium">{appointment.reason}</p>
        </div>
        <button onClick={(e) => { e.stopPropagation(); onPatientClick(); }} className="p-3 bg-white text-slate-400 hover:text-primary hover:shadow-md rounded-xl transition-all" title={`View ${appointment.patientName}'s records`}>
            <RecordsIcon className="w-5 h-5" />
        </button>
    </div>
);


const MessageItem: React.FC<{ message: typeof MOCK_DOCTOR_MESSAGES[0], onMessageClick: () => void }> = ({ message, onMessageClick }) => {
    const relativeTime = useRelativeTime(message.timestamp);
    return (
        <div onClick={onMessageClick} className="flex items-start gap-4 p-4 rounded-2xl hover:bg-slate-50 transition-colors cursor-pointer border border-transparent hover:border-slate-100">
            <div className={`w-3 h-3 rounded-full mt-2 flex-shrink-0 ${!message.isRead ? 'bg-primary shadow-glow' : 'bg-transparent'}`}></div>
            <div className="flex-1 min-w-0">
                <div className="flex justify-between items-baseline mb-1">
                    <p className={`text-lg truncate ${!message.isRead ? 'font-extrabold text-slate-800' : 'font-semibold text-slate-600'}`}>{message.patientName}</p>
                    <p className="text-xs font-bold text-slate-400">{relativeTime}</p>
                </div>
                <p className="text-sm text-slate-500 truncate font-medium">{message.snippet}</p>
            </div>
        </div>
    );
};

const PatientItem: React.FC<{ patient: DoctorPatientInfo, onPatientClick: () => void }> = ({ patient, onPatientClick }) => (
     <div onClick={onPatientClick} className="flex items-center gap-4 p-3 rounded-2xl hover:bg-slate-50 transition-colors cursor-pointer">
        <img src={patient.avatar} alt={patient.name} className="w-12 h-12 rounded-full object-cover border-2 border-white shadow-sm" />
        <div className="flex-1">
            <p className="font-bold text-slate-800">{patient.name}</p>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wide">{patient.age} years old</p>
        </div>
    </div>
);

const DoctorDashboardPage: React.FC<DoctorDashboardProps> = ({ setCurrentPage }) => {
    const [patientSearch, setPatientSearch] = useState('');

    const unreadMessagesCount = MOCK_DOCTOR_MESSAGES.filter(m => !m.isRead).length;

    const filteredPatients = useMemo(() => 
        MOCK_DOCTOR_PATIENTS.filter(p => 
            p.name.toLowerCase().includes(patientSearch.toLowerCase())
        ), 
    [patientSearch]);

    return (
        <div className="animate-fade-in-up space-y-8 pb-8">
            <div>
                <h1 className="text-5xl font-extrabold text-slate-800 tracking-tight">Welcome back, Dr. Carter!</h1>
                <p className="text-slate-500 mt-2 text-lg font-medium">Here's a look at your daily overview.</p>
            </div>

            {/* Stat Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <StatCard 
                    icon={<CalendarIcon className="w-7 h-7 text-secondary" />}
                    label="Appointments Today"
                    value={MOCK_DOCTOR_APPOINTMENTS.length}
                    color="bg-secondary/10"
                />
                <StatCard 
                    icon={<ChatBubbleIcon className="w-7 h-7 text-primary" />}
                    label="Unread Messages"
                    value={unreadMessagesCount}
                    color="bg-primary/10"
                />
                <StatCard 
                    icon={<UsersIcon className="w-7 h-7 text-green-600" />}
                    label="Total Patients"
                    value={MOCK_DOCTOR_PATIENTS.length}
                    color="bg-green-100"
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Column: Schedule */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-white rounded-[2rem] shadow-soft p-6 border border-white/50">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="font-bold text-slate-800 text-xl">Today's Schedule</h3>
                            <button onClick={() => setCurrentPage('Appointments')} className="text-secondary font-bold text-sm hover:underline">View All</button>
                        </div>
                        <div className="space-y-3">
                            {MOCK_DOCTOR_APPOINTMENTS.map(appt => (
                                <AppointmentItem key={appt.id} appointment={appt} onPatientClick={() => setCurrentPage('Records')} />
                            ))}
                        </div>
                    </div>
                </div>

                {/* Right Column: Messages & Patients */}
                <div className="lg:col-span-1 space-y-6">
                    {/* Recent Messages */}
                    <div className="bg-white rounded-[2rem] shadow-soft p-6 border border-white/50">
                         <div className="flex justify-between items-center mb-4">
                            <h3 className="font-bold text-slate-800 text-xl">Recent Messages</h3>
                            <button onClick={() => setCurrentPage('DoctorConnect')} className="text-primary font-bold text-sm hover:underline">View All</button>
                        </div>
                        <div className="space-y-2">
                            {MOCK_DOCTOR_MESSAGES.map(msg => (
                                <MessageItem key={msg.id} message={msg} onMessageClick={() => setCurrentPage('DoctorConnect')} />
                            ))}
                        </div>
                    </div>

                    {/* Patients Quick List */}
                    <div className="bg-white rounded-[2rem] shadow-soft p-6 border border-white/50 flex flex-col h-[24rem]">
                        <h3 className="font-bold text-slate-800 text-xl mb-4">Your Patients</h3>
                        <div className="relative mb-4">
                             <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <SearchIcon className="w-5 h-5 text-slate-400" />
                            </div>
                            <input
                                type="text"
                                placeholder="Search patients..."
                                value={patientSearch}
                                onChange={(e) => setPatientSearch(e.target.value)}
                                className="w-full pl-10 pr-4 py-2 bg-slate-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-secondary/20 focus:bg-white transition-all"
                            />
                        </div>
                        <div className="flex-1 overflow-y-auto -mx-2 px-2 custom-scrollbar">
                             {filteredPatients.length > 0 ? (
                                <div className="space-y-1">
                                    {filteredPatients.map(patient => (
                                        <PatientItem key={patient.id} patient={patient} onPatientClick={() => setCurrentPage('Records')} />
                                    ))}
                                </div>
                             ) : (
                                 <p className="text-center text-slate-400 text-sm mt-8">No patients found.</p>
                             )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DoctorDashboardPage;
