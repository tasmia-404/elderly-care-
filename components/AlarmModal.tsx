import React, { useEffect } from 'react';
import Modal from './Modal';
import { Reminder } from '../types';
import { CalendarIcon, AlertTriangleIcon } from './icons/Icons';
import { speak } from '../services/audioService';

interface AlarmModalProps {
  isOpen: boolean;
  onClose: () => void;
  reminder: Reminder | null;
  onDismiss: () => void;
}

const AlarmModal: React.FC<AlarmModalProps> = ({ isOpen, onClose, reminder, onDismiss }) => {
  // Effect to play an audible voice alarm when the modal is open
  useEffect(() => {
    let intervalId: number | undefined;

    if (isOpen && reminder) {
      // Use text-to-speech for a "loud voice" alarm
      const textToSpeak = `${reminder.isUrgent ? 'Urgent Reminder:' : 'Reminder:'} It's time for ${reminder.title}. ${reminder.medication ? `Please take your ${reminder.medication}.` : ''}`;
      
      const speakRepeatedly = () => {
        speak(textToSpeak, reminder.isUrgent); // Pass true for loud volume on urgent reminders
      };

      speakRepeatedly(); // Speak immediately when the modal opens
      intervalId = window.setInterval(speakRepeatedly, 6000); // Repeat every 6 seconds to be persistent
    }

    // Cleanup function to stop the sound when the modal closes
    return () => {
      if (intervalId) {
        clearInterval(intervalId);
      }
      // Stop any speech that is currently happening
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [isOpen, reminder]);


  if (!reminder) return null;

  const handleDismiss = () => {
      onDismiss();
      onClose();
  };

  const isUrgent = reminder.isUrgent;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={isUrgent ? "URGENT REMINDER!" : "Reminder Alert!"}>
      <div className="text-center py-6">
        <div className="flex justify-center items-center mb-6">
            <div className={`w-24 h-24 rounded-full flex items-center justify-center ${isUrgent ? 'bg-danger/10 text-danger animate-pulse' : 'bg-primary/10 text-primary animate-ring'}`}>
                {isUrgent ? <AlertTriangleIcon className="w-12 h-12" /> : <CalendarIcon className="w-12 h-12" />}
            </div>
        </div>
        <p className="text-slate-500 text-lg">It's time for:</p>
        <h2 className="text-3xl font-bold text-slate-800 mt-2">{reminder.title}</h2>
        {reminder.medication && (
            <p className="text-lg text-slate-600 mt-1">({reminder.medication})</p>
        )}
        <p className={`text-4xl font-bold mt-4 ${isUrgent ? 'text-danger' : 'text-primary'}`}>{reminder.time}</p>

        <div className="mt-8 flex justify-center space-x-4">
            <button onClick={onClose} className="px-6 py-3 bg-slate-200 text-slate-800 rounded-lg font-semibold hover:bg-slate-300 transition-colors">Snooze (5 min)</button>
            <button onClick={handleDismiss} className={`px-6 py-3 text-white rounded-lg font-semibold transition-colors ${isUrgent ? 'bg-danger hover:bg-danger-dark' : 'bg-primary hover:bg-primary-dark'}`}>Dismiss & Mark as Done</button>
        </div>
      </div>
    </Modal>
  );
};

export default AlarmModal;