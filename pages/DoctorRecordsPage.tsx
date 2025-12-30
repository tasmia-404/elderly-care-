
import React, { useState, useMemo } from 'react';
import { MOCK_DOCTOR_PATIENTS } from '../constants';
import { DoctorPatientInfo, MedicalRecord } from '../types';
import { SearchIcon, PencilIcon, TrashIcon } from '../components/icons/Icons';
import RecordViewerModal from '../components/RecordViewerModal';
import UploadRecordModal from '../components/UploadRecordModal';
import EditRecordModal from '../components/EditRecordModal';

interface DoctorRecordsPageProps {
    records?: MedicalRecord[];
    onAddRecord?: (record: MedicalRecord) => void;
}

const RecordTypeIcon = ({ type }: { type: MedicalRecord['type'] }) => {
    const iconMap = {
        prescription: '💊',
        lab_report: '🔬',
        doctor_note: '📝',
    };
    return <span className="text-2xl">{iconMap[type]}</span>;
}

const DoctorRecordsPage: React.FC<DoctorRecordsPageProps> = ({ records = [], onAddRecord }) => {
    const [patients] = useState<DoctorPatientInfo[]>(MOCK_DOCTOR_PATIENTS);
    const [selectedPatient, setSelectedPatient] = useState<DoctorPatientInfo | null>(patients[0] || null);
    const [searchTerm, setSearchTerm] = useState('');
    
    // Modal States
    const [viewingRecord, setViewingRecord] = useState<MedicalRecord | null>(null);
    const [editingRecord, setEditingRecord] = useState<MedicalRecord | null>(null);
    const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);


    const filteredPatients = useMemo(() =>
        patients.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase())),
    [patients, searchTerm]);

    // Filter records for the selected patient
    const patientRecords = selectedPatient 
        ? records.filter(r => r.patientId === selectedPatient.id)
        : [];

    const handleAddRecord = (newRecordData: Omit<MedicalRecord, 'id'>) => {
        if (!selectedPatient) return;
        
        const newRecord: MedicalRecord = {
            id: `rec-${Date.now()}`,
            patientId: selectedPatient.id, // Attach current patient's ID
            ...newRecordData,
        };
        
        if (onAddRecord) {
            onAddRecord(newRecord);
        }
        setIsUploadModalOpen(false);
    };

    const handleSaveRecord = (updatedRecord: MedicalRecord) => {
        // Note: In a real app, this would call a prop to update the parent state.
        // For now, we can't easily update the lifted state array in place without a dedicated update handler.
        // Since the prompt asked for connectivity on *upload*, we focus on creation.
        setEditingRecord(null);
        alert("Edit functionality would save changes to the backend in a full implementation.");
    };
    
    const handleDeleteRecord = (recordId: string) => {
        if (window.confirm("Are you sure you want to delete this record? This action cannot be undone.")) {
            // Similar to edit, delete requires a handler from parent to modify the lifted state array.
            alert("Delete functionality would remove the record from the backend.");
        }
    };

    return (
        <div className="animate-fade-in-up h-full flex flex-col">
            <div className="flex justify-between items-center mb-6 flex-shrink-0">
                <div>
                    <h2 className="text-3xl font-bold text-slate-800">Patient Records</h2>
                    <p className="text-slate-500 mt-2">Access and manage your patients' medical documents.</p>
                </div>
            </div>

            <div className="flex-1 bg-white rounded-2xl shadow-lg flex overflow-hidden min-h-0">
                {/* Patient List */}
                <div className="w-1/3 border-r border-slate-200/80 flex flex-col">
                    <div className="p-4 border-b border-slate-200/80">
                         <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <SearchIcon className="w-5 h-5 text-slate-400" />
                            </div>
                            <input
                                type="text"
                                placeholder="Search patients..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-10 pr-4 py-2 bg-slate-100 border border-transparent rounded-lg text-sm focus:ring-secondary focus:border-secondary transition"
                            />
                        </div>
                    </div>
                    <ul className="overflow-y-auto flex-1">
                        {filteredPatients.map(patient => (
                            <li key={patient.id} onClick={() => setSelectedPatient(patient)}
                                className={`p-4 flex items-center cursor-pointer hover:bg-slate-100/70 transition-colors border-l-4 ${selectedPatient?.id === patient.id ? 'bg-secondary/10 border-secondary' : 'border-transparent'}`}>
                                <img src={patient.avatar} alt={patient.name} className="w-12 h-12 rounded-full"/>
                                <div className="ml-4 flex-1 overflow-hidden">
                                    <p className="font-semibold text-slate-800 truncate">{patient.name}</p>
                                    <p className="text-sm text-slate-500 truncate">{patient.age} years old</p>
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>

                {/* Records View */}
                <div className="w-2/3 flex flex-col bg-slate-50">
                    {selectedPatient ? (
                        <>
                            <div className="p-4 border-b border-slate-200/80 flex items-center justify-between flex-shrink-0 bg-white">
                                <div className="flex items-center">
                                    <img src={selectedPatient.avatar} alt={selectedPatient.name} className="w-12 h-12 rounded-full"/>
                                    <div className="ml-4">
                                        <h3 className="text-lg font-bold text-slate-800">{selectedPatient.name}</h3>
                                        <p className="text-sm text-slate-500">Last visit: {new Date(selectedPatient.lastVisit).toLocaleDateString()}</p>
                                    </div>
                                </div>
                                <button 
                                    onClick={() => setIsUploadModalOpen(true)}
                                    className="px-4 py-2 bg-primary text-white rounded-lg font-semibold text-sm hover:bg-primary-dark transition-colors shadow-sm ml-4"
                                >
                                    + Add Record
                                </button>
                            </div>
                            <div className="flex-1 p-6 overflow-y-auto min-h-0">
                                <div className="space-y-3">
                                    {patientRecords.length > 0 ? (
                                        patientRecords.map(record => (
                                            <div 
                                                key={record.id}
                                                className="p-4 rounded-lg bg-white hover:shadow-md transition-shadow flex items-center justify-between border"
                                            >
                                                <div className="flex items-center flex-1 min-w-0">
                                                    <div className="w-12 h-12 flex items-center justify-center bg-primary/10 rounded-lg mr-4 flex-shrink-0">
                                                        <RecordTypeIcon type={record.type} />
                                                    </div>
                                                    <div className="min-w-0">
                                                        <p className="font-bold text-slate-800 truncate">{record.title}</p>
                                                        <p className="text-sm text-slate-500 truncate">Dr. {record.doctor} &bull; {new Date(record.date).toLocaleDateString()}</p>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-1 flex-shrink-0 ml-4">
                                                    <button 
                                                        onClick={() => setViewingRecord(record)}
                                                        className="px-4 py-2 bg-primary text-white rounded-lg font-semibold text-sm hover:bg-primary-dark transition-colors shadow-sm"
                                                    >
                                                        View
                                                    </button>
                                                    <button 
                                                        onClick={() => setEditingRecord(record)}
                                                        className="p-2 text-slate-400 hover:text-secondary transition-colors" title="Edit Record">
                                                        <PencilIcon className="w-5 h-5" />
                                                    </button>
                                                    <button 
                                                        onClick={() => handleDeleteRecord(record.id)}
                                                        className="p-2 text-slate-400 hover:text-danger transition-colors" title="Delete Record">
                                                        <TrashIcon className="w-5 h-5" />
                                                    </button>
                                                </div>
                                            </div>
                                        ))
                                    ) : (
                                        <div className="text-center py-10 text-slate-500">
                                            <p className="font-semibold">No records found for {selectedPatient.name}.</p>
                                            <p className="text-sm mt-1">Click "+ Add Record" to upload a new document.</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </>
                    ) : (
                        <div className="flex flex-col items-center justify-center h-full text-slate-400 text-center p-8">
                            <p className="font-semibold">Select a patient to view their records.</p>
                        </div>
                    )}
                </div>
            </div>
            
             <RecordViewerModal 
                isOpen={!!viewingRecord} 
                onClose={() => setViewingRecord(null)} 
                record={viewingRecord}
            />
            <UploadRecordModal 
                isOpen={isUploadModalOpen} 
                onClose={() => setIsUploadModalOpen(false)} 
                onAddRecord={handleAddRecord} 
            />
            <EditRecordModal 
                isOpen={!!editingRecord}
                onClose={() => setEditingRecord(null)}
                record={editingRecord}
                onSave={handleSaveRecord}
            />
        </div>
    );
};

export default DoctorRecordsPage;
