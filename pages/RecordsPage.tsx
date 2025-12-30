import React, { useState, useEffect } from 'react';
import { MedicalRecord } from '../types';
import UploadRecordModal from '../components/UploadRecordModal';
import RecordViewerModal from '../components/RecordViewerModal';
import { SearchIcon, UploadIcon, CalendarIcon, UserIcon } from '../components/icons/Icons';

interface RecordsPageProps {
    records?: MedicalRecord[];
    onAddRecord?: (record: MedicalRecord) => void;
}

const RecordTypeIcon = ({ type }: { type: MedicalRecord['type'] }) => {
    const iconMap = {
        prescription: { emoji: '💊', color: 'bg-blue-50 text-blue-600 border border-blue-100' },
        lab_report: { emoji: '🔬', color: 'bg-purple-50 text-purple-600 border border-purple-100' },
        doctor_note: { emoji: '📝', color: 'bg-amber-50 text-amber-600 border border-amber-100' },
    };
    const style = iconMap[type];
    return (
        <div className={`w-14 h-14 flex items-center justify-center rounded-2xl text-2xl shadow-sm ${style.color}`}>
            {style.emoji}
        </div>
    );
}

type SortOrder = 'date_desc' | 'date_asc' | 'type_asc' | 'title_asc';
type FilterType = MedicalRecord['type'] | 'all';

