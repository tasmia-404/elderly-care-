import React, { useState, useEffect } from 'react';
import { Page, UserData } from '../types';
import {
  HomeIcon,
  ChatIcon,
  RecordsIcon,
  LogoutIcon,
  LocationIcon,
  ProfileIcon,
  AlertTriangleIcon,
  ChevronUpIcon,
  ChevronDownIcon,
  WellnessBirdIcon,
  MusicCommunityGridIcon,
  BookStackIcon,
  HeartIcon,
  RemindersListIcon
} from './icons/Icons';

interface SidebarProps {
  currentPage: Page;
  setCurrentPage: (page: Page) => void;
  onLogout: () => void;
  onSos: () => void;
  userData: UserData;
}

const NavItem: React.FC<{
  icon: React.ReactNode;
  label: string;
  isActive: boolean;
  onClick: () => void;
}> = ({ icon, label, isActive, onClick }) => (
  <li>
    <a
        href="#"
        onClick={(e) => { e.preventDefault(); onClick(); }}
        className={`flex items-center px-4 py-3.5 my-1.5 mx-2 rounded-2xl cursor-pointer transition-all duration-300 text-sm font-semibold group ${
        isActive
            ? 'bg-primary text-white shadow-lg shadow-primary/30 translate-x-1'
            : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'
        }`}
    >
        <div className={`w-6 h-6 transition-colors ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-slate-600'}`}>{icon}</div>
        <span className="ml-4 tracking-wide">{label}</span>
    </a>
  </li>
);

const DEFAULT_AVATAR = 'https://i.pravatar.cc/150?u=tasmia';

const Sidebar: React.FC<SidebarProps> = ({ currentPage, setCurrentPage, onLogout, onSos, userData }) => {
    const [isExpanded, setIsExpanded] = useState(false);
    const [avatarUrl, setAvatarUrl] = useState<string>(DEFAULT_AVATAR);
    const [userName, setUserName] = useState<string>(userData.patientName);

    useEffect(() => {
        const updateAvatar = () => {
            const savedPic = localStorage.getItem('profilePicUrl');
            setAvatarUrl(savedPic || DEFAULT_AVATAR);
        };
        
        const updateUserName = () => {
            const savedUserData = localStorage.getItem('userData');
            if (savedUserData) {
                const parsedData: UserData = JSON.parse(savedUserData);
                setUserName(parsedData.patientName);
            }
        };

        updateAvatar();
        updateUserName();

        // Listen for custom events to update in real-time
        window.addEventListener('profilePicChanged', updateAvatar);
        window.addEventListener('userDataChanged', updateUserName);

        return () => {
            window.removeEventListener('profilePicChanged', updateAvatar);
            window.removeEventListener('userDataChanged', updateUserName);
        };
    }, []);
    
    // Also update if the prop changes directly
    useEffect(() => {
        setUserName(userData.patientName);
    }, [userData]);


    const mainNavItems = [
        { page: 'Dashboard', label: 'Dashboard', icon: <HomeIcon /> },
        { page: 'Connect', label: 'Connect', icon: <ChatIcon /> },
        { page: 'Records', label: 'Records', icon: <RecordsIcon /> },
        { page: 'Reminders', label: 'Reminders', icon: <RemindersListIcon /> },
    ];

    const extraNavItems = [
        { page: 'Wellness', label: 'Wellness', icon: <WellnessBirdIcon /> },
        { page: 'Community', label: 'Community', icon: <MusicCommunityGridIcon /> },
        { page: 'Education', label: 'Education', icon: <BookStackIcon /> },
        { page: 'Location', label: 'Location', icon: <LocationIcon /> },
    ];

  return (
    <aside className="w-72 m-4 bg-white/95 backdrop-blur-xl flex flex-col h-[calc(100vh-2rem)] rounded-[2rem] shadow-2xl shadow-slate-200/60 z-20 transition-all duration-300 border border-white/50">
      <div className="p-8 pb-4 flex items-center gap-3">
        <div className="bg-gradient-to-br from-primary-light to-primary p-2.5 rounded-xl shadow-lg shadow-primary/20">
            <HeartIcon className="w-7 h-7 text-white" />
        </div>
        <div>
            <h1 className="text-2xl font-extrabold text-slate-800 tracking-tight leading-none">ElderlyEase</h1>
            <p className="text-xs text-slate-400 font-bold uppercase tracking-wider mt-1">Patient Portal</p>
        </div>
      </div>

      <nav className="flex-1 px-2 py-4 overflow-y-auto custom-scrollbar">
        <ul className="space-y-0.5">
          {mainNavItems.map((item) => (
            <NavItem
              key={item.page}
              icon={item.icon}
              label={item.label}
              isActive={currentPage === item.page}
              onClick={() => setCurrentPage(item.page as Page)}
            />
          ))}
          <div className="py-2">
              <div className="h-px bg-slate-100 mx-4"></div>
          </div>
          <li>
             <div
                onClick={() => setIsExpanded(!isExpanded)}
                className="flex items-center px-4 py-3 mx-2 rounded-2xl cursor-pointer text-slate-500 hover:text-slate-800 hover:bg-slate-50 transition-colors group"
              >
                <div className="w-6 h-6 group-hover:scale-110 transition-transform">
                    {isExpanded ? <ChevronUpIcon /> : <ChevronDownIcon />}
                </div>
                <span className="ml-4 font-semibold text-sm">{isExpanded ? 'Show Less' : 'More Tools'}</span>
            </div>
          </li>
          {isExpanded && extraNavItems.map((item) => (
            <NavItem
              key={item.page}
              icon={item.icon}
              label={item.label}
              isActive={currentPage === item.page}
              onClick={() => setCurrentPage(item.page as Page)}
            />
          ))}
        </ul>
      </nav>

      <div className="p-4 border-t border-slate-100 space-y-4 bg-slate-50/50 rounded-b-[2rem]">
        <button
            onClick={onSos}
            className="w-full flex items-center justify-center p-4 rounded-2xl bg-gradient-to-r from-danger to-red-600 text-white font-bold hover:shadow-xl hover:shadow-red-200 hover:scale-[1.02] transition-all duration-300 group active:scale-95"
        >
            <AlertTriangleIcon className="w-6 h-6 group-hover:animate-pulse mr-3" />
            <span className="tracking-wide">SOS ALERT</span>
        </button>

        <div 
            className="bg-white p-3 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between group cursor-pointer hover:shadow-md transition-all duration-300" 
            onClick={() => setCurrentPage('Profile')}
        >
            <div className="flex items-center overflow-hidden">
                <img src={avatarUrl} alt="Profile" className="w-11 h-11 rounded-full object-cover border-2 border-white shadow-sm"/>
                <div className="ml-3 overflow-hidden">
                    <p className="font-bold text-slate-800 text-sm truncate">{userName}</p>
                    <p className="text-xs text-slate-400 truncate font-medium group-hover:text-primary transition-colors">View Profile</p>
                </div>
            </div>
            <div onClick={(e) => { e.stopPropagation(); onLogout(); }} className="p-2.5 rounded-xl text-slate-400 hover:bg-slate-100 hover:text-danger transition-colors" title="Logout">
                <LogoutIcon className="w-5 h-5" />
            </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;