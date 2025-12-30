import React, { useState, useEffect } from 'react';
import Modal from './Modal';
import { MedicalRecord } from '../types';

interface EditRecordModalProps {
  isOpen: boolean;
  onClose: () => void;
  record: MedicalRecord | null;
  onSave: (updatedRecord: MedicalRecord) => void;
}

const EditRecordModal: React.FC<EditRecordModalProps> = ({ isOpen, onClose, record, onSave }) => {
  const [title, setTitle] = useState('');
  const [doctor, setDoctor] = useState('');
  const [date, setDate] = useState('');
  const [type, setType] = useState<MedicalRecord['type']>('doctor_note');

  useEffect(() => {
    if (record) {
      setTitle(record.title);
      setDoctor(record.doctor);
      setDate(record.date);
      setType(record.type);
    }
  }, [record]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!record || !title || !doctor || !date || !type) {
      alert("Please fill all fields.");
      return;
    }
    onSave({
      ...record,
      title,
      doctor,
      date,
      type,
    });
  };

  if (!isOpen || !record) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Edit Medical Record">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="edit-record-title" className="block text-sm font-medium text-slate-700">Record Title</label>
          <input type="text" id="edit-record-title" value={title} onChange={e => setTitle(e.target.value)} required className="mt-1 w-full px-3 py-2 border border-slate-300 rounded-md"/>
        </div>
        <div>
          <label htmlFor="edit-doctor" className="block text-sm font-medium text-slate-700">Doctor's Name</label>
          <input type="text" id="edit-doctor" value={doctor} onChange={e => setDoctor(e.target.value)} required className="mt-1 w-full px-3 py-2 border border-slate-300 rounded-md"/>
        </div>
        <div className="flex space-x-4">
            <div className="flex-1">
                 <label htmlFor="edit-date" className="block text-sm font-medium text-slate-700">Date</label>
                 <input type="date" id="edit-date" value={date} onChange={e => setDate(e.target.value)} required className="mt-1 w-full px-3 py-2 border border-slate-300 rounded-md"/>
            </div>
            <div className="flex-1">
                <label htmlFor="edit-type" className="block text-sm font-medium text-slate-700">Record Type</label>
                <select id="edit-type" value={type} onChange={e => setType(e.target.value as MedicalRecord['type'])} className="mt-1 w-full px-3 py-2 border border-slate-300 rounded-md">
                    <option value="doctor_note">Doctor's Note</option>
                    <option value="lab_report">Lab Report</option>
                    <option value="prescription">Prescription</option>
                </select>
            </div>
        </div>
        <p className="text-xs text-slate-500">Note: Editing the file content is not supported. You can only update the record's details.</p>
        <div className="flex justify-end pt-4">
            <button type="button" onClick={onClose} className="px-4 py-2 bg-slate-200 text-slate-800 rounded-lg mr-2 hover:bg-slate-300">Cancel</button>
            <button type="submit" className="px-4 py-2 bg-primary text-white rounded-lg font-semibold hover:bg-primary-dark">Save Changes</button>
        </div>
      </form>
    </Modal>
  );
};

export default EditRecordModal;