import React from 'react';
import Modal from './Modal';

interface EditContactModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const EditContactModal: React.FC<EditContactModalProps> = ({ isOpen, onClose }) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Edit Contact">
      <p>Edit contact form goes here.</p>
    </Modal>
  );
};

export default EditContactModal;