const RecordsPage: React.FC<RecordsPageProps> = ({ records = [], onAddRecord }) => {
    const [displayedRecords, setDisplayedRecords] = useState<MedicalRecord[]>([]);
    const [sortOrder, setSortOrder] = useState<SortOrder>('date_desc');
    const [filter, setFilter] = useState<FilterType>('all');
    const [searchQuery, setSearchQuery] = useState('');
    
    const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
    const [selectedRecord, setSelectedRecord] = useState<MedicalRecord | null>(null);

    const myRecords = records.filter(r => r.patientId === 'p1' || !r.patientId);

    useEffect(() => {
        let filteredRecords = myRecords;

        if (filter !== 'all') {
            filteredRecords = filteredRecords.filter(record => record.type === filter);
        }

        if (searchQuery.trim()) {
            const query = searchQuery.toLowerCase();
            filteredRecords = filteredRecords.filter(record => 
                record.title.toLowerCase().includes(query) || 
                record.doctor.toLowerCase().includes(query)
            );
        }

        const sorted = [...filteredRecords].sort((a, b) => {
            switch (sortOrder) {
                case 'date_asc':
                    return new Date(a.date).getTime() - new Date(b.date).getTime();
                case 'type_asc':
                    return a.type.localeCompare(b.type);
                case 'title_asc':
                    return a.title.localeCompare(b.title);
                case 'date_desc':
                default:
                    return new Date(b.date).getTime() - new Date(a.date).getTime();
            }
        });
        setDisplayedRecords(sorted);
    }, [records, sortOrder, filter, searchQuery]);


    const handleAddRecord = (newRecordData: Omit<MedicalRecord, 'id'>) => {
        const newRecord: MedicalRecord = {
            id: `rec${Date.now()}`,
            patientId: 'p1',
            ...newRecordData,
        };
        if (onAddRecord) {
            onAddRecord(newRecord);
        }
        setIsUploadModalOpen(false);
    };
    
    const filterOptions: { label: string; value: FilterType }[] = [
        { label: 'All Files', value: 'all' },
        { label: "Prescriptions", value: 'prescription' },
        { label: "Lab Reports", value: 'lab_report' },
        { label: "Notes", value: 'doctor_note' },
    ];

    return (
        <div className="animate-fade-in-up h-full flex flex-col">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 flex-shrink-0">
                <div>
                    <h2 className="text-4xl font-extrabold text-slate-800 tracking-tight">Medical Records</h2>
                    <p className="text-slate-500 font-medium mt-2">Securely store and access your health history.</p>
                </div>
                <button 
                    onClick={() => setIsUploadModalOpen(true)}
                    className="flex items-center justify-center px-6 py-3 bg-primary text-white rounded-xl font-bold shadow-lg shadow-primary/30 hover:bg-primary-dark hover:-translate-y-1 transition-all"
                >
                    <UploadIcon className="w-5 h-5 mr-2" />
                    Upload Record
                </button>
            </div>
            
            <div className="bg-white rounded-[1.5rem] shadow-sm p-5 mb-6 border border-slate-100">
                <div className="flex flex-col lg:flex-row gap-5 justify-between items-center">
                    
                    <div className="flex items-center p-1.5 bg-slate-100 rounded-2xl overflow-x-auto max-w-full w-full lg:w-auto no-scrollbar">
                        {filterOptions.map(option => (
                            <button
                                key={option.value}
                                onClick={() => setFilter(option.value)}
                                className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all whitespace-nowrap ${
                                    filter === option.value
                                        ? 'bg-white text-slate-800 shadow-md'
                                        : 'text-slate-500 hover:text-slate-700'
                                }`}
                            >
                                {option.label}
                            </button>
                        ))}
                    </div>

                    <div className="flex items-center gap-3 w-full lg:w-auto">
                        <div className="relative flex-1 lg:w-72">
                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                <SearchIcon className="w-5 h-5 text-slate-400" />
                            </div>
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search records..."
                                className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-transparent focus:bg-white rounded-2xl text-sm font-medium focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all outline-none"
                            />
                        </div>
                        
                        <div className="relative">
                            <select
                                value={sortOrder}
                                onChange={(e) => setSortOrder(e.target.value as SortOrder)}
                                className="appearance-none bg-slate-50 border border-transparent focus:bg-white text-slate-700 font-bold text-sm rounded-2xl focus:ring-2 focus:ring-primary/20 focus:border-primary block px-4 py-3 pr-8 cursor-pointer outline-none"
                            >
                                <option value="date_desc">Newest</option>
                                <option value="date_asc">Oldest</option>
                                <option value="title_asc">A-Z</option>
                            </select>
                            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-500">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto -mx-4 px-4 pb-20">
                <div className="space-y-4">
                    {displayedRecords.length > 0 ? (
                        displayedRecords.map(record => (
                            <div 
                                key={record.id}
                                onClick={() => setSelectedRecord(record)}
                                className="group bg-white p-5 rounded-3xl shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer flex items-center gap-5 border border-white/50"
                            >
                                <RecordTypeIcon type={record.type} />
                                
                                <div className="flex-1 min-w-0 grid grid-cols-1 md:grid-cols-3 gap-2 md:gap-4 items-center">
                                    <div className="md:col-span-1">
                                        <h3 className="font-bold text-slate-800 truncate text-lg group-hover:text-primary transition-colors tracking-tight">{record.title}</h3>
                                        <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold mt-1">{record.type.replace('_', ' ')}</p>
                                    </div>
                                    
                                    <div className="flex items-center text-slate-500 text-sm font-medium bg-slate-50 w-fit px-3 py-1 rounded-lg">
                                        <UserIcon className="w-4 h-4 mr-2 text-slate-400" />
                                        <span className="truncate">Dr. {record.doctor}</span>
                                    </div>
                                    
                                    <div className="flex items-center text-slate-500 text-sm font-medium">
                                        <CalendarIcon className="w-4 h-4 mr-2 text-slate-400" />
                                        <span>{new Date(record.date).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}</span>
                                    </div>
                                </div>

                                <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 group-hover:bg-primary group-hover:text-white transition-colors">
                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="flex flex-col items-center justify-center py-20 text-center">
                            <div className="w-24 h-24 bg-slate-100 rounded-full flex items-center justify-center mb-4">
                                <SearchIcon className="w-10 h-10 text-slate-300" />
                            </div>
                            <h3 className="text-xl font-bold text-slate-700">No records found</h3>
                            <p className="text-slate-500 mt-2 max-w-xs">
                                Try adjusting your search or filters, or upload a new record to get started.
                            </p>
                            <button 
                                onClick={() => { setSearchQuery(''); setFilter('all'); }}
                                className="mt-6 text-primary font-bold hover:underline"
                            >
                                Clear filters
                            </button>
                        </div>
                    )}
                </div>
            </div>
            
            <UploadRecordModal 
                isOpen={isUploadModalOpen} 
                onClose={() => setIsUploadModalOpen(false)} 
                onAddRecord={handleAddRecord} 
            />
            <RecordViewerModal 
                isOpen={!!selectedRecord} 
                onClose={() => setSelectedRecord(null)} 
                record={selectedRecord}
            />
        </div>
    );
};

export default RecordsPage;