
import React, { useState } from 'react';
import Modal from './Modal';
import TimePicker from './TimePicker';

interface CreateEventModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddEvent: (event: { title: string; date: string; time: string; description: string; }) => void;
}

const CreateEventModal: React.FC<CreateEventModalProps> = ({ isOpen, onClose, onAddEvent }) => {
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('12:00 PM');
  const [description, setDescription] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !date || !time) return;
    onAddEvent({ title, date, time, description });
    // Reset form
    setTitle('');
    setDate('');
    setTime('12:00 PM');
    setDescription('');
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Create New Community Event">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="title" className="block text-sm font-medium text-slate-700">Event Title</label>
          <input type="text" id="title" value={title} onChange={(e) => setTitle(e.target.value)} required className="mt-1 w-full px-3 py-2 border border-slate-300 rounded-md" />
        </div>
        <div className="flex space-x-4">
            <div className="flex-1">
              <label htmlFor="date" className="block text-sm font-medium text-slate-700">Date</label>
              <input type="date" id="date" value={date} onChange={(e) => setDate(e.target.value)} required className="mt-1 w-full px-3 py-2 border border-slate-300 rounded-md" />
            </div>
            <div className="flex-1">
                <label className="block text-sm font-medium text-slate-700">Time</label>
                <TimePicker value={time} onChange={setTime} />
            </div>
        </div>
         <div>
          <label htmlFor="description" className="block text-sm font-medium text-slate-700">Description</label>
          <textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} rows={3} className="mt-1 w-full px-3 py-2 border border-slate-300 rounded-md" />
        </div>
        <div className="flex justify-end pt-4">
          <button type="button" onClick={onClose} className="px-4 py-2 bg-slate-200 text-slate-800 rounded-lg mr-2 hover:bg-slate-300">Cancel</button>
          <button type="submit" className="px-4 py-2 bg-primary text-white rounded-lg font-semibold hover:bg-primary-dark">Add Event</button>
        </div>
      </form>
    </Modal>
  );
};

export default CreateEventModal;
