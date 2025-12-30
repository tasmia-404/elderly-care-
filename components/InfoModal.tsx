
import React from 'react';
import Modal from './Modal';
import { WellnessIcon } from './icons/Icons';

interface InfoModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  info: string;
  icon?: React.ReactNode;
}

const InfoModal: React.FC<InfoModalProps> = ({ isOpen, onClose, title, info, icon }) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title}>
      <div className="text-center py-4">
        <div className="flex justify-center items-center mb-6">
          <div className="w-20 h-20 rounded-full bg-secondary/10 text-secondary flex items-center justify-center">
            {icon || <WellnessIcon className="w-10 h-10" />}
          </div>
        </div>
        <p className="text-lg text-slate-600">{info}</p>
        <p className="text-sm text-slate-500 mt-4">Take a moment for your well-being!</p>
        <button
          onClick={onClose}
          className="mt-6 px-6 py-2 bg-primary text-white rounded-lg font-semibold hover:bg-primary-dark transition-colors"
        >
          Got it!
        </button>
      </div>
    </Modal>
  );
};

export default InfoModal;
