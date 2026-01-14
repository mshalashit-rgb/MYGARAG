
import React, { useRef, useState, useCallback } from 'react';
import { Camera, RefreshCw, Check, X } from 'lucide-react';
import { extractPlateNumber } from '../services/geminiService';

interface CameraCaptureProps {
  onCapture: (plateNumber: string) => void;
  onCancel: () => void;
}

const CameraCapture: React.FC<CameraCaptureProps> = ({ onCapture, onCancel }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false,
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
      setError(null);
    } catch (err) {
      setError("تعذر الوصول إلى الكاميرا. يرجى التحقق من الأذونات.");
    }
  };

  const stopCamera = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
  }, [stream]);

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const imageData = canvas.toDataURL('image/jpeg');
        setCapturedImage(imageData);
        stopCamera();
      }
    }
  };

  const handleProcessImage = async () => {
    if (!capturedImage) return;
    setIsProcessing(true);
    setError(null);
    try {
      const plate = await extractPlateNumber(capturedImage);
      onCapture(plate);
    } catch (err) {
      setError("فشل في معالجة الصورة. حاول مرة أخرى.");
    } finally {
      setIsProcessing(false);
    }
  };

  const retake = () => {
    setCapturedImage(null);
    startCamera();
  };

  React.useEffect(() => {
    startCamera();
    return () => stopCamera();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="fixed inset-0 bg-black z-50 flex flex-col items-center justify-center p-4">
      <div className="relative w-full max-w-md aspect-[3/4] bg-gray-900 rounded-2xl overflow-hidden shadow-2xl">
        {!capturedImage ? (
          <>
            <video
              ref={videoRef}
              autoPlay
              playsInline
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 border-2 border-dashed border-white/30 m-8 rounded-lg flex items-center justify-center pointer-events-none">
              <div className="text-white/50 text-sm font-medium bg-black/40 px-3 py-1 rounded">ضع رقم اللوحة هنا</div>
            </div>
            <button
              onClick={capturePhoto}
              className="absolute bottom-8 left-1/2 -translate-x-1/2 w-16 h-16 bg-white rounded-full border-4 border-gray-300 flex items-center justify-center shadow-lg active:scale-95 transition-transform"
            >
              <Camera className="w-8 h-8 text-blue-600" />
            </button>
          </>
        ) : (
          <>
            <img src={capturedImage} className="w-full h-full object-cover" alt="Captured" />
            {isProcessing && (
              <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center text-white">
                <RefreshCw className="w-10 h-10 animate-spin mb-4" />
                <p>جاري استخراج رقم اللوحة...</p>
              </div>
            )}
          </>
        )}

        <button
          onClick={() => { stopCamera(); onCancel(); }}
          className="absolute top-4 left-4 bg-black/50 text-white p-2 rounded-full hover:bg-black/70"
        >
          <X className="w-6 h-6" />
        </button>
      </div>

      {capturedImage && !isProcessing && (
        <div className="flex gap-4 mt-8 w-full max-w-md">
          <button
            onClick={retake}
            className="flex-1 bg-gray-700 text-white py-4 rounded-xl font-bold flex items-center justify-center gap-2"
          >
            <RefreshCw className="w-5 h-5" /> إعادة التصوير
          </button>
          <button
            onClick={handleProcessImage}
            className="flex-1 bg-blue-600 text-white py-4 rounded-xl font-bold flex items-center justify-center gap-2"
          >
            <Check className="w-5 h-5" /> متابعة
          </button>
        </div>
      )}

      {error && (
        <div className="mt-4 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative">
          {error}
        </div>
      )}

      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
};

export default CameraCapture;
