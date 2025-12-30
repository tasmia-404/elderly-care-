import React, { ReactNode } from 'react';

interface DashboardCardProps {
  title: string;
  icon: ReactNode;
  children: ReactNode;
  className?: string;
  onClick?: () => void;
}

const DashboardCard: React.FC<DashboardCardProps> = ({ title, icon, children, className = '', onClick }) => {
  const isClickable = !!onClick;
  return (
    <div
        className={`bg-white rounded-[2rem] shadow-soft p-6 sm:p-8 flex flex-col transition-all duration-500 border border-white/50 ${isClickable ? 'hover:shadow-xl hover:-translate-y-2 cursor-pointer group' : ''} ${className}`}
        onClick={onClick}
    >
        <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-slate-800 text-xl tracking-tight">{title}</h3>
            <div className={`w-12 h-12 flex items-center justify-center rounded-2xl bg-slate-50 text-slate-400 transition-all duration-300 shadow-sm ${isClickable ? 'group-hover:bg-primary/10 group-hover:text-primary group-hover:scale-110' : ''}`}>
                {icon}
            </div>
        </div>
        <div className="flex-1">{children}</div>
    </div>
  );
};

export default DashboardCard;