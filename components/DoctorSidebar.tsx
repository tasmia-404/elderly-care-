import React from 'react';
import { Page, UserData } from '../types';
import { 
    DashboardIcon, 
    RecordsIcon, 
    CalendarIcon, 
    LogoutIcon, 
    MedicalBagIcon,
    UserIcon,
    ChatIcon,
    UserPlusIcon
} from './icons/Icons';

interface DoctorSidebarProps {
  currentPage: Page;
  setCurrentPage: (page: Page) => void;
  onLogout: () => void;
  userData: UserData;
  pendingRequests: number;
}

const NavItem: React.FC<{
  icon: React.ReactNode;
  label: string;
  isActive: boolean;
  onClick: () => void;
  badgeCount?: number;
}> = ({ icon, label, isActive, onClick, badgeCount }) => (
  <li>
    <a
        href="#"
        onClick={(e) => { e.preventDefault(); onClick(); }}
        className={`flex items-center px-4 py-3.5 my-1.5 mx-2 rounded-2xl cursor-pointer transition-all duration-300 text-sm font-semibold group relative ${
        isActive
            ? 'bg-secondary text-white shadow-lg shadow-secondary/30 translate-x-1'
            : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'
        }`}
    >
        <div className={`w-6 h-6 transition-colors ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-slate-600'}`}>{icon}</div>
        <span className="ml-4 flex-1 tracking-wide">{label}</span>
        {badgeCount && badgeCount > 0 && (
            <span className="bg-danger text-white text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full shadow-md">
                {badgeCount}
            </span>
        )}
    </a>
  </li>
);

const DEFAULT_AVATAR = 'https://i.pravatar.cc/150?u=doctor2';

const DoctorSidebar: React.FC<DoctorSidebarProps> = ({ currentPage, setCurrentPage, onLogout, userData, pendingRequests }) => {
  const navItems = [
    { page: 'DoctorDashboard', label: 'Dashboard', icon: <DashboardIcon /> },
    { page: 'DoctorRequests', label: 'Requests', icon: <UserPlusIcon />, badge: pendingRequests },
    { page: 'DoctorConnect', label: 'Connect', icon: <ChatIcon /> },
    { page: 'Appointments', label: 'Schedule', icon: <CalendarIcon /> },
    { page: 'Records', label: 'Records', icon: <RecordsIcon /> },
    { page: 'DoctorProfile', label: 'Profile', icon: <UserIcon /> },
  ];

  return (
    <aside className="w-72 m-4 bg-white/95 backdrop-blur-xl flex flex-col h-[calc(100vh-2rem)] rounded-[2rem] shadow-2xl shadow-slate-200/60 z-20 transition-all duration-300 border border-white/50">
      <div className="p-8 pb-4 flex items-center gap-3">
        <div className="bg-gradient-to-br from-sky-300 to-secondary p-2.5 rounded-xl shadow-lg shadow-secondary/20">
            <MedicalBagIcon className="w-7 h-7 text-white" />
        </div>
        <div>
            <h1 className="text-2xl font-extrabold text-slate-800 tracking-tight leading-none">ElderlyEase</h1>
            <p className="text-xs text-slate-400 font-bold uppercase tracking-wider mt-1">Doctor Portal</p>
        </div>
      </div>

      <nav className="flex-1 px-2 py-4 overflow-y-auto custom-scrollbar">
        <ul className="space-y-0.5">
          {navItems.map((item) => (
            <NavItem
              key={item.page}
              icon={item.icon}
              label={item.label}
              isActive={currentPage === item.page}
              onClick={() => setCurrentPage(item.page as Page)}
              badgeCount={item.badge}
            />
          ))}
        </ul>
      </nav>

      <div className="p-4 border-t border-slate-100 space-y-4 bg-slate-50/50 rounded-b-[2rem]">
        <div 
            className="bg-white p-3 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between group cursor-pointer hover:shadow-md transition-all duration-300" 
            onClick={() => setCurrentPage('DoctorProfile')}
        >
            <div className="flex items-center overflow-hidden">
                <img src={DEFAULT_AVATAR} alt="Doctor profile" className="w-11 h-11 rounded-full object-cover border-2 border-white shadow-sm"/>
                <div className="ml-3 overflow-hidden">
                    <p className="font-bold text-slate-800 text-sm truncate">{userData.patientName}</p>
                    <p className="text-xs text-slate-400 truncate font-medium group-hover:text-secondary transition-colors">View Profile</p>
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

export default DoctorSidebar;