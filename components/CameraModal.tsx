import React, { useState, useRef, useEffect } from 'react';
import { CloseIcon, SwitchCameraIcon } from './icons/Icons';

interface CameraModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSendImage: (imageDataUrl: string) => void;
}

const CameraModal: React.FC<CameraModalProps> = ({ isOpen, onClose, onSendImage }) => {
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('environment');
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const startCamera = async (mode: 'user' | 'environment') => {
    // Stop any existing stream
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
    }

    try {
      const newStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: mode }
      });
      setStream(newStream);
      if (videoRef.current) {
        videoRef.current.srcObject = newStream;
      }
    } catch (err) {
      console.error("Error accessing camera:", err);
      alert("Could not access the camera. Please check permissions.");
      onClose();
    }
  };
  
  useEffect(() => {
    if (isOpen) {
      startCamera(facingMode);
    } else {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
        setStream(null);
        setImageSrc(null); // Reset image on close
      }
    }
    // Cleanup function
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [isOpen]);

  const handleSwitchCamera = () => {
    const newFacingMode = facingMode === 'user' ? 'environment' : 'user';
    setFacingMode(newFacingMode);
    startCamera(newFacingMode);
  };
  
  const takePicture = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext('2d');
      if (context) {
        context.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
        const dataUrl = canvas.toDataURL('image/jpeg');
        setImageSrc(dataUrl);
        // Stop the stream after taking a picture
        if (stream) {
            stream.getTracks().forEach(track => track.stop());
            setStream(null);
        }
      }
    }
  };

  const handleRetake = () => {
    setImageSrc(null);
    startCamera(facingMode);
  };

  const handleSend = () => {
    if (imageSrc) {
      onSendImage(imageSrc);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black z-50 flex flex-col items-center justify-center">
      <button onClick={onClose} className="absolute top-4 right-4 text-white z-20">
        <CloseIcon className="w-8 h-8" />
      </button>

      <div className="relative w-full h-full flex items-center justify-center">
        {!imageSrc ? (
            <>
                <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover"></video>
                <button onClick={handleSwitchCamera} className="absolute top-4 left-4 text-white bg-black/30 p-2 rounded-full z-20">
                    <SwitchCameraIcon className="w-6 h-6" />
                </button>
            </>
        ) : (
          <img src={imageSrc} alt="Captured" className="w-full h-full object-contain" />
        )}
        <canvas ref={canvasRef} className="hidden"></canvas>
      </div>

      <div className="absolute bottom-0 left-0 right-0 p-8 bg-gradient-to-t from-black/70 to-transparent flex justify-center items-center z-10">
        {!imageSrc ? (
          <button onClick={takePicture} className="w-20 h-20 rounded-full border-4 border-white bg-white/30"></button>
        ) : (
          <div className="flex w-full justify-between items-center">
            <button onClick={handleRetake} className="text-white font-semibold text-lg px-6 py-3">Retake</button>
            <button onClick={handleSend} className="bg-primary text-white font-bold px-8 py-4 rounded-full text-lg">Send</button>
          </div>
        )}
      </div>
    </div>
  );
};

export default CameraModal;