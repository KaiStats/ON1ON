import { useEffect, useState } from 'react';
import { Loader2, CheckCircle } from 'lucide-react';

interface LoadingStep {
  icon: string;
  message: string;
  duration: number;
}

const LOADING_STEPS: LoadingStep[] = [
  { icon: '📋', message: 'Reading your menu prices...', duration: 5000 },
  { icon: '🚛', message: 'Examining kitchen layout...', duration: 5000 },
  { icon: '🏪', message: 'Analyzing exterior setup...', duration: 5000 },
  { icon: '💰', message: 'Calculating revenue opportunities...', duration: 5000 },
  { icon: '📊', message: 'Generating your report...', duration: 5000 },
  { icon: '✨', message: 'Almost done...', duration: 5000 },
];

interface AnalysisLoadingScreenProps {
  isComplete: boolean;
  onComplete?: () => void;
}

export default function AnalysisLoadingScreen({ isComplete, onComplete }: AnalysisLoadingScreenProps) {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [showSuccess, setShowSuccess] = useState(false);
  const [fadeOut, setFadeOut] = useState(false);

  const currentStep = LOADING_STEPS[currentStepIndex];
  const progress = ((currentStepIndex + 1) / LOADING_STEPS.length) * 100;

  useEffect(() => {
    const timer = setInterval(() => {
      setElapsedTime(prev => prev + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (isComplete) {
      setShowSuccess(true);
      setTimeout(() => {
        setFadeOut(true);
        setTimeout(() => {
          onComplete?.();
        }, 500);
      }, 1500);
      return;
    }

    if (currentStepIndex < LOADING_STEPS.length - 1) {
      const timeout = setTimeout(() => {
        setCurrentStepIndex(prev => prev + 1);
      }, currentStep.duration);

      return () => clearTimeout(timeout);
    }
  }, [currentStepIndex, isComplete, currentStep.duration, onComplete]);

  const getTakingLongerMessage = () => {
    if (elapsedTime > 90) {
      return '⏱️ Still analyzing... Complex setup detected!';
    }
    if (elapsedTime > 60) {
      return '⏱️ This is taking longer than usual (complex setup detected)...';
    }
    return null;
  };

  const takingLongerMessage = getTakingLongerMessage();

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm transition-opacity duration-500 ${
        fadeOut ? 'opacity-0' : 'opacity-100'
      }`}
      style={{ backdropFilter: 'blur(8px)' }}
    >
      <div className={`relative transition-all duration-500 ${
        showSuccess ? 'scale-110' : 'scale-100'
      }`}>
        <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full mx-4 relative overflow-hidden">
          {/* Animated background gradient */}
          <div className="absolute inset-0 bg-gradient-to-br from-orange-50 via-white to-blue-50 opacity-50"></div>

          {/* Content */}
          <div className="relative z-10">
            {showSuccess ? (
              <div className="text-center py-8 animate-in fade-in zoom-in duration-500">
                <div className="mb-4 inline-flex items-center justify-center w-20 h-20 bg-green-100 rounded-full animate-bounce">
                  <CheckCircle className="text-green-600" size={48} />
                </div>
                <h2 className="text-3xl font-bold text-gray-900 mb-2">
                  Analysis Complete!
                </h2>
                <p className="text-gray-600">
                  Loading your results...
                </p>
              </div>
            ) : (
              <>
                {/* Title */}
                <div className="text-center mb-8">
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">
                    🔍 Analyzing Your Truck...
                  </h2>
                  <p className="text-sm text-gray-600">
                    Our AI is examining every detail
                  </p>
                </div>

                {/* Current Step Animation */}
                <div className="mb-8 text-center">
                  <div className="inline-flex items-center justify-center w-20 h-20 bg-orange-100 rounded-full mb-4 animate-bounce">
                    <span className="text-4xl">{currentStep.icon}</span>
                  </div>
                  <p className="text-lg font-semibold text-gray-800 min-h-[28px] transition-all duration-300">
                    {currentStep.message}
                  </p>
                </div>

                {/* Progress Bar */}
                <div className="mb-6">
                  <div className="flex justify-between text-xs text-gray-600 mb-2">
                    <span>Progress</span>
                    <span>{Math.round(progress)}%</span>
                  </div>
                  <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-orange-500 to-[#FF6B35] transition-all duration-500 ease-out relative"
                      style={{ width: `${progress}%` }}
                    >
                      <div className="absolute inset-0 bg-white/30 animate-pulse"></div>
                    </div>
                  </div>
                </div>

                {/* Step Indicators */}
                <div className="flex justify-center gap-2 mb-6">
                  {LOADING_STEPS.map((step, index) => (
                    <div
                      key={index}
                      className={`h-2 rounded-full transition-all duration-300 ${
                        index < currentStepIndex
                          ? 'w-8 bg-[#FF6B35]'
                          : index === currentStepIndex
                          ? 'w-12 bg-[#FF6B35] animate-pulse'
                          : 'w-2 bg-gray-300'
                      }`}
                    ></div>
                  ))}
                </div>

                {/* Taking Longer Message */}
                {takingLongerMessage && (
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-4 animate-in fade-in slide-in-from-top-2 duration-500">
                    <p className="text-sm text-yellow-800 text-center font-medium">
                      {takingLongerMessage}
                    </p>
                  </div>
                )}

                {/* Spinner */}
                <div className="flex justify-center">
                  <Loader2 className="text-[#FF6B35] animate-spin" size={32} />
                </div>

                {/* Time Elapsed */}
                <div className="text-center mt-4">
                  <p className="text-xs text-gray-500">
                    Elapsed time: {elapsedTime}s
                  </p>
                </div>
              </>
            )}
          </div>

          {/* Decorative elements */}
          <div className="absolute top-0 left-0 w-32 h-32 bg-orange-200 rounded-full -translate-x-16 -translate-y-16 opacity-20 animate-pulse"></div>
          <div className="absolute bottom-0 right-0 w-32 h-32 bg-blue-200 rounded-full translate-x-16 translate-y-16 opacity-20 animate-pulse delay-75"></div>
        </div>
      </div>
    </div>
  );
}
