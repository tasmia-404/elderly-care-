import React, { useState } from 'react';
import Modal from './Modal';
import TimePicker from './TimePicker';

interface ScheduleAppointmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  doctorName: string;
  onBook: (details: { date: string, time: string }) => void;
}

const availableTimeSlots = [ "09:00 AM", "10:00 AM", "11:00 AM", "02:00 PM", "03:00 PM", "04:00 PM" ];

const ScheduleAppointmentModal: React.FC<ScheduleAppointmentModalProps> = ({ isOpen, onClose, doctorName, onBook }) => {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedTime, setSelectedTime] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (!selectedDate || !selectedTime) {
          alert('Please select a date and time.');
          return;
      }
      onBook({ date: selectedDate, time: selectedTime });
      setSelectedTime(''); // Reset for next booking
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Book with ${doctorName}`}>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
            <label htmlFor="date" className="block text-sm font-medium text-slate-700">Select a Date</label>
            <input 
                type="date" 
                id="date" 
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                min={new Date().toISOString().split('T')[0]} // Can't book in the past
                className="mt-1 w-full px-3 py-2 border border-slate-300 rounded-md" 
            />
        </div>
        <div>
            <label className="block text-sm font-medium text-slate-700">Select a Time</label>
            <div className="mt-2 grid grid-cols-3 gap-2">
                {availableTimeSlots.map(time => (
                    <button
                        type="button"
                        key={time}
                        onClick={() => setSelectedTime(time)}
                        className={`p-2 rounded-md text-center font-semibold text-sm transition-colors ${
                            selectedTime === time ? 'bg-primary text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                        }`}
                    >
                        {time}
                    </button>
                ))}
            </div>
        </div>
        <div className="flex justify-end pt-4 space-x-2">
            <button type="button" onClick={onClose} className="px-4 py-2 bg-slate-200 text-slate-800 rounded-lg hover:bg-slate-300">Cancel</button>
            <button type="submit" disabled={!selectedTime} className="px-4 py-2 bg-primary text-white rounded-lg font-semibold hover:bg-primary-dark disabled:bg-slate-400">Confirm Appointment</button>
        </div>
      </form>
    </Modal>
  );
};

export default ScheduleAppointmentModal;