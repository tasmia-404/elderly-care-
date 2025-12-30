import React, { useState } from 'react';
import Modal from './Modal';
import TimePicker from './TimePicker';
import { DoctorPatientInfo } from '../types';

interface AddAppointmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddAppointment: (appointment: { patientName: string; time: string; reason: string; patientId: string; }) => void;
  patients: DoctorPatientInfo[];
}

const AddAppointmentModal: React.FC<AddAppointmentModalProps> = ({ isOpen, onClose, onAddAppointment, patients }) => {
  const [patientId, setPatientId] = useState('');
  const [time, setTime] = useState('09:00 AM');
  const [reason, setReason] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientId || !time || !reason) {
      alert("Please fill out all fields.");
      return;
    }
    const selectedPatient = patients.find(p => p.id === patientId);
    if (!selectedPatient) return;
    
    onAddAppointment({
      patientId,
      patientName: selectedPatient.name,
      time,
      reason
    });

    // Reset and close
    setPatientId('');
    setTime('09:00 AM');
    setReason('');
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Add New Appointment">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="patient" className="block text-sm font-medium text-slate-700">Patient</label>
          <select 
            id="patient" 
            value={patientId} 
            onChange={e => setPatientId(e.target.value)} 
            required
            className="mt-1 w-full px-3 py-2 border border-slate-300 rounded-md bg-white"
          >
            <option value="" disabled>Select a patient</option>
            {patients.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </div>
        <div>
            <label className="block text-sm font-medium text-slate-700">Time</label>
            <TimePicker value={time} onChange={setTime} />
        </div>
         <div>
          <label htmlFor="reason" className="block text-sm font-medium text-slate-700">Reason for Visit</label>
          <input 
            type="text" 
            id="reason" 
            value={reason} 
            onChange={(e) => setReason(e.target.value)} 
            required 
            placeholder="e.g., Annual Check-up"
            className="mt-1 w-full px-3 py-2 border border-slate-300 rounded-md" 
           />
        </div>
        <div className="flex justify-end pt-4 space-x-2">
            <button type="button" onClick={onClose} className="px-4 py-2 bg-slate-200 text-slate-800 rounded-lg hover:bg-slate-300">Cancel</button>
            <button type="submit" className="px-4 py-2 bg-secondary text-white rounded-lg font-semibold hover:bg-sky-600">Schedule</button>
        </div>
      </form>
    </Modal>
  );
};

export default AddAppointmentModal;