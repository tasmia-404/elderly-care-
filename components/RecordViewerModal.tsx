import React, { useState, useEffect } from 'react';
import Modal from './Modal';
import { MedicalRecord } from '../types';

interface RecordViewerModalProps {
  isOpen: boolean;
  onClose: () => void;
  record: MedicalRecord | null;
}

/**
 * Converts a base64 data URL to a Blob object.
 */
const dataURLtoBlob = (dataurl: string): Blob | null => {
  const arr = dataurl.split(',');
  const mimeMatch = arr[0].match(/:(.*?);/);
  if (!arr[0] || !arr[1] || !mimeMatch) return null;
  
  const mime = mimeMatch[1];
  const bstr = atob(arr[1]);
  let n = bstr.length;
  const u8arr = new Uint8Array(n);
  
  while(n--){
      u8arr[n] = bstr.charCodeAt(n);
  }
  
  return new Blob([u8arr], {type: mime});
}


const RecordViewerModal: React.FC<RecordViewerModalProps> = ({ isOpen, onClose, record }) => {
  const [isDownloading, setIsDownloading] = useState(false);
  const [objectUrl, setObjectUrl] = useState<string | null>(null);

  // This effect creates a secure, temporary URL (blob URL) from the record's data.
  // This is safer and avoids browser security issues with displaying 'data:' URLs directly in iframes.
  useEffect(() => {
    if (isOpen && record && record.fileUrl && record.fileUrl.startsWith('data:')) {
      const blob = dataURLtoBlob(record.fileUrl);
      if (blob) {
        const url = URL.createObjectURL(blob);
        setObjectUrl(url);

        // The cleanup function is crucial: it revokes the URL to prevent memory leaks
        // when the modal closes or the record changes.
        return () => {
          URL.revokeObjectURL(url);
          setObjectUrl(null);
        };
      }
    } else {
        // For non-data URLs or when closing, ensure objectUrl is cleared.
        setObjectUrl(null);
    }
  }, [isOpen, record]);


  if (!record) return null;

  const handleDownload = async () => {
    if (!record.fileUrl) return;
    setIsDownloading(true);
    try {
      let blob: Blob | null;

      // Handle both remote URLs (https://) and local data URLs (data:)
      if (record.fileUrl.startsWith('data:')) {
        blob = dataURLtoBlob(record.fileUrl);
      } else {
        const response = await fetch(record.fileUrl);
        if (!response.ok) throw new Error('Network response was not ok');
        blob = await response.blob();
      }

      if (!blob) throw new Error('Could not create a blob from the file data.');

      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = url;
      
      const fileExtension = blob.type.split('/')[1] || 'download';
      const fileName = `${record.title.replace(/\s+/g, '_')}.${fileExtension}`;
      a.download = fileName;
      
      document.body.appendChild(a);
      a.click();
      
      window.URL.revokeObjectURL(url);
      a.remove();

    } catch (error) {
      console.error("Download failed:", error);
      alert("Could not download the file. Please try again later.");
    } finally {
      setIsDownloading(false);
    }
  };

  const isImage = record.mimeType && record.mimeType.startsWith('image/');
  const isPdf = record.mimeType === 'application/pdf';
  const isDataUrl = record.fileUrl.startsWith('data:');

  const renderContent = () => {
      // If it's a data URL, we need to wait for the secure objectUrl to be created.
      if (isDataUrl && !objectUrl) {
          return <div className="text-center text-slate-500 p-8"><p>Loading preview...</p></div>;
      }

      // Use the generated objectUrl for data URLs, otherwise use the original fileUrl.
      const urlToDisplay = isDataUrl ? objectUrl : record.fileUrl;

      if (isImage) {
          return <img src={urlToDisplay!} alt={`Preview of ${record.title}`} className="w-full h-auto max-h-96 object-contain rounded-md" />;
      }
      if (isPdf) {
          return <iframe src={urlToDisplay!} className="w-full h-96 border-0" title={record.title}></iframe>;
      }
      
      return (
          <div className="text-center text-slate-500 p-8">
              <p className="font-semibold">No preview available</p>
              <p className="text-sm mt-1">This file type ({record.mimeType}) cannot be displayed directly.</p>
          </div>
      );
  };
  
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={record.title} size="lg">
      <div className="space-y-6 max-h-[70vh] overflow-y-auto p-1">
        
        {/* File Preview */}
        <div className="bg-slate-100 rounded-lg p-2 border border-slate-200 flex justify-center items-center min-h-[24rem]">
           {renderContent()}
        </div>
        
        {/* Record Details */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center sm:text-left">
            <div>
                <p className="text-sm text-slate-500">Date</p>
                <p className="font-semibold text-slate-800">{new Date(record.date).toLocaleDateString()}</p>
            </div>
            <div>
                <p className="text-sm text-slate-500">Doctor</p>
                <p className="font-semibold text-slate-800">Dr. {record.doctor}</p>
            </div>
            <div>
                <p className="text-sm text-slate-500">Record Type</p>
                <p className="font-semibold text-slate-800 capitalize">{record.type.replace('_', ' ')}</p>
            </div>
        </div>

        {/* Action Button */}
        <div className="pt-4 border-t border-slate-200">
            <button 
                onClick={handleDownload}
                disabled={isDownloading}
                className="w-full text-center block px-4 py-3 bg-primary text-white rounded-lg font-semibold hover:bg-primary-dark transition-colors disabled:bg-slate-400"
            >
                {isDownloading ? 'Downloading...' : 'Download File'}
            </button>
        </div>
      </div>
    </Modal>
  );
};

export default RecordViewerModal;