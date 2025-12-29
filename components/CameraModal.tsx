
import React, { useRef, useEffect, useState } from 'react';

interface CameraModalProps {
  onCapture: (base64: string, file: File) => void;
  onClose: () => void;
}

const CameraModal: React.FC<CameraModalProps> = ({ onCapture, onClose }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    async function startCamera() {
      try {
        const mediaStream = await navigator.mediaDevices.getUserMedia({ 
          video: { facingMode: 'environment' }, 
          audio: false 
        });
        setStream(mediaStream);
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
        }
      } catch (err) {
        console.error("Camera error:", err);
        setError('無法啟動相機，請檢查權限設定。');
      }
    }
    startCamera();

    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const handleCapture = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg');
        const base64 = dataUrl.split(',')[1];
        
        fetch(dataUrl)
          .then(res => res.blob())
          .then(blob => {
            const file = new File([blob], "camera_capture.jpg", { type: "image/jpeg" });
            onCapture(base64, file);
            onClose();
          });
      }
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#4A4E54]/70 backdrop-blur-md p-4">
      <div className="bg-[#F2F1ED] rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl border border-white/20">
        <div className="p-6 border-b border-[#D1D1CB] flex justify-between items-center bg-white/30">
          <h3 className="font-bold text-[#4A4E54] tracking-widest uppercase text-xs">Camera View</h3>
          <button onClick={onClose} className="text-[#9A9A90] hover:text-[#4A4E54] transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        
        <div className="relative aspect-video bg-[#4A4E54] flex items-center justify-center m-4 rounded-2xl overflow-hidden shadow-inner">
          {error ? (
            <p className="text-[#F2F1ED] text-xs font-light text-center px-8 leading-relaxed">{error}</p>
          ) : (
            <>
              <video 
                ref={videoRef} 
                autoPlay 
                playsInline 
                className="w-full h-full object-cover"
              />
              <canvas ref={canvasRef} className="hidden" />
            </>
          )}
        </div>

        <div className="p-8 flex justify-center space-x-4">
          <button 
            onClick={onClose}
            className="px-8 py-3 rounded-2xl border border-[#D1D1CB] font-medium text-[#4A4E54] hover:bg-[#E5E5E0] transition-colors text-[10px] uppercase tracking-widest"
          >
            Cancel
          </button>
          {!error && (
            <button 
              onClick={handleCapture}
              className="px-10 py-3 rounded-2xl bg-[#7E8A97] text-white font-bold shadow-lg shadow-[#7E8A97]/20 hover:bg-[#6D7A87] active:scale-95 transition-all flex items-center space-x-3"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                <circle cx="10" cy="10" r="7" />
              </svg>
              <span className="text-[10px] uppercase tracking-widest">Capture</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default CameraModal;
