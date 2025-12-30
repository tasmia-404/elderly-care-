import React, { useState, useEffect } from 'react';
import Modal from './Modal';
import { UserData } from '../types';

interface EditProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  userData: UserData;
  onSave: (updatedData: UserData) => void;
}

const EditProfileModal: React.FC<EditProfileModalProps> = ({ isOpen, onClose, userData, onSave }) => {
  const [patientName, setPatientName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [age, setAge] = useState<number | undefined>(undefined);
  const [guardianName, setGuardianName] = useState('');
  const [guardianPhone, setGuardianPhone] = useState('');

  // When the modal opens or the user data prop changes,
  // populate the form with the latest data.
  useEffect(() => {
    if (userData && isOpen) {
      setPatientName(userData.patientName);
      setEmail(userData.email);
      setPhone(userData.phone);
      setAge(userData.age);
      setGuardianName(userData.guardianName);
      setGuardianPhone(userData.guardianPhone);
    }
  }, [userData, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientName || !email || !guardianPhone) {
      alert('Please fill out all required fields.');
      return;
    }
    const updatedData: UserData = {
      patientName,
      email,
      phone,
      age,
      guardianName,
      guardianPhone,
    };
    onSave(updatedData);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Edit Your Profile">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
            <label htmlFor="patientName" className="block text-sm font-medium text-slate-700">Full Name</label>
            <input type="text" id="patientName" value={patientName} onChange={(e) => setPatientName(e.target.value)} required className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary" />
        </div>
        <div className="flex gap-4">
            <div className="flex-1">
                <label htmlFor="email" className="block text-sm font-medium text-slate-700">Email Address</label>
                <input type="email" id="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary" />
            </div>
             <div className="w-1/3">
                <label htmlFor="age" className="block text-sm font-medium text-slate-700">Age</label>
                <input type="number" id="age" value={age || ''} onChange={(e) => setAge(e.target.value ? parseInt(e.target.value, 10) : undefined)} className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary" />
            </div>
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

        <div className="flex justify-end pt-4 space-x-2">
            <button type="button" onClick={onClose} className="px-4 py-2 bg-slate-200 text-slate-800 rounded-lg hover:bg-slate-300">Cancel</button>
            <button type="submit" className="px-4 py-2 bg-primary text-white rounded-lg font-semibold hover:bg-primary-dark">Save Changes</button>
        </div>
      </form>
    </Modal>
  );
};

export default EditProfileModal;