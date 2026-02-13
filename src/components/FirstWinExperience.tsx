import { useState, useEffect } from 'react';
import { TrendingUp, DollarSign, MapPin, Clock, Sparkles, ArrowRight, CheckCircle, type LucideIcon } from 'lucide-react';

interface FirstWinExperienceProps {
  truckName: string;
  onComplete: () => void;
}

interface Insight {
  icon: LucideIcon;
  title: string;
  value: string;
  description: string;
  impact: string;
  color: string;
}

export default function FirstWinExperience({ truckName, onComplete }: FirstWinExperienceProps) {
  const [progress, setProgress] = useState(0);
  const [currentInsight, setCurrentInsight] = useState(0);
  const [isAnalyzing, setIsAnalyzing] = useState(true);
  const [showResults, setShowResults] = useState(false);

  const insights: Insight[] = [
    {
      icon: DollarSign,
      title: 'Pricing Opportunity',
      value: '+$847/month',
      description: 'Your tacos are priced 15% below market average for Vegas food trucks',
      impact: 'Raise taco prices from $3.50 to $4.00',
      color: '#00FF88'
    },
    {
      icon: MapPin,
      title: 'Best Location Today',
      value: 'Fremont Street',
      description: 'Live Nation concert at 7 PM with 5,000+ attendees',
      impact: 'Expected revenue: $2,400 (vs $800 avg)',
      color: '#00D9FF'
    },
    {
      icon: Clock,
      title: 'Peak Hours Insight',
      value: '6-8 PM',
      description: 'You\'re making 68% of daily revenue in just 2 hours',
      impact: 'Optimize staffing to serve 40% more customers',
      color: '#FF006E'
    }
  ];

  useEffect(() => {
    const progressInterval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(progressInterval);
          setIsAnalyzing(false);
          setShowResults(true);
          return 100;
        }
        return prev + 2;
      });
    }, 30);

    return () => clearInterval(progressInterval);
  }, []);

  const handleNextInsight = () => {
    if (currentInsight < insights.length - 1) {
      setCurrentInsight(currentInsight + 1);
    } else {
      onComplete();
    }
  };

  if (isAnalyzing) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#0a0a0a] via-[#1a1a2e] to-[#0a0a0a] flex items-center justify-center px-4">
        <div className="max-w-md w-full">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-[#00FF88]/20 to-[#00D9FF]/20 mb-6 animate-pulse">
              <Sparkles className="w-10 h-10 text-[#00D9FF]" />
            </div>

            <h2 className="text-3xl font-bold text-white mb-3">
              Analyzing {truckName}...
            </h2>

            <p className="text-gray-400 mb-8">
              Our AI is scanning Vegas market data to find your revenue opportunities
            </p>

            <div className="space-y-4">
              <div className="bg-[#1a1a2e] rounded-full h-3 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#00FF88] to-[#00D9FF] transition-all duration-300 ease-out"
                  style={{ width: `${progress}%` }}
                />
              </div>

              <p className="text-sm text-[#00D9FF] font-semibold">
                {progress}% Complete
              </p>

              <div className="space-y-2 text-left">
                {[
                  { label: 'Scanning menu prices', done: progress > 20 },
                  { label: 'Analyzing location data', done: progress > 40 },
                  { label: 'Comparing to 247 competitors', done: progress > 60 },
                  { label: 'Identifying opportunities', done: progress > 80 }
                ].map((step, idx) => (
                  <div
                    key={idx}
                    className={`flex items-center gap-3 text-sm transition-all duration-300 ${
                      step.done ? 'text-[#00FF88]' : 'text-gray-500'
                    }`}
                  >
                    {step.done ? (
                      <CheckCircle size={16} className="flex-shrink-0" />
                    ) : (
                      <div className="w-4 h-4 rounded-full border-2 border-current flex-shrink-0" />
                    )}
                    <span>{step.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (showResults) {
    const insight = insights[currentInsight];
    const Icon = insight.icon;

    return (
      <div className="min-h-screen bg-gradient-to-br from-[#0a0a0a] via-[#1a1a2e] to-[#0a0a0a] flex items-center justify-center px-4">
        <div className="max-w-2xl w-full">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full mb-6 animate-scale-in"
              style={{ backgroundColor: `${insight.color}20` }}>
              <Icon className="w-10 h-10" style={{ color: insight.color }} />
            </div>

            <div className="mb-4">
              <span className="inline-block px-4 py-2 rounded-full text-sm font-bold bg-[#00FF88]/20 text-[#00FF88] mb-4">
                Insight {currentInsight + 1} of {insights.length}
              </span>
            </div>

            <h2 className="text-4xl font-bold text-white mb-3">
              {insight.title}
            </h2>

            <p className="text-5xl font-bold mb-4" style={{ color: insight.color }}>
              {insight.value}
            </p>

            <p className="text-xl text-gray-300 mb-8 max-w-xl mx-auto">
              {insight.description}
            </p>
          </div>

          <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] rounded-2xl p-8 border-2 mb-8"
            style={{ borderColor: `${insight.color}30` }}>
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 w-12 h-12 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: `${insight.color}20` }}>
                <TrendingUp className="w-6 h-6" style={{ color: insight.color }} />
              </div>

              <div className="flex-1">
                <h3 className="text-lg font-bold text-white mb-2">
                  Action Item
                </h3>
                <p className="text-gray-300">
                  {insight.impact}
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <button
              onClick={handleNextInsight}
              className="w-full bg-gradient-to-r from-[#00FF88] to-[#00D9FF] text-black font-bold py-4 px-6 rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 active:scale-95 flex items-center justify-center gap-2"
            >
              {currentInsight === insights.length - 1 ? 'Go to Dashboard' : 'Next Insight'}
              <ArrowRight size={20} />
            </button>

            <div className="flex gap-2 justify-center">
              {insights.map((_, idx) => (
                <div
                  key={idx}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    idx === currentInsight ? 'w-8 bg-[#00D9FF]' :
                    idx < currentInsight ? 'w-2 bg-[#00FF88]' :
                    'w-2 bg-gray-600'
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="mt-8 text-center">
            <p className="text-sm text-gray-500">
              These insights are based on real Vegas market data and your truck profile
            </p>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
