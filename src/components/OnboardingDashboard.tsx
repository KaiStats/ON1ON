import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, TrendingUp, Target, CheckCircle, ArrowRight } from 'lucide-react';

interface OnboardingDashboardProps {
  userName: string;
  onStartUpload?: () => void;
  onConnectData?: () => void;
  onSetGoals?: () => void;
  onSkip?: () => void;
}

export default function OnboardingDashboard({
  userName,
  onStartUpload,
  onConnectData,
  onSetGoals,
  onSkip
}: OnboardingDashboardProps) {
  const navigate = useNavigate();
  const [completedSteps, setCompletedSteps] = useState<Set<number>>(new Set());

  const handleStepComplete = (stepNumber: number) => {
    setCompletedSteps(prev => new Set(prev).add(stepNumber));
  };

  const steps = [
    {
      number: 1,
      icon: Upload,
      title: 'Upload Your Menu Photos',
      description: 'Take 3 quick photos: menu board, truck exterior, and interior setup',
      action: 'Start Upload',
      onClick: () => {
        handleStepComplete(1);
        if (onStartUpload) onStartUpload();
        else navigate('/my-reports');
      }
    },
    {
      number: 2,
      icon: TrendingUp,
      title: 'Connect Your Sales Data',
      description: 'Link your POS system or upload last month\'s revenue data',
      action: 'Connect Data',
      onClick: () => {
        handleStepComplete(2);
        if (onConnectData) onConnectData();
        else navigate('/my-reports');
      }
    },
    {
      number: 3,
      icon: Target,
      title: 'Set Your Goals',
      description: 'Tell us your revenue targets and operating schedule',
      action: 'Set Goals',
      onClick: () => {
        handleStepComplete(3);
        if (onSetGoals) onSetGoals();
        else navigate('/settings');
      }
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0a0a] via-[#1a1a2e] to-[#0a0a0a]">
      <div className="max-w-5xl mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
            Welcome to ON1ON, {userName}! 👋
          </h1>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto">
            Let's get you set up in 3 quick steps so your AI advisor can start finding revenue opportunities
          </p>
        </div>

        <div className="space-y-8 mb-12">
          {steps.map((step) => {
            const Icon = step.icon;
            const isCompleted = completedSteps.has(step.number);

            return (
              <div
                key={step.number}
                className={`bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] rounded-2xl p-8 border-2 transition-all duration-300 ${
                  isCompleted
                    ? 'border-[#00FF88] shadow-[0_0_30px_rgba(0,255,136,0.3)]'
                    : 'border-[#00D9FF]/30 hover:border-[#00D9FF]/60'
                }`}
              >
                <div className="flex items-start gap-6">
                  <div className={`flex-shrink-0 w-16 h-16 rounded-xl flex items-center justify-center ${
                    isCompleted
                      ? 'bg-[#00FF88] text-black'
                      : 'bg-gradient-to-br from-[#00FF88]/20 to-[#00D9FF]/20 text-[#00D9FF]'
                  }`}>
                    {isCompleted ? (
                      <CheckCircle size={32} />
                    ) : (
                      <Icon size={32} />
                    )}
                  </div>

                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <span className={`text-sm font-bold px-3 py-1 rounded-full ${
                        isCompleted
                          ? 'bg-[#00FF88]/20 text-[#00FF88]'
                          : 'bg-[#00D9FF]/20 text-[#00D9FF]'
                      }`}>
                        Step {step.number}
                      </span>
                      {isCompleted && (
                        <span className="text-sm text-[#00FF88] font-semibold">
                          ✓ Completed
                        </span>
                      )}
                    </div>

                    <h3 className="text-2xl font-bold text-white mb-2">
                      {step.title}
                    </h3>

                    <p className="text-gray-400 mb-6">
                      {step.description}
                    </p>

                    <button
                      onClick={step.onClick}
                      disabled={isCompleted}
                      className={`flex items-center gap-2 px-6 py-3 rounded-lg font-bold transition-all duration-300 min-h-[48px] ${
                        isCompleted
                          ? 'bg-gray-700 text-gray-400 cursor-not-allowed'
                          : 'bg-gradient-to-r from-[#00FF88] to-[#00D9FF] text-black hover:shadow-[0_0_20px_rgba(0,255,136,0.5)] active:scale-95'
                      }`}
                    >
                      {isCompleted ? 'Completed' : step.action}
                      {!isCompleted && <ArrowRight size={20} />}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="bg-gradient-to-br from-[#00FF88]/10 via-[#00D9FF]/10 to-[#FF006E]/10 rounded-2xl p-8 border-2 border-[#00FF88]/30 text-center">
          <h3 className="text-2xl font-bold text-white mb-4">
            What Happens Next?
          </h3>
          <p className="text-gray-300 mb-6 max-w-2xl mx-auto">
            Once you complete these steps, our AI will analyze your business and start identifying revenue opportunities.
            You'll see personalized recommendations, pricing insights, and location optimization suggestions in your dashboard.
          </p>
          <div className="grid sm:grid-cols-3 gap-4 max-w-3xl mx-auto text-left">
            <div className="bg-[#0a0a0a]/50 rounded-lg p-4">
              <div className="text-3xl mb-2">📊</div>
              <div className="text-sm font-semibold text-white mb-1">Revenue Analysis</div>
              <div className="text-xs text-gray-400">Identify pricing gaps and opportunities</div>
            </div>
            <div className="bg-[#0a0a0a]/50 rounded-lg p-4">
              <div className="text-3xl mb-2">📍</div>
              <div className="text-sm font-semibold text-white mb-1">Location Insights</div>
              <div className="text-xs text-gray-400">Find the most profitable spots</div>
            </div>
            <div className="bg-[#0a0a0a]/50 rounded-lg p-4">
              <div className="text-3xl mb-2">🎯</div>
              <div className="text-sm font-semibold text-white mb-1">Action Items</div>
              <div className="text-xs text-gray-400">Get specific steps to increase revenue</div>
            </div>
          </div>
        </div>

        <div className="mt-8 text-center space-y-4">
          {onSkip && (
            <button
              onClick={onSkip}
              className="w-full max-w-md mx-auto block px-6 py-3 text-gray-400 hover:text-white border border-gray-600 hover:border-[#00D9FF]/50 rounded-lg transition-all duration-300"
            >
              Skip Setup - Go to Dashboard
            </button>
          )}
          <p className="text-gray-500 text-sm">
            Need help? <a href={`tel:${import.meta.env.VITE_SUPPORT_PHONE}`} className="text-[#00D9FF] hover:underline">Call us at 725-273-1842</a> or use the chat widget
          </p>
        </div>
      </div>
    </div>
  );
}
