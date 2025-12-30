import React, { useState } from 'react';
import Modal from './Modal';
import { MedicalRecord } from '../types';

interface UploadRecordModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddRecord: (record: Omit<MedicalRecord, 'id'>) => void;
}

const UploadRecordModal: React.FC<UploadRecordModalProps> = ({ isOpen, onClose, onAddRecord }) => {
  const [title, setTitle] = useState('');
  const [doctor, setDoctor] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [type, setType] = useState<MedicalRecord['type']>('doctor_note');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileName, setFileName] = useState('');
  const [isUploading, setIsUploading] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setFileName(file.name);
    } else {
      setSelectedFile(null);
      setFileName('');
    }
  };

  const resetState = () => {
    setTitle('');
    setDoctor('');
    setDate(new Date().toISOString().split('T')[0]);
    setType('doctor_note');
    setSelectedFile(null);
    setFileName('');
    setIsUploading(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !doctor || !date || !type || !selectedFile) {
      alert("Please fill all fields and select a file.");
      return;
    }
    
    setIsUploading(true);
    const reader = new FileReader();
    
    reader.onloadend = () => {
      const fileUrl = reader.result as string;
      if (!fileUrl) {
          alert("Could not process the file. Please try again.");
          setIsUploading(false);
          return;
      }
      
      onAddRecord({ title, doctor, date, type, fileUrl, mimeType: selectedFile.type });
      
      resetState();
      onClose();
    };
    
    reader.onerror = () => {
      console.error("Error reading file");
      alert("Could not read the selected file. It may be corrupted or in an unsupported format.");
      setIsUploading(false);
    };
    
    reader.readAsDataURL(selectedFile);
  };

  return (
    <Modal isOpen={isOpen} onClose={() => { resetState(); onClose(); }} title="Upload Medical Record">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="record-title" className="block text-sm font-medium text-slate-700">Record Title</label>
          <input type="text" id="record-title" value={title} onChange={e => setTitle(e.target.value)} required className="mt-1 w-full px-3 py-2 border border-slate-300 rounded-md"/>
        </div>
        <div>
          <label htmlFor="doctor" className="block text-sm font-medium text-slate-700">Doctor's Name</label>
          <input type="text" id="doctor" value={doctor} onChange={e => setDoctor(e.target.value)} required className="mt-1 w-full px-3 py-2 border border-slate-300 rounded-md"/>
        </div>
        <div className="flex space-x-4">
            <div className="flex-1">
                 <label htmlFor="date" className="block text-sm font-medium text-slate-700">Date</label>
                 <input type="date" id="date" value={date} onChange={e => setDate(e.target.value)} required className="mt-1 w-full px-3 py-2 border border-slate-300 rounded-md"/>
            </div>
            <div className="flex-1">
                <label htmlFor="type" className="block text-sm font-medium text-slate-700">Record Type</label>
                <select id="type" value={type} onChange={e => setType(e.target.value as MedicalRecord['type'])} className="mt-1 w-full px-3 py-2 border border-slate-300 rounded-md">
                    <option value="doctor_note">Doctor's Note</option>
                    <option value="lab_report">Lab Report</option>
                    <option value="prescription">Prescription</option>
                </select>
            </div>
        </div>
         <div>
          <label htmlFor="file" className="block text-sm font-medium text-slate-700">Upload File</label>
          <input type="file" id="file" onChange={handleFileChange} required accept="image/*,application/pdf" className="mt-1 w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary/10 file:text-primary hover:file:bg-primary/20"/>
          {fileName && <p className="text-xs text-slate-500 mt-1">Selected: {fileName}</p>}
        </div>
        <div className="flex justify-end pt-4">
            <button type="button" onClick={() => { resetState(); onClose(); }} className="px-4 py-2 bg-slate-200 text-slate-800 rounded-lg mr-2 hover:bg-slate-300">Cancel</button>
            <button type="submit" disabled={isUploading} className="px-4 py-2 bg-primary text-white rounded-lg font-semibold hover:bg-primary-dark disabled:bg-slate-400">
              {isUploading ? 'Processing...' : 'Upload Record'}
            </button>
        </div>
      </form>
    </Modal>
  );
};

export default UploadRecordModal;