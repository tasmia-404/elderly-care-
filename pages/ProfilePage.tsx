import React, { useState, useRef, useEffect } from 'react';
import { CameraIcon } from '../components/icons/Icons';
import { UserData } from '../types';
import EditProfileModal from '../components/EditProfileModal';

const DEFAULT_AVATAR = 'https://i.pravatar.cc/150?u=tasmia';

interface ProfilePageProps {
    userData: UserData;
    onUpdateProfile: (newUserData: UserData) => void;
}

const ProfilePage: React.FC<ProfilePageProps> = ({ userData, onUpdateProfile }) => {
    const [profilePic, setProfilePic] = useState<string>(DEFAULT_AVATAR);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Load saved profile picture on component mount
    useEffect(() => {
        const savedPic = localStorage.getItem('profilePicUrl');
        if (savedPic) {
            setProfilePic(savedPic);
        }
    }, []);

    const handlePicChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                const newPicDataUrl = reader.result as string;
                setProfilePic(newPicDataUrl);
                // Save to localStorage for persistence
                localStorage.setItem('profilePicUrl', newPicDataUrl);
                // Dispatch a custom event to notify other components (like the sidebar)
                window.dispatchEvent(new Event('profilePicChanged'));
            };
            reader.readAsDataURL(file);
        }
    };

    const handleUploadClick = () => {
        fileInputRef.current?.click();
    };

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
                        <p className="text-slate-500 mt-2">Manage your personal information and settings.</p>
                    </div>
                     <button 
                        onClick={() => setIsEditModalOpen(true)}
                        className="px-5 py-2.5 bg-primary/10 text-primary-dark rounded-lg font-semibold hover:bg-primary/20 transition-colors"
                    >
                        Edit Profile
                    </button>
                </div>


                <div className="bg-white rounded-lg shadow-md p-8 mt-8 flex flex-col items-center">
                    <div className="relative group">
                        <img
                            src={profilePic}
                            alt="User profile"
                            className="w-48 h-48 rounded-full object-cover border-4 border-white shadow-lg"
                        />
                        <div 
                            onClick={handleUploadClick}
                            className="absolute inset-0 rounded-full bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                        >
                            <CameraIcon className="w-10 h-10 text-white" />
                        </div>
                        <input
                            type="file"
                            ref={fileInputRef}
                            onChange={handlePicChange}
                            className="hidden"
                            accept="image/png, image/jpeg, image/gif"
                        />
                    </div>
                    <h3 className="text-4xl font-bold text-slate-800 mt-6">{userData.patientName}</h3>
                    <p className="text-lg text-slate-500">{userData.email}</p>

                    <div className="mt-8 border-t border-slate-200 w-full max-w-2xl pt-6 space-y-6">
                        <div>
                             <h4 className="text-xl font-semibold text-slate-700 mb-4 text-center">Your Details</h4>
                             <div className="space-y-4">
                                <div className="flex justify-between p-3 bg-slate-50/70 rounded-lg">
                                    <span className="text-slate-500">Full Name:</span>
                                    <span className="font-medium text-slate-800">{userData.patientName}</span>
                                </div>
                                 <div className="flex justify-between p-3 bg-slate-50/70 rounded-lg">
                                    <span className="text-slate-500">Age:</span>
                                    <span className="font-medium text-slate-800">{userData.age ? `${userData.age} years old` : 'Not provided'}</span>
                                </div>
                                <div className="flex justify-between p-3 bg-slate-50/70 rounded-lg">
                                    <span className="text-slate-500">Email:</span>
                                    <span className="font-medium text-slate-800">{userData.email}</span>
                                </div>
                                 <div className="flex justify-between p-3 bg-slate-50/70 rounded-lg">
                                    <span className="text-slate-500">Phone:</span>
                                    <span className="font-medium text-slate-800">{userData.phone || 'Not provided'}</span>
                                </div>
                            </div>
                        </div>

                        <div>
                             <h4 className="text-xl font-semibold text-slate-700 mb-4 text-center">Guardian's Details</h4>
                             <div className="space-y-4">
                                <div className="flex justify-between p-3 bg-slate-50/70 rounded-lg">
                                    <span className="text-slate-500">Guardian Name:</span>
                                    <span className="font-medium text-slate-800">{userData.guardianName || 'Not provided'}</span>
                                </div>
                                <div className="flex justify-between p-3 bg-slate-50/70 rounded-lg">
                                    <span className="text-slate-500">Guardian Phone (for SOS):</span>
                                    <span className="font-medium text-slate-800">{userData.guardianPhone}</span>
                                </div>
                            </div>
                        </div>

                    </div>
                </div>
            </div>

            <EditProfileModal
                isOpen={isEditModalOpen}
                onClose={() => setIsEditModalOpen(false)}
                userData={userData}
                onSave={handleSaveChanges}
            />
        </>
    );
};

export default ProfilePage;