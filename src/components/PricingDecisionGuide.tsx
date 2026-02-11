import { useState } from 'react';
import { ChevronRight, Sparkles, Zap, Crown, Check } from 'lucide-react';

interface Question {
  id: string;
  question: string;
  options: {
    text: string;
    value: number;
  }[];
}

const questions: Question[] = [
  {
    id: 'revenue',
    question: 'What is your current monthly revenue?',
    options: [
      { text: 'Under $8,000', value: 1 },
      { text: '$8,000 - $15,000', value: 2 },
      { text: '$15,000 - $30,000', value: 3 },
      { text: 'Over $30,000', value: 4 },
    ],
  },
  {
    id: 'events',
    question: 'How many events do you do per month?',
    options: [
      { text: '1-4 events', value: 1 },
      { text: '5-8 events', value: 2 },
      { text: '9-15 events', value: 3 },
      { text: '16+ events', value: 4 },
    ],
  },
  {
    id: 'time',
    question: 'How much time do you spend on manual admin tasks?',
    options: [
      { text: 'Less than 10 hours/month', value: 1 },
      { text: '10-20 hours/month', value: 2 },
      { text: '20-40 hours/month', value: 3 },
      { text: 'More than 40 hours/month', value: 4 },
    ],
  },
  {
    id: 'growth',
    question: 'What is your growth goal?',
    options: [
      { text: 'Steady income, less stress', value: 1 },
      { text: 'Grow 20-30% this year', value: 2 },
      { text: 'Aggressive growth 50%+', value: 3 },
      { text: 'Scale to multiple trucks', value: 4 },
    ],
  },
];

