import { useState } from 'react';
import { X, ArrowRight, CheckCircle, Sparkles, TrendingUp, MapPin, type LucideIcon } from 'lucide-react';

interface TutorialStep {
  id: string;
  title: string;
  description: string;
  icon: LucideIcon;
  position: { top?: string; bottom?: string; left?: string; right?: string };
  action?: string;
}

interface InteractiveTutorialProps {
  onComplete: () => void;
  onSkip: () => void;
}

export default function InteractiveTutorial({ onComplete, onSkip }: InteractiveTutorialProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [isVisible, setIsVisible] = useState(true);

  const steps: TutorialStep[] = [
    {
      id: 'welcome',
      title: 'Welcome to ON1ON.Live!',
      description: 'Your AI-powered revenue advisor is ready to help you make $5,000+ more per month. Let me show you around in 30 seconds.',
      icon: Sparkles,
      position: { top: '50%', left: '50%' },
      action: 'Show Me Around'
    },
    {
      id: 'revenue-analysis',
      title: 'Revenue Analysis Dashboard',
      description: 'See real-time insights about your menu pricing, peak hours, and revenue opportunities. Our AI analyzes Vegas market data 24/7.',
      icon: TrendingUp,
      position: { top: '20%', right: '10%' },
      action: 'Next'
    },
    {
      id: 'location-optimizer',
      title: 'Location Optimizer',
      description: 'Find the best spots to park based on events, foot traffic, and competition. Never guess where to go again.',
      icon: MapPin,
      position: { bottom: '20%', left: '10%' },
      action: 'Get Started'
    }
  ];

  const currentStepData = steps[currentStep];

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      handleComplete();
    }
  };

  const handleComplete = () => {
    setIsVisible(false);
    setTimeout(() => {
      localStorage.setItem('tutorial_completed', 'true');
      onComplete();
    }, 300);
  };

  const handleSkip = () => {
    setIsVisible(false);
    setTimeout(() => {
      localStorage.setItem('tutorial_completed', 'true');
      onSkip();
    }, 300);
  };

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in">
      <div
        className="relative bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] rounded-2xl shadow-2xl border-2 border-[#00D9FF]/30 p-8 max-w-md w-full mx-4 animate-scale-in"
        style={{
          animation: 'slideIn 0.3s ease-out'
        }}
      >
        <button
          onClick={handleSkip}
          className="absolute top-4 right-4 text-gray-400 hover:text-white transition p-2 rounded-lg hover:bg-white/5"
          aria-label="Skip tutorial"
        >
          <X size={20} />
        </button>

        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-[#00FF88]/20 to-[#00D9FF]/20 mb-4">
            <currentStepData.icon className="w-8 h-8 text-[#00D9FF]" />
          </div>

          <h2 className="text-2xl font-bold text-white mb-2">
            {currentStepData.title}
          </h2>

          <p className="text-gray-300 text-base leading-relaxed">
            {currentStepData.description}
          </p>
        </div>

        <div className="mb-6">
          <div className="flex gap-2 justify-center">
            {steps.map((_, index) => (
              <div
                key={index}
                className={`h-2 rounded-full transition-all duration-300 ${
                  index === currentStep
                    ? 'w-8 bg-gradient-to-r from-[#00FF88] to-[#00D9FF]'
                    : index < currentStep
                    ? 'w-2 bg-[#00FF88]'
                    : 'w-2 bg-gray-600'
                }`}
              />
            ))}
          </div>
        </div>

        <div className="space-y-3">
          <button
            onClick={handleNext}
            className="w-full bg-gradient-to-r from-[#00FF88] to-[#00D9FF] text-black font-bold py-4 px-6 rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 active:scale-95 flex items-center justify-center gap-2"
          >
            {currentStepData.action}
            {currentStep === steps.length - 1 ? (
              <CheckCircle size={20} />
            ) : (
              <ArrowRight size={20} />
            )}
          </button>

          <button
            onClick={handleSkip}
            className="w-full text-gray-400 hover:text-white transition py-2 text-sm"
          >
            Skip tutorial
          </button>
        </div>

        <div className="mt-6 pt-6 border-t border-gray-700">
          <p className="text-xs text-center text-gray-500">
            Step {currentStep + 1} of {steps.length}
          </p>
        </div>
      </div>
    </div>
  );
}
