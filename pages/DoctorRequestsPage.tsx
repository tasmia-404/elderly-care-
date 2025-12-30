import React from 'react';
import { ConnectionRequest } from '../types';
import { useRelativeTime } from '../hooks/useRelativeTime';
import { CheckIcon, CloseIcon } from '../components/icons/Icons';

interface DoctorRequestsPageProps {
    requests: ConnectionRequest[];
    onUpdateRequestStatus: (requestId: string, status: 'accepted' | 'declined') => void;
}

const RequestTimestamp: React.FC<{ date: Date }> = ({ date }) => {
    const relativeTime = useRelativeTime(date);
    return <p className="text-xs text-slate-400">{relativeTime}</p>;
};

const DoctorRequestsPage: React.FC<DoctorRequestsPageProps> = ({ requests, onUpdateRequestStatus }) => {
    
    const pendingRequests = requests.filter(r => r.status === 'pending');

    return (
        <div className="animate-fade-in-up">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h2 className="text-3xl font-bold text-slate-800">Patient Requests</h2>
                    <p className="text-slate-500 mt-2">Review and respond to new patient connection requests.</p>
                </div>
            </div>
            
            <div className="bg-white rounded-xl shadow-sm p-6">
                {pendingRequests.length > 0 ? (
                    <div className="space-y-4">
                        {pendingRequests.map(request => (
                            <div key={request.id} className="p-4 rounded-lg bg-slate-50/70 hover:bg-slate-100 transition-colors flex items-center justify-between flex-wrap gap-4">
                                <div className="flex items-center">
                                    <img src={request.patientAvatar} alt={request.patientName} className="w-14 h-14 rounded-full object-cover mr-4"/>
                                    <div>
                                        <p className="font-bold text-slate-800 text-lg">{request.patientName}</p>
                                        <p className="text-sm text-slate-500">{request.patientAge} years old</p>
                                        <RequestTimestamp date={request.timestamp} />
                                    </div>
                                </div>
                                <div className="flex items-center space-x-3">
                                    <button 
                                        onClick={() => onUpdateRequestStatus(request.id, 'declined')}
                                        className="w-12 h-12 flex items-center justify-center bg-red-100 text-red-600 rounded-full hover:bg-red-200 transition-colors"
                                        aria-label={`Decline ${request.patientName}'s request`}
                                    >
                                        <CloseIcon className="w-7 h-7" />
                                    </button>
                                     <button 
                                        onClick={() => onUpdateRequestStatus(request.id, 'accepted')}
                                        className="w-12 h-12 flex items-center justify-center bg-green-100 text-green-600 rounded-full hover:bg-green-200 transition-colors"
                                        aria-label={`Accept ${request.patientName}'s request`}
                                    >
                                        <CheckIcon className="w-7 h-7" />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-16 text-slate-500">
                        <p className="text-xl font-semibold">No Pending Requests</p>
                        <p>You have no new patient requests at this time.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default DoctorRequestsPage;
