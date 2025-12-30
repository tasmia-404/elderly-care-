import React, { useState } from 'react';

interface DoctorLoginPageProps {
  onLogin: () => void;
  onGoToRegister: () => void;
}

const DoctorLoginPage: React.FC<DoctorLoginPageProps> = ({ onLogin, onGoToRegister }) => {
  const [email, setEmail] = useState('dr.carter@email.com');
  const [password, setPassword] = useState('password123');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // In a real app, you would validate credentials here
    onLogin();
  };

  return (
    <div className="flex items-center justify-center h-screen bg-slate-100">
      <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-lg shadow-md">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-secondary">Doctor Portal</h1>
          <p className="text-slate-500">Sign in to your provider account.</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-slate-700">
              Email Address
            </label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm placeholder-slate-400 focus:outline-none focus:ring-secondary focus:border-secondary"
              placeholder="doctor@example.com"
            />
          </div>
          <div>
            <label htmlFor="password"className="block text-sm font-medium text-slate-700">
              Password
            </label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm placeholder-slate-400 focus:outline-none focus:ring-secondary focus:border-secondary"
              placeholder="••••••••"
            />
          </div>
          <button
            type="submit"
            className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-secondary hover:bg-sky-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-secondary"
          >
            Sign In
          </button>
        </form>
         <p className="text-center text-sm text-slate-500">
            Don't have an account?{' '}
            <button onClick={onGoToRegister} className="font-semibold text-secondary hover:underline focus:outline-none">
                Create an account
            </button>
        </p>
      </div>
    </div>
  );
};

export default DoctorLoginPage;