import React from 'react';
import Modal from './Modal';

interface YogaPostureModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const YogaPostureModal: React.FC<YogaPostureModalProps> = ({ isOpen, onClose }) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Yoga Posture Guide">
      <p>Yoga instructions go here.</p>
    </Modal>
  );
};

export default YogaPostureModal;
