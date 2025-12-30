import React, { useState, useEffect } from 'react';
import { Page, UserData, Reminder, Appointment } from '../types';
import DashboardCard from '../components/DashboardCard';
import {
  RecordsIcon,
  HeadphonesIcon,
  StethoscopeIcon,
  AiBotIcon,
  AlertTriangleIcon,
  RemindersListIcon,
  BookStackIcon,
  LightbulbIcon,
  UsersIcon,
} from '../components/icons/Icons';
import { MOCK_REMINDERS, MOCK_APPOINTMENTS, MOCK_DOCTORS } from '../constants';

interface DashboardProps {
    setCurrentPage: (page: Page) => void;
    onSos: () => void;
    userData: UserData | null;
}

const getGreeting = (hour: number) => {
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
};

const DashboardPage: React.FC<DashboardProps> = ({ setCurrentPage, onSos, userData }) => {
    const [time, setTime] = useState(new Date());

    useEffect(() => {
        const timerId = setInterval(() => setTime(new Date()), 1000);
        return () => clearInterval(timerId);
    }, []);
    
    const greeting = getGreeting(time.getHours());
    const userName = userData ? userData.patientName.split(' ')[0] : 'there';
    
    // --- Dynamic Data Logic ---
    const now = new Date();
    const currentTimeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;

    const upcomingReminders = MOCK_REMINDERS
        .filter(r => !r.completed)
        .sort((a, b) => a.time.localeCompare(b.time));

    const nextReminder = upcomingReminders.find(r => r.time > currentTimeStr) || upcomingReminders[0];
    const otherRemindersCount = upcomingReminders.length > 0 ? upcomingReminders.length - 1 : 0;
    
    const upcomingAppointments = MOCK_APPOINTMENTS
        .filter(a => a.status === 'upcoming' && new Date(a.date) >= new Date(new Date().setHours(0,0,0,0)))
        .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
        
    const nextAppointment = upcomingAppointments[0];

    const getAppointmentDoctorName = (appointment: Appointment | undefined) => {
        if (!appointment) return 'your doctor';
        const doctor = MOCK_DOCTORS.find(d => d.id === appointment.doctorId);
        return doctor ? doctor.name : 'your doctor';
    }

    const calculateDaysUntil = (dateStr: string) => {
        const appointmentDate = new Date(dateStr);
        const today = new Date();
        today.setHours(0, 0, 0, 0); 
        appointmentDate.setHours(0, 0, 0, 0);
        const diffTime = appointmentDate.getTime() - today.getTime();
        return Math.round(diffTime / (1000 * 60 * 60 * 24));
    };

  return (
    <div className="animate-fade-in-up space-y-10 pb-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
            <p className="text-slate-500 font-medium text-lg mb-1">{greeting},</p>
            <h1 className="text-5xl font-extrabold text-slate-800 tracking-tight leading-tight">{userName}!</h1>
            <p className="text-slate-400 mt-2 text-base font-medium">Here is your daily health summary.</p>
        </div>
        <div className="text-left md:text-right bg-white/60 backdrop-blur-md p-4 rounded-2xl border border-white shadow-sm">
             <p className="text-4xl font-black text-slate-700 tabular-nums tracking-tight">{time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
             <p className="text-sm font-bold text-slate-400 uppercase tracking-wide mt-1">{time.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Emergency SOS */}
        <div 
            onClick={onSos}
            className="lg:col-span-1 lg:row-span-2 bg-gradient-to-br from-rose-500 via-red-500 to-orange-500 rounded-[2rem] shadow-xl shadow-red-500/20 p-8 flex flex-col justify-between text-white hover:shadow-2xl hover:scale-[1.02] transition-all duration-300 cursor-pointer group relative overflow-hidden"
        >
             <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>
            <div className="flex items-start justify-between relative z-10">
                <div>
                    <h3 className="font-black text-3xl tracking-tight">SOS</h3>
                    <p className="text-red-100 font-medium">Emergency</p>
                </div>
                 <div className="w-14 h-14 flex items-center justify-center rounded-2xl bg-white/20 backdrop-blur-sm animate-pulse shadow-inner border border-white/30">
                    <AlertTriangleIcon className="w-8 h-8" />
                </div>
            </div>
            <div className="relative z-10">
                <p className="text-red-50 text-lg font-medium leading-snug mb-6">Tap to immediately notify guardian & services.</p>
                <button className="w-full bg-white text-red-600 font-bold py-4 rounded-xl shadow-lg hover:bg-red-50 transition-colors text-lg flex items-center justify-center gap-2">
                    <AlertTriangleIcon className="w-5 h-5" />
                    Activate Now
                </button>
            </div>
        </div>

        {/* Medication Reminder */}
        <DashboardCard title="Medication" icon={<RemindersListIcon className="w-6 h-6" />} onClick={() => setCurrentPage('Reminders')} className="lg:col-span-2 border-l-8 border-l-primary">
            {nextReminder ? (
                <div className="flex items-center gap-6">
                    <div className="flex-1">
                        <p className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-1">Next Dose</p>
                        <div className="flex items-baseline gap-2">
                             <p className="text-4xl font-black text-primary tracking-tight">{nextReminder.time}</p>
                        </div>
                        <p className="text-slate-700 font-bold text-xl mt-1">{nextReminder.medication || nextReminder.title}</p>
                    </div>
                    {otherRemindersCount > 0 && (
                        <div className="px-4 py-2 bg-slate-50 rounded-xl text-center">
                            <p className="text-2xl font-bold text-slate-700">{otherRemindersCount}</p>
                            <p className="text-xs font-medium text-slate-400">More Today</p>
                        </div>
                    )}
                </div>
            ) : (
                <div className="flex items-center h-full">
                    <p className="text-slate-500 font-medium">All caught up for today!</p>
                </div>
            )}
        </DashboardCard>

        {/* Next Appointment */}
        <DashboardCard title="Next Visit" icon={<StethoscopeIcon className="w-6 h-6" />} onClick={() => setCurrentPage('Connect')} className="lg:col-span-2 border-l-8 border-l-secondary">
            {nextAppointment ? (
                <div className="flex items-center gap-6">
                     <div className="flex-1">
                        <p className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-1">Upcoming</p>
                        <p className="text-4xl font-black text-secondary tracking-tight">
                            {(() => {
                                const days = calculateDaysUntil(nextAppointment.date);
                                if (days === 0) return "Today";
                                if (days === 1) return "Tomorrow";
                                return `In ${days} days`;
                            })()}
                        </p>
                         <p className="text-slate-700 font-bold text-xl mt-1">{getAppointmentDoctorName(nextAppointment)}</p>
                    </div>
                </div>
            ) : (
                <div className="flex items-center h-full">
                    <p className="text-slate-500 font-medium">No upcoming appointments.</p>
                </div>
            )}
        </DashboardCard>

        {/* Hamna Diary */}
        <DashboardCard title="My Diary" icon={<AiBotIcon className="w-7 h-7" />} onClick={() => setCurrentPage('Wellness')} className="lg:col-span-1 bg-gradient-to-br from-indigo-500 to-purple-600 text-white border-none">
             <p className="text-indigo-100 mt-2 font-medium text-lg">Chat with Hamna.</p>
             <div className="mt-4 flex gap-2">
                 <span className="w-2 h-2 bg-white rounded-full opacity-60"></span>
                 <span className="w-2 h-2 bg-white rounded-full opacity-40"></span>
                 <span className="w-2 h-2 bg-white rounded-full opacity-20"></span>
             </div>
        </DashboardCard>
        
        {/* Explore & Learn Card */}
        <div className="lg:col-span-1 bg-white rounded-[2rem] shadow-soft p-6 flex flex-col justify-between border border-white/50">
            <h3 className="font-bold text-slate-800 text-xl mb-4">Explore</h3>
            <div className="space-y-3">
                <div className="p-4 bg-slate-50 rounded-2xl flex items-center cursor-pointer hover:bg-slate-100 transition-all group" onClick={() => setCurrentPage('SymptomChecker')}>
                    <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-accent/10 text-accent mr-4 group-hover:scale-110 transition-transform"><StethoscopeIcon className="w-6 h-6" /></div>
                    <p className="font-bold text-slate-700">Symptom Checker</p>
                </div>
                <div className="p-4 bg-slate-50 rounded-2xl flex items-center cursor-pointer hover:bg-slate-100 transition-all group" onClick={() => setCurrentPage('Education')}>
                    <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-secondary/10 text-secondary mr-4 group-hover:scale-110 transition-transform"><BookStackIcon className="w-6 h-6" /></div>
                    <p className="font-bold text-slate-700">Health Library</p>
                </div>
            </div>
        </div>

        {/* Connect & Access Card */}
        <div className="lg:col-span-1 bg-white rounded-[2rem] shadow-soft p-6 flex flex-col justify-between border border-white/50">
            <h3 className="font-bold text-slate-800 text-xl mb-4">Community</h3>
             <div className="space-y-3">
                <div className="p-4 bg-slate-50 rounded-2xl flex items-center cursor-pointer hover:bg-slate-100 transition-all group" onClick={() => setCurrentPage('Community')}>
                    <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-purple-100 text-purple-600 mr-4 group-hover:scale-110 transition-transform"><HeadphonesIcon className="w-6 h-6" /></div>
                    <p className="font-bold text-slate-700">Music & Chat</p>
                </div>
                <div className="p-4 bg-slate-50 rounded-2xl flex items-center cursor-pointer hover:bg-slate-100 transition-all group" onClick={() => setCurrentPage('Records')}>
                    <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-blue-100 text-blue-600 mr-4 group-hover:scale-110 transition-transform"><RecordsIcon className="w-6 h-6" /></div>
                    <p className="font-bold text-slate-700">Health Records</p>
                </div>
            </div>
        </div>

      </div>
    </div>
  );
};

export default DashboardPage;