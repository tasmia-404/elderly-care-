import React, { useState } from 'react';
import { UserData } from '../types';

interface DoctorRegisterPageProps {
  onRegister: (userData: UserData) => void;
  onGoToLogin: () => void;
}

const specializations = [
    "General Practice", "Cardiology", "Dermatology", "Orthopedics", 
    "Neurology", "Pediatrics", "Oncology", "Psychiatry"
];

const DoctorRegisterPage: React.FC<DoctorRegisterPageProps> = ({ onRegister, onGoToLogin }) => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [specialization, setSpecialization] = useState('General Practice');
    const [password, setPassword] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!name || !email || !password || !specialization) {
            alert('Please fill out all fields.');
            return;
        }
        const doctorData: UserData = { 
            patientName: name, // Reusing patientName field for doctor's name
            email, 
            phone, 
            specialization,
            guardianName: '', // Not applicable
            guardianPhone: '', // Not applicable
        };
        onRegister(doctorData);
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-slate-100 py-12">
            <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-lg shadow-md animate-fade-in-up">
                <div className="text-center">
                    <h1 className="text-3xl font-bold text-secondary">Doctor Registration</h1>
                    <p className="text-slate-500">Create your professional provider account.</p>
                </div>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label htmlFor="name" className="block text-sm font-medium text-slate-700">Full Name</label>
                        <input type="text" id="name" value={name} onChange={(e) => setName(e.target.value)} required className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-secondary focus:border-secondary" />
                    </div>
                     <div className="flex gap-4">
                        <div className="flex-1">
                            <label htmlFor="email" className="block text-sm font-medium text-slate-700">Email Address</label>
                            <input type="email" id="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-secondary focus:border-secondary" />
                        </div>
                         <div className="flex-1">
                            <label htmlFor="phone" className="block text-sm font-medium text-slate-700">Phone Number</label>
                            <input type="tel" id="phone" value={phone} onChange={(e) => setPhone(e.target.value)} required className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-secondary focus:border-secondary" />
                        </div>
                    </div>
                    <div>
                        <label htmlFor="specialization" className="block text-sm font-medium text-slate-700">Specialization</label>
                        <select 
                            id="specialization" 
                            value={specialization} 
                            onChange={(e) => setSpecialization(e.target.value)} 
                            required 
                            className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-secondary focus:border-secondary bg-white"
                        >
                            {specializations.map(spec => <option key={spec} value={spec}>{spec}</option>)}
                        </select>
                    </div>
                     <div>
                        <label htmlFor="password" className="block text-sm font-medium text-slate-700">Password</label>
                        <input type="password" id="password" value={password} onChange={(e) => setPassword(e.target.value)} required className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-secondary focus:border-secondary" />
                    </div>
                    <button type="submit" className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-secondary hover:bg-sky-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-secondary">
                        Create Account
                    </button>
                </form>
                <p className="text-center text-sm text-slate-500">
                    Already have an account?{' '}
                    <button onClick={onGoToLogin} className="font-semibold text-secondary hover:underline focus:outline-none">
                        Sign In
                    </button>
                </p>
            </div>
        </div>
    );
};

export default DoctorRegisterPage;