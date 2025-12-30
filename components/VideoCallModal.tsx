import React, { useState, useRef, useEffect } from 'react';
import { Doctor } from '../types';
import { MicrophoneIcon, VideoIcon, MuteMicrophoneIcon, VideoCameraSlashIcon, PhoneXMarkIcon } from './icons/Icons';

interface VideoCallModalProps {
  isOpen: boolean;
  onClose: () => void;
  doctor: Doctor | null;
}

const formatDuration = (seconds: number): string => {
    const mins = Math.floor(seconds / 60).toString().padStart(2, '0');
    const secs = (seconds % 60).toString().padStart(2, '0');
    return `${mins}:${secs}`;
};

const VideoCallModal: React.FC<VideoCallModalProps> = ({ isOpen, onClose, doctor }) => {
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [isMicMuted, setIsMicMuted] = useState(false);
  const [isCameraOff, setIsCameraOff] = useState(false);
  const [callDuration, setCallDuration] = useState(0);
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const intervalRef = useRef<number | null>(null);

  const stopTracks = (currentStream: MediaStream | null) => {
      if (currentStream) {
          currentStream.getTracks().forEach(track => track.stop());
      }
  };

  useEffect(() => {
    const startCall = async () => {
        try {
            const mediaStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
            setStream(mediaStream);
            if (localVideoRef.current) {
                localVideoRef.current.srcObject = mediaStream;
            }
            setCallDuration(0);
            intervalRef.current = window.setInterval(() => {
                setCallDuration(prev => prev + 1);
            }, 1000);
        } catch (err) {
            console.error("Failed to get media stream:", err);
            alert("Could not access your camera or microphone. Please check permissions and try again.");
            onClose();
        }
    };

    if (isOpen) {
        startCall();
    } else {
        stopTracks(stream);
        setStream(null);
        if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
        }
    }

    // This is the cleanup function that will run when the component unmounts OR when isOpen changes from true to false.
    return () => {
      stopTracks(stream);
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isOpen]);

  const handleToggleMic = () => {
    if (stream) {
      stream.getAudioTracks().forEach(track => {
        track.enabled = !track.enabled;
      });
      setIsMicMuted(prev => !prev);
    }
  };

  const handleToggleCamera = () => {
    if (stream) {
      stream.getVideoTracks().forEach(track => {
        track.enabled = !track.enabled;
      });
      setIsCameraOff(prev => !prev);
    }
  };
  
  const handleEndCall = () => {
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-900 z-50 flex flex-col animate-fade-in">
      {/* Remote Video (Placeholder) */}
      <div className="flex-1 bg-slate-800 flex items-center justify-center relative">
        <div className="text-center text-slate-400">
            <img src={doctor?.avatar} alt={doctor?.name} className="w-32 h-32 rounded-full mx-auto border-4 border-slate-600 mb-4" />
            <h2 className="text-3xl font-bold text-white">Dr. {doctor?.name}</h2>
            <p className="text-slate-300 mt-2">Connecting...</p>
            <p className="mt-4 text-2xl font-mono text-white bg-slate-900/50 rounded-lg px-4 py-2">{formatDuration(callDuration)}</p>
        </div>

        {/* Local Video Preview */}
        <div className="absolute top-4 right-4 w-48 h-36 bg-black rounded-lg shadow-lg overflow-hidden border-2 border-slate-600">
            <video ref={localVideoRef} autoPlay muted playsInline className="w-full h-full object-cover transform -scale-x-100" />
            {isCameraOff && <div className="absolute inset-0 bg-black flex items-center justify-center text-white text-sm">Camera Off</div>}
        </div>
      </div>

      {/* Controls */}
      <div className="bg-slate-900/80 backdrop-blur-sm p-4 flex justify-center items-center gap-4">
        <button 
            onClick={handleToggleMic} 
            className={`w-16 h-16 rounded-full flex items-center justify-center transition-colors ${isMicMuted ? 'bg-white text-slate-800' : 'bg-slate-700 text-white'}`}
            aria-label={isMicMuted ? 'Unmute microphone' : 'Mute microphone'}
        >
          {isMicMuted ? <MuteMicrophoneIcon className="w-8 h-8"/> : <MicrophoneIcon className="w-8 h-8"/>}
        </button>
        <button 
            onClick={handleToggleCamera} 
            className={`w-16 h-16 rounded-full flex items-center justify-center transition-colors ${isCameraOff ? 'bg-white text-slate-800' : 'bg-slate-700 text-white'}`}
            aria-label={isCameraOff ? 'Turn camera on' : 'Turn camera off'}
        >
          {isCameraOff ? <VideoCameraSlashIcon className="w-8 h-8"/> : <VideoIcon className="w-8 h-8"/>}
        </button>
        <button 
            onClick={handleEndCall} 
            className="w-20 h-16 rounded-full bg-danger hover:bg-danger-dark text-white flex items-center justify-center transition-colors"
            aria-label="End call"
        >
          <PhoneXMarkIcon className="w-8 h-8" />
        </button>
      </div>
    </div>
  );
};

export default VideoCallModal;
