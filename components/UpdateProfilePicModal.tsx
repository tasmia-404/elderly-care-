import React from 'react';
import Modal from './Modal';

interface UpdateProfilePicModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const UpdateProfilePicModal: React.FC<UpdateProfilePicModalProps> = ({ isOpen, onClose }) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Update Profile Picture">
      <p>Profile picture upload form goes here.</p>
    </Modal>
  );
};

export default UpdateProfilePicModal;
