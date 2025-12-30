import React, { useState } from 'react';
import { UserData } from '../types';
import { PencilIcon } from '../components/icons/Icons';
import EditDoctorProfileModal from '../components/EditDoctorProfileModal';

const DEFAULT_AVATAR = 'https://i.pravatar.cc/150?u=doctor2';

interface DoctorProfilePageProps {
    userData: UserData;
    onUpdateProfile: (newUserData: UserData) => void;
}

const DoctorProfilePage: React.FC<DoctorProfilePageProps> = ({ userData, onUpdateProfile }) => {
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);

    const handleSaveChanges = (updatedData: UserData) => {
        onUpdateProfile(updatedData);
        setIsEditModalOpen(false);
    };

    return (
        <>
            <div className="animate-fade-in-up">
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h2 className="text-3xl font-bold text-slate-800">Your Profile</h2>
                        <p className="text-slate-500 mt-2">Manage your professional information and settings.</p>
                    </div>
                </div>

                <div className="bg-white rounded-lg shadow-md p-8 mt-8">
                    <div className="flex items-start justify-between">
                        <div className="flex items-center">
                            <img
                                src={DEFAULT_AVATAR}
                                alt="Doctor profile"
                                className="w-24 h-24 rounded-full object-cover border-4 border-white shadow-lg"
                            />
                            <div className="ml-6">
                                <h3 className="text-3xl font-bold text-slate-800">{userData.patientName}</h3>
                                <p className="text-lg text-secondary font-semibold">{userData.specialization || 'Not specified'}</p>
                            </div>
                        </div>
                        <button 
                            onClick={() => setIsEditModalOpen(true)}
                            className="flex items-center gap-2 px-4 py-2 bg-slate-100 text-slate-700 rounded-lg font-semibold hover:bg-slate-200 transition-colors"
                        >
                            <PencilIcon className="w-5 h-5" />
                            Edit Profile
                        </button>
                    </div>

                    <div className="mt-8 border-t border-slate-200 pt-6 space-y-6">
                        <h4 className="text-xl font-semibold text-slate-700">Contact Information</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="p-4 bg-slate-50/70 rounded-lg">
                                <span className="text-sm text-slate-500">Email Address</span>
                                <p className="font-medium text-slate-800">{userData.email}</p>
                            </div>
                            <div className="p-4 bg-slate-50/70 rounded-lg">
                                <span className="text-sm text-slate-500">Phone Number</span>
                                <p className="font-medium text-slate-800">{userData.phone || 'Not provided'}</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <EditDoctorProfileModal
                isOpen={isEditModalOpen}
                onClose={() => setIsEditModalOpen(false)}
                userData={userData}
                onSave={handleSaveChanges}
            />
        </>
    );
};

export default DoctorProfilePage;