import React from 'react';
import Modal from './Modal';

interface ComposeMailModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const ComposeMailModal: React.FC<ComposeMailModalProps> = ({ isOpen, onClose }) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Compose Message">
      <p>Compose message form goes here.</p>
    </Modal>
  );
};

export default ComposeMailModal;
