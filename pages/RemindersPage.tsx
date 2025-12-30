import React, { useState, useEffect } from 'react';
import { MOCK_REMINDERS } from '../constants';
import { Reminder } from '../types';
import AddReminderModal from '../components/AddReminderModal';
import AlarmModal from '../components/AlarmModal';
import { RemindersListIcon, AlertTriangleIcon } from '../components/icons/Icons';

// Helper function to convert 12-hour AM/PM time to 24-hour format
const convertTo24Hour = (time12h: string): string => {
  const [time, modifier] = time12h.split(' ');
  if (!modifier) return time12h;

  let [hoursStr, minutesStr] = time.split(':');
  let hours = parseInt(hoursStr, 10);

  if (modifier.toUpperCase() === 'AM' && hours === 12) {
    hours = 0;
  } else if (modifier.toUpperCase() === 'PM' && hours < 12) {
    hours += 12;
  }

  return `${hours.toString().padStart(2, '0')}:${minutesStr}`;
};


const RemindersPage: React.FC = () => {
  const [reminders, setReminders] = useState<Reminder[]>(MOCK_REMINDERS);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [ringingReminder, setRingingReminder] = useState<Reminder | null>(null);

  useEffect(() => {
    const interval = setInterval(() => {
      if (ringingReminder) return;

      const now = new Date();
      const currentTime24 = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
      
      const dueReminder = reminders.find(r => 
        !r.completed && convertTo24Hour(r.time) === currentTime24
      );

      if (dueReminder) {
        setRingingReminder(dueReminder);
      }
    }, 10000);

    return () => clearInterval(interval);
  }, [reminders, ringingReminder]);


  const handleAddReminder = (newReminderData: Omit<Reminder, 'id' | 'completed'>) => {
    const newReminder: Reminder = {
      id: `rem${reminders.length + 1}`,
      completed: false,
      ...newReminderData,
    };
    setReminders(prev => [...prev, newReminder].sort((a, b) => a.time.localeCompare(b.time)));
    setIsAddModalOpen(false);
  };
  
  const handleToggleComplete = (id: string) => {
    setReminders(reminders.map(r => r.id === id ? { ...r, completed: !r.completed } : r));
  };
  
  const handleTriggerAlarm = (reminder: Reminder) => {
      setRingingReminder(reminder);
  };

  const handleDismissAlarm = () => {
      if (ringingReminder) {
          handleToggleComplete(ringingReminder.id);
      }
  };

  return (
    <div className="animate-fade-in-up h-full flex flex-col">
      <div className="flex justify-between items-end mb-8 flex-shrink-0">
        <div>
          <h2 className="text-4xl font-extrabold text-slate-800 tracking-tight">Reminders</h2>
          <p className="text-slate-500 font-medium mt-2">Keep track of your medications and routine.</p>
        </div>
        <button
          onClick={() => setIsAddModalOpen(true)}
          className="px-6 py-3 bg-primary text-white rounded-xl font-bold shadow-lg shadow-primary/30 hover:bg-primary-dark hover:-translate-y-1 transition-all"
        >
          + Add New
        </button>
      </div>

      <div className="flex-1 overflow-y-auto -mx-4 px-4 pb-20">
        <div className="space-y-4">
          {reminders.map(reminder => (
            <div 
                key={reminder.id} 
                className={`p-5 rounded-2xl border transition-all duration-300 flex items-center justify-between group hover:-translate-y-1 hover:shadow-md
                ${reminder.completed 
                    ? 'bg-slate-50 border-transparent opacity-50' 
                    : reminder.isUrgent 
                        ? 'bg-white border-l-8 border-l-danger border-t-transparent border-r-transparent border-b-transparent shadow-sm' 
                        : 'bg-white border-l-8 border-l-primary border-t-transparent border-r-transparent border-b-transparent shadow-sm'
                }`}
            >
              <div className="flex items-center gap-5">
                 <div 
                    onClick={() => handleToggleComplete(reminder.id)}
                    className={`w-8 h-8 rounded-full border-2 flex items-center justify-center cursor-pointer transition-colors
                    ${reminder.completed 
                        ? 'bg-primary border-primary text-white' 
                        : 'border-slate-300 hover:border-primary'
                    }`}
                 >
                    {reminder.completed && <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>}
                 </div>
                  
                  <div>
                    <div className="flex items-center gap-2">
                        <p className={`font-bold text-lg ${reminder.completed ? 'text-slate-500 line-through' : 'text-slate-800'}`}>{reminder.title}</p>
                         {reminder.isUrgent && !reminder.completed && (
                            <span className="bg-danger/10 text-danger text-[10px] font-bold px-2 py-0.5 rounded-md uppercase tracking-wide">Urgent</span>
                         )}
                    </div>
                    {reminder.medication && <p className={`text-sm font-medium ${reminder.completed ? 'text-slate-400 line-through' : 'text-slate-500'}`}>{reminder.medication}</p>}
                  </div>
              </div>

              <div className="flex items-center gap-6">
                 <p className={`text-2xl font-black tracking-tight ${reminder.completed ? 'text-slate-400' : reminder.isUrgent ? 'text-danger' : 'text-primary'}`}>{reminder.time}</p>
                 <button 
                    onClick={() => handleTriggerAlarm(reminder)} 
                    className="p-2 rounded-lg text-slate-300 hover:text-primary hover:bg-slate-100 transition-colors opacity-0 group-hover:opacity-100" 
                    aria-label={`Trigger alarm for ${reminder.title}`}
                >
                    🔔
                 </button>
              </div>
            </div>
          ))}
        </div>
      </div>
      
      <AddReminderModal 
        isOpen={isAddModalOpen} 
        onClose={() => setIsAddModalOpen(false)} 
        onAddReminder={handleAddReminder} 
      />
      <AlarmModal 
        isOpen={!!ringingReminder} 
        onClose={() => setRingingReminder(null)} 
        reminder={ringingReminder}
        onDismiss={handleDismissAlarm}
      />
    </div>
  );
};

export default RemindersPage;