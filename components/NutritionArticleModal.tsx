import React from 'react';
import Modal from './Modal';
import { Article } from '../types';

interface NutritionArticleModalProps {
  isOpen: boolean;
  onClose: () => void;
  article: Article | null;
}

const NutritionArticleModal: React.FC<NutritionArticleModalProps> = ({ isOpen, onClose, article }) => {
  if (!article) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={article.title}>
      <p>Nutritional article content goes here.</p>
    </Modal>
  );
};

export default NutritionArticleModal;
