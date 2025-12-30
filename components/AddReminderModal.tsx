
import React, { useState } from 'react';
import Modal from './Modal';
import { Reminder } from '../types';
import TimePicker from './TimePicker';

interface AddReminderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddReminder: (reminder: Omit<Reminder, 'id' | 'completed'>) => void;
}

const AddReminderModal: React.FC<AddReminderModalProps> = ({ isOpen, onClose, onAddReminder }) => {
  const [title, setTitle] = useState('');
  const [medication, setMedication] = useState('');
  const [time, setTime] = useState('08:00 AM');
  const [isUrgent, setIsUrgent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !time) return;

    onAddReminder({
      title,
      time,
      medication: medication.trim() || undefined,
      isUrgent,
    });
    // Reset form and close modal
    setTitle('');
    setMedication('');
    setTime('08:00 AM');
    setIsUrgent(false);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Add New Reminder">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="title" className="block text-sm font-medium text-slate-700">Reminder Title</label>
          <input
            type="text"
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            className="mt-1 w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:ring-primary focus:border-primary"
            placeholder="e.g., Morning Pills"
          />
        </div>
        <div>
          <label htmlFor="medication" className="block text-sm font-medium text-slate-700">Medication Name (Optional)</label>
          <input
            type="text"
            id="medication"
            value={medication}
            onChange={(e) => setMedication(e.target.value)}
            className="mt-1 w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:ring-primary focus:border-primary"
            placeholder="e.g., Metformin"
          />
        </div>
        <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Time</label>
            <TimePicker value={time} onChange={setTime} />
        </div>
         <div className="flex items-center">
            <input
                id="isUrgent"
                type="checkbox"
                checked={isUrgent}
                onChange={(e) => setIsUrgent(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-danger focus:ring-danger"
            />
            <label htmlFor="isUrgent" className="ml-2 block text-sm font-medium text-slate-700">
                Mark as urgent
            </label>
        </div>
        <div className="flex justify-end pt-4 space-x-2">
            <button type="button" onClick={onClose} className="px-4 py-2 bg-slate-200 text-slate-800 rounded-lg hover:bg-slate-300 transition-colors">Cancel</button>
            <button type="submit" className="px-4 py-2 bg-primary text-white rounded-lg font-semibold hover:bg-primary-dark transition-colors">Add Reminder</button>
        </div>
      </form>
    </Modal>
  );
};

export default AddReminderModal;