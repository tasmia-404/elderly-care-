import React from 'react';
import Modal from './Modal';

interface MediaUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const MediaUploadModal: React.FC<MediaUploadModalProps> = ({ isOpen, onClose }) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Upload Media">
      <p>Media upload form goes here.</p>
    </Modal>
  );
};

export default MediaUploadModal;