export default function PricingDecisionGuide() {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [showResult, setShowResult] = useState(false);

  const handleAnswer = (value: number) => {
    const newAnswers = [...answers, value];
    setAnswers(newAnswers);

    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      setShowResult(true);
    }
  };

  const restart = () => {
    setCurrentQuestion(0);
    setAnswers([]);
    setShowResult(false);
  };

  const totalScore = answers.reduce((sum, val) => sum + val, 0);
  const maxScore = questions.length * 4;

  const getRecommendation = () => {
    const percentage = (totalScore / maxScore) * 100;

    if (percentage <= 35) {
      return {
        tier: 'Starter',
        price: '$47',
        icon: <Sparkles size={40} />,
        color: 'from-[#00D9FF] to-[#00FF88]',
        reasons: [
          'Perfect entry point for your current revenue level',
          'Test the system part-time without major commitment',
          'You will see immediate ROI without overwhelming features',
          'Build momentum and upgrade as you grow',
        ],
        expectedROI: '3.2x',
        monthlyGain: '$150',
      };
    } else if (percentage <= 70) {
      return {
        tier: 'Pro',
        price: '$147',
        icon: <Zap size={40} />,
        color: 'from-[#FFD700] to-[#FF8C00]',
        reasons: [
          'Your revenue level justifies advanced features',
          'Full-time operations with daily optimization',
          'Waste reduction and better location intelligence',
          'Weekly insights keep you ahead of competition',
        ],
        expectedROI: '6.5x',
        monthlyGain: '$950',
      };
    } else {
      return {
        tier: 'Autopilot',
        price: '$697',
        icon: <Crown size={40} />,
        color: 'from-[#FF006E] to-[#8B5CF6]',
        reasons: [
          'Your volume demands AI automation',
          'Let the system run your business',
          'Save 40+ hours while making more revenue',
          'Premium tier for high-volume operators',
        ],
        expectedROI: '9.0x',
        monthlyGain: '$6,300',
      };
    }
  };

  const recommendation = showResult ? getRecommendation() : null;

  return (
    <section className="relative bg-gradient-to-b from-[#0a0a0a] via-[#1a1a2e] to-[#0a0a0a] py-20 px-4">
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0" style={{
          backgroundImage: `radial-gradient(circle at 2px 2px, rgba(0, 217, 255, 0.3) 1px, transparent 0)`,
          backgroundSize: '40px 40px'
        }}></div>
      </div>

      <div className="relative max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-4xl sm:text-5xl font-black text-white mb-4">
            Find Your <span className="text-[#00FF88]">Perfect Plan</span>
          </h2>
          <p className="text-xl text-gray-300">
            Answer 4 quick questions to see which tier is right for you
          </p>
        </div>

        {!showResult ? (
          <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] border-2 border-[#00D9FF] rounded-2xl p-8 shadow-[0_0_40px_rgba(0,217,255,0.2)]">
            <div className="mb-8">
              <div className="flex justify-between items-center mb-4">
                <span className="text-gray-400 text-sm">Question {currentQuestion + 1} of {questions.length}</span>
                <span className="text-[#00FF88] text-sm font-semibold">{Math.round(((currentQuestion) / questions.length) * 100)}% Complete</span>
              </div>
              <div className="w-full bg-gray-700 rounded-full h-2">
                <div
                  className="bg-gradient-to-r from-[#00D9FF] to-[#00FF88] h-2 rounded-full transition-all duration-300"
                  style={{ width: `${((currentQuestion) / questions.length) * 100}%` }}
                ></div>
              </div>
            </div>

            <h3 className="text-2xl font-black text-white mb-8">
              {questions[currentQuestion].question}
            </h3>

            <div className="space-y-4">
              {questions[currentQuestion].options.map((option, index) => (
                <button
                  key={index}
                  onClick={() => handleAnswer(option.value)}
                  className="w-full bg-[#0a0a0a]/50 border border-[#00D9FF]/30 rounded-xl p-6 text-left hover:border-[#00FF88] hover:bg-[#00FF88]/5 transition-all duration-300 group"
                >
                  <div className="flex justify-between items-center">
                    <span className="text-white text-lg font-semibold group-hover:text-[#00FF88] transition-colors">
                      {option.text}
                    </span>
                    <ChevronRight className="text-gray-500 group-hover:text-[#00FF88] transition-colors" size={24} />
                  </div>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] border-2 border-[#FFD700] rounded-2xl p-8 shadow-[0_0_60px_rgba(255,215,0,0.3)]">
            <div className="text-center mb-8">
              <div className={`inline-block text-[#FFD700] mb-4`}>
                {recommendation?.icon}
              </div>
              <h3 className="text-4xl font-black text-white mb-2">
                We Recommend: <span className="text-[#00FF88]">{recommendation?.tier}</span>
              </h3>
              <p className="text-3xl font-black bg-gradient-to-r from-[#00D9FF] to-[#00FF88] bg-clip-text text-transparent">
                {recommendation?.price}/month
              </p>
            </div>

            <div className="bg-[#0a0a0a]/50 rounded-xl p-6 mb-6">
              <h4 className="text-xl font-bold text-white mb-4">Why This Tier Is Perfect For You:</h4>
              <ul className="space-y-3">
                {recommendation?.reasons.map((reason, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <div className="mt-1 p-0.5 rounded-full bg-gradient-to-r from-[#00FF88] to-[#00D9FF]">
                      <Check size={14} className="text-black" />
                    </div>
                    <span className="text-gray-300">{reason}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="grid md:grid-cols-2 gap-4 mb-6">
              <div className="bg-gradient-to-br from-[#00FF88]/20 to-[#00D9FF]/20 rounded-xl p-6 border border-[#00FF88]/30">
                <div className="text-gray-300 text-sm mb-1">Expected ROI</div>
                <div className="text-[#00FF88] text-3xl font-black">{recommendation?.expectedROI}</div>
              </div>
              <div className="bg-gradient-to-br from-[#FFD700]/20 to-[#FF8C00]/20 rounded-xl p-6 border border-[#FFD700]/30">
                <div className="text-gray-300 text-sm mb-1">Monthly Gain</div>
                <div className="text-[#FFD700] text-3xl font-black">{recommendation?.monthlyGain}</div>
              </div>
            </div>

            <div className="flex gap-4">
              <button
                onClick={restart}
                className="flex-1 bg-gray-700 hover:bg-gray-600 text-white font-bold py-4 px-6 rounded-xl transition-all duration-300"
              >
                Start Over
              </button>
              <a
                href="#pricing"
                className="flex-1 bg-gradient-to-r from-[#00FF88] to-[#00D9FF] text-black font-bold py-4 px-6 rounded-xl text-center transition-all duration-300 hover:shadow-[0_0_30px_rgba(0,255,136,0.5)]"
              >
                View {recommendation?.tier} Plan
              </a>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
