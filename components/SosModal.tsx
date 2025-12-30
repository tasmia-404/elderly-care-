

import React from 'react';
import Modal from './Modal';
import { PaperAirplaneIcon, SearchIcon, MedicalBagIcon, CheckCircleIcon, XCircleIcon } from './icons/Icons';
import { SosStatus } from '../types';

interface SosModalProps {
  isOpen: boolean;
  onClose: () => void;
  status: SosStatus;
  details?: string | null;
}

const Step: React.FC<{ icon: React.ReactNode, title: string, description: string }> = ({ icon, title, description }) => (
    <>
        <div className="flex justify-center items-center mb-6">
            <div className="w-24 h-24 rounded-full bg-primary/10 text-primary flex items-center justify-center animate-pulse">
                {icon}
            </div>
        </div>
        <h2 className="text-2xl font-bold text-slate-800">{title}</h2>
        <p className="text-slate-500 mt-2">{description}</p>
    </>
);

const SosModal: React.FC<SosModalProps> = ({ isOpen, onClose, status, details }) => {

  const renderContent = () => {
    switch (status) {
      case 'sending':
        return (
            <Step 
                icon={<PaperAirplaneIcon className="w-12 h-12" />}
                title="Notifying Guardian & Services..."
                description="An alert with your live location has been sent via WhatsApp, and we are now contacting emergency services."
            />
        );
      case 'searching':
        return (
             <Step 
                icon={<SearchIcon className="w-12 h-12" />}
                title="Contacting Ambulance"
                description="Finding and alerting the nearest ambulance service within 3km."
            />
        );
      case 'dispatched':
         return (
             <Step 
                icon={<MedicalBagIcon className="w-12 h-12" />}
                title="Help is on the way!"
                description={details || "An ambulance has been dispatched."}
            />
        );
      case 'sent':
        return (
          <>
             <div className="flex justify-center items-center mb-6">
                <div className="w-24 h-24 rounded-full bg-green-100 text-green-600 flex items-center justify-center">
                    <CheckCircleIcon className="w-12 h-12" />
                </div>
            </div>
            <h2 className="text-2xl font-bold text-green-600">Alerts Sent Successfully!</h2>
            <p className="text-slate-500 mt-4">{details || "Your guardian has been notified and the nearest ambulance has been dispatched. Help is on the way."}</p>
             <button onClick={onClose} className="mt-6 w-full px-6 py-3 bg-primary text-white rounded-lg font-semibold hover:bg-primary-dark transition-colors">
              Okay
            </button>
          </>
        );
       case 'failed':
        return (
          <>
             <div className="flex justify-center items-center mb-6">
                <div className="w-24 h-24 rounded-full bg-red-100 text-red-600 flex items-center justify-center">
                    <XCircleIcon className="w-12 h-12" />
                </div>
            </div>
            <h2 className="text-2xl font-bold text-red-600">SOS Failed</h2>
            <p className="text-slate-500 mt-4">{details || "We couldn't process your request. Please try again or call emergency services directly."}</p>
             <button onClick={onClose} className="mt-6 w-full px-6 py-3 bg-primary text-white rounded-lg font-semibold hover:bg-primary-dark transition-colors">
              Close
            </button>
          </>
        );
      default:
        return null;
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Emergency SOS">
        <div className="text-center py-6 min-h-[300px]">
            {renderContent()}
        </div>
    </Modal>
  );
};

export default SosModal;