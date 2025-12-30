import React, { useState, useEffect } from 'react';
import Modal from './Modal';
import { UserData } from '../types';

interface EditDoctorProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  userData: UserData;
  onSave: (updatedData: UserData) => void;
}

const specializations = [
    "General Practice", "Cardiology", "Dermatology", "Orthopedics", 
    "Neurology", "Pediatrics", "Oncology", "Psychiatry"
];

const EditDoctorProfileModal: React.FC<EditDoctorProfileModalProps> = ({ isOpen, onClose, userData, onSave }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [specialization, setSpecialization] = useState('General Practice');

  useEffect(() => {
    if (userData && isOpen) {
      setName(userData.patientName);
      setEmail(userData.email);
      setPhone(userData.phone);
      setSpecialization(userData.specialization || 'General Practice');
    }
  }, [userData, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !specialization) {
      alert('Please fill out all required fields.');
      return;
    }
    const updatedData: UserData = {
      ...userData,
      patientName: name,
      email,
      phone,
      specialization,
    };
    onSave(updatedData);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Edit Your Profile">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
            <label htmlFor="name" className="block text-sm font-medium text-slate-700">Full Name</label>
            <input type="text" id="name" value={name} onChange={(e) => setName(e.target.value)} required className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-secondary focus:border-secondary" />
        </div>
        <div>
            <label htmlFor="email" className="block text-sm font-medium text-slate-700">Email Address</label>
            <input type="email" id="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-secondary focus:border-secondary" />
        </div>
        <div>
            <label htmlFor="phone" className="block text-sm font-medium text-slate-700">Phone Number</label>
            <input type="tel" id="phone" value={phone} onChange={(e) => setPhone(e.target.value)} className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-secondary focus:border-secondary" />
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

        <div className="flex justify-end pt-4 space-x-2">
            <button type="button" onClick={onClose} className="px-4 py-2 bg-slate-200 text-slate-800 rounded-lg hover:bg-slate-300">Cancel</button>
            <button type="submit" className="px-4 py-2 bg-secondary text-white rounded-lg font-semibold hover:bg-sky-600">Save Changes</button>
        </div>
      </form>
    </Modal>
  );
};

export default EditDoctorProfileModal;