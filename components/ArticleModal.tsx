
import React, { useState } from 'react';
import Modal from './Modal';
import { Article } from '../types';
import { summarizeText } from '../services/geminiService';

interface ArticleModalProps {
  isOpen: boolean;
  onClose: () => void;
  article: Article | null;
}

const ArticleModal: React.FC<ArticleModalProps> = ({ isOpen, onClose, article }) => {
  const [summary, setSummary] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  if (!article) return null;
  
  const handleSummarize = async () => {
    if (!article.content) return;
    setIsLoading(true);
    setSummary('');
    const generatedSummary = await summarizeText(article.content);
    setSummary(generatedSummary);
    setIsLoading(false);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={article.title} size="lg">
      <div className="space-y-4 max-h-[70vh] overflow-y-auto">
        <img src={article.imageUrl} alt={article.title} className="w-full h-56 object-cover rounded-lg" />
        
        <div className="bg-slate-50 p-4 rounded-lg">
            <button
                onClick={handleSummarize}
                disabled={isLoading}
                className="w-full px-4 py-2 bg-secondary text-white rounded-lg font-semibold hover:bg-sky-600 transition-colors shadow-sm disabled:bg-slate-400"
            >
                {isLoading ? 'Generating Summary...' : '✨ Get AI Summary'}
            </button>
            {summary && (
                <div className="mt-4 border-t pt-4">
                     <h4 className="font-bold text-slate-800">Summary:</h4>
                     <p className="text-slate-600 mt-1">{summary}</p>
                </div>
            )}
        </div>
        
        <div>
            <h4 className="font-bold text-slate-800">Full Article:</h4>
            <p className="text-slate-600 mt-2 whitespace-pre-wrap">{article.content}</p>
        </div>
      </div>
    </Modal>
  );
};

export default ArticleModal;
