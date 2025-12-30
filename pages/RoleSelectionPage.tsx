import React from 'react';
import { UserIcon, HeartIcon, MedicalBagIcon } from '../components/icons/Icons';

interface RoleSelectionPageProps {
  onSelectRole: (role: 'patient' | 'doctor') => void;
}

const RoleSelectionCard: React.FC<{
  icon: React.ReactNode;
  title: string;
  description: string;
  onClick: () => void;
}> = ({ icon, title, description, onClick }) => {
  return (
    <div
      onClick={onClick}
      className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-lg p-6 md:p-8 w-full max-w-sm md:w-[350px] text-center flex flex-col items-center cursor-pointer hover:shadow-2xl hover:-translate-y-1 transition-all duration-300"
    >
      <div className="bg-primary/10 rounded-full w-24 h-24 flex items-center justify-center mb-6">
         {icon}
      </div>
      <h3 className="text-2xl font-bold text-slate-800">{title}</h3>
      <p className="text-slate-600 mt-2 text-base">{description}</p>
    </div>
  );
};


const RoleSelectionPage: React.FC<RoleSelectionPageProps> = ({ onSelectRole }) => {
  return (
    <div 
        className="flex flex-col items-center justify-center h-screen w-screen bg-cover bg-center font-sans"
        style={{backgroundImage: "url('https://images.unsplash.com/photo-1576091160550-2173dba999ef?q=80&w=2070&auto=format&fit=crop')"}}
    >
        <div className="absolute inset-0 bg-slate-800/50"></div>
        <main className="relative z-10 flex flex-col items-center justify-center text-white text-center p-4 h-full animate-fade-in-up w-full">
            
            <header className="flex-shrink-0" style={{ animationDelay: '0.1s' }}>
                <div className="flex items-center justify-center gap-3">
                    <HeartIcon className="w-10 h-10 text-primary-light" />
                    <h1 className="text-5xl font-extrabold tracking-tight">ElderlyEase</h1>
                </div>
                <p className="mt-3 text-xl text-slate-200">Your trusted partner in senior healthcare.</p>
            </header>

            <section className="flex-grow flex flex-col items-center justify-center w-full">
                <h2 className="text-3xl font-semibold mb-8" style={{ animationDelay: '0.2s' }}>Who are you?</h2>
                <div className="flex flex-col md:flex-row items-center justify-center gap-8">
                    <div style={{ animationDelay: '0.3s' }} className="animate-fade-in-up">
                        <RoleSelectionCard 
                            icon={<UserIcon className="w-12 h-12 text-primary-dark" />}
                            title="I'm a Patient"
                            description="Access your health records, reminders, and connect with your care team."
                            onClick={() => onSelectRole('patient')}
                        />
                    </div>
                    <div style={{ animationDelay: '0.4s' }} className="animate-fade-in-up">
                        <RoleSelectionCard 
                            icon={<MedicalBagIcon className="w-12 h-12 text-primary-dark" />}
                            title="I'm a Doctor"
                            description="Manage your patients, view appointments, and provide consultations."
                            onClick={() => onSelectRole('doctor')}
                        />
                    </div>
                </div>
            </section>
            
        </main>
    </div>
  );
};

export default RoleSelectionPage;