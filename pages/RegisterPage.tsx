import React, { useState } from 'react';
import { UserData } from '../types';

interface RegisterPageProps {
  onRegister: (userData: Omit<UserData, 'age'>) => void;
  onGoToLogin: () => void;
}

const RegisterPage: React.FC<RegisterPageProps> = ({ onRegister, onGoToLogin }) => {
    const [patientName, setPatientName] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [guardianName, setGuardianName] = useState('');
    const [guardianPhone, setGuardianPhone] = useState('');
    const [password, setPassword] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!patientName || !email || !guardianPhone || !password) {
            alert('Please fill out all required fields.');
            return;
        }
        const userData: Omit<UserData, 'age'> = { patientName, email, phone, guardianName, guardianPhone };
        onRegister(userData);
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-slate-100 py-12">
            <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-lg shadow-md animate-fade-in-up">
                <div className="text-center">
                    <h1 className="text-3xl font-bold text-primary">Create Your Account</h1>
                    <p className="text-slate-500">Join the ElderlyEase community to stay safe and connected.</p>
                </div>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label htmlFor="patientName" className="block text-sm font-medium text-slate-700">Full Name</label>
                        <input type="text" id="patientName" value={patientName} onChange={(e) => setPatientName(e.target.value)} required className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary" />
                    </div>
                    <div>
                        <label htmlFor="email" className="block text-sm font-medium text-slate-700">Email Address</label>
                        <input type="email" id="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary" />
                    </div>
                     <div>
                        <label htmlFor="phone" className="block text-sm font-medium text-slate-700">Phone Number (Optional)</label>
                        <input type="tel" id="phone" value={phone} onChange={(e) => setPhone(e.target.value)} className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary" />
                    </div>
                    <div className="border-t border-slate-200 my-4 pt-4">
                         <h3 className="text-center text-lg font-semibold text-slate-600">Guardian's Details</h3>
                    </div>
                    <div>
                        <label htmlFor="guardianName" className="block text-sm font-medium text-slate-700">Guardian's Full Name (Optional)</label>
                        <input type="text" id="guardianName" value={guardianName} onChange={(e) => setGuardianName(e.target.value)} className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary" />
                    </div>
                     <div>
                        <label htmlFor="guardianPhone" className="block text-sm font-medium text-slate-700">Guardian's Phone Number (for SOS)</label>
                        <input type="tel" id="guardianPhone" value={guardianPhone} onChange={(e) => setGuardianPhone(e.target.value)} required placeholder="e.g., 14155552671" className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary" />
                    </div>
                     <div>
                        <label htmlFor="password" className="block text-sm font-medium text-slate-700">Password</label>
                        <input type="password" id="password" value={password} onChange={(e) => setPassword(e.target.value)} required className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary" />
                    </div>
                    <button type="submit" className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary">
                        Next: Select Age
                    </button>
                </form>
                <p className="text-center text-sm text-slate-500">
                    Already have an account?{' '}
                    <button onClick={onGoToLogin} className="font-semibold text-primary hover:underline focus:outline-none">
                        Sign In
                    </button>
                </p>
            </div>
        </div>
    );
};

export default RegisterPage;