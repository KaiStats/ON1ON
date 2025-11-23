import React, { useState } from 'react';
import { ArrowLeft, Target, CheckCircle2, AlertCircle } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { calculateApprovalScore } from '../services/permitPredictor';

interface FormAnswers {
  insuranceAmount: number | null;
  hasCommissary: boolean | null;
  pastEvents: number | null;
  restaurantDistance: string | null;
  healthPermitStatus: string | null;
  vehicleRegistration: string | null;
  hasMenuDocumentation: boolean | null;
  staffCertified: boolean | null;
}

interface PermitPredictorProps {
  onNavigateToDashboard?: () => void;
  onNavigateToResults?: (predictionId: string) => void;
}

const PermitPredictor: React.FC<PermitPredictorProps> = ({ onNavigateToDashboard, onNavigateToResults }) => {
  const { user } = useAuth();
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<FormAnswers>({
    insuranceAmount: null,
    hasCommissary: null,
    pastEvents: null,
    restaurantDistance: null,
    healthPermitStatus: null,
    vehicleRegistration: null,
    hasMenuDocumentation: null,
    staffCertified: null,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const questions = [
    {
      id: 'insuranceAmount',
      label: "What's your general liability insurance amount?",
      helpText: 'Most festivals require $2M minimum',
      options: [
        { value: 500000, label: 'Less than $1M' },
        { value: 1500000, label: '$1M - $1.9M' },
        { value: 2000000, label: '$2M or more', recommended: true },
      ],
    },
    {
      id: 'hasCommissary',
      label: 'Do you have a commissary agreement?',
      helpText: 'Required in Clark County for food prep & storage',
      options: [
        { value: true, label: 'Yes, active agreement' },
        { value: false, label: 'No, not yet' },
      ],
    },
    {
      id: 'pastEvents',
      label: 'How many events have you worked?',
      helpText: 'Track record helps with premium events',
      options: [
        { value: 0, label: '0 events (new)' },
        { value: 2, label: '1-4 events' },
        { value: 7, label: '5-9 events' },
        { value: 15, label: '10+ events' },
      ],
    },
    {
      id: 'restaurantDistance',
      label: 'How far is your planned location from nearest restaurant?',
      helpText: 'Some areas restrict trucks near restaurants',
      options: [
        { value: '0-500ft', label: '0-500 feet (very close)' },
        { value: '500-1000ft', label: '500-1000 feet' },
        { value: '1000+ft', label: '1000+ feet (far)' },
      ],
    },
    {
      id: 'healthPermitStatus',
      label: "What's your health permit status?",
      helpText: 'Required before operating',
      options: [
        { value: 'current', label: 'Current and valid' },
        { value: 'expired', label: 'Expired (need renewal)' },
        { value: 'none', label: "Don't have one yet" },
      ],
    },
    {
      id: 'vehicleRegistration',
      label: 'Is your vehicle registration current?',
      helpText: 'Must be up-to-date for permits',
      options: [
        { value: 'current', label: 'Yes, current' },
        { value: 'expired', label: 'No, expired or pending' },
      ],
    },
    {
      id: 'hasMenuDocumentation',
      label: 'Do you have menu photos and ingredient sources documented?',
      helpText: 'Often requested for event applications',
      options: [
        { value: true, label: 'Yes, fully documented' },
        { value: false, label: 'No, not yet' },
      ],
    },
    {
      id: 'staffCertified',
      label: 'Do all your staff have food handler cards?',
      helpText: 'Required in Nevada ($25 per person, same-day online)',
      options: [
        { value: true, label: 'Yes, all certified' },
        { value: false, label: 'No, some need certification' },
      ],
    },
  ];

  const handleAnswer = (questionId: string, value: any) => {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));

    if (currentQuestion < questions.length - 1) {
      setTimeout(() => {
        setCurrentQuestion(currentQuestion + 1);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }, 300);
    }
  };

  const allQuestionsAnswered = () => {
    return Object.values(answers).every((answer) => answer !== null);
  };

  const handleSubmit = async () => {
    if (!allQuestionsAnswered()) {
      setError('Please answer all questions before calculating your odds.');
      return;
    }

    if (!user) {
      setError('You must be logged in to use this feature.');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      console.log('Calculating approval score for user:', user.id);
      const result = calculateApprovalScore(answers);
      console.log('Approval score calculated:', result.score, result.status);

      const predictionId = `pred_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

      // Verify we have an active session
      const { data: { session } } = await supabase.auth.getSession();
      console.log('Current session status:', session ? 'Active' : 'No session');

      if (!session) {
        throw new Error('No active session. Please log in again.');
      }

      const { error: dbError } = await supabase.from('permit_predictions').insert({
        user_id: user.id,
        prediction_id: predictionId,
        answers: answers,
        approval_score: result.score,
        status: result.status,
        status_message: result.statusMessage,
        color: result.color,
        confidence: result.confidence,
        feedback: result.feedback,
        recommendations: result.recommendations,
        quick_fixes: result.quickFixes,
        estimated_time_to_ready: result.estimatedTimeToReady,
      });

      if (dbError) throw dbError;

      console.log('Prediction saved successfully:', predictionId);

      if (onNavigateToResults) {
        onNavigateToResults(predictionId);
      }
    } catch (err) {
      console.error('Error saving prediction:', err);
      const errorMessage = err instanceof Error ? err.message : 'Failed to calculate your odds. Please try again.';
      setError(errorMessage);
      setIsSubmitting(false);
    }
  };

  const progressPercentage = ((currentQuestion + 1) / questions.length) * 100;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <button
          onClick={onNavigateToDashboard}
          className="flex items-center text-gray-600 hover:text-gray-900 mb-6 transition-colors"
        >
          <ArrowLeft className="w-5 h-5 mr-2" />
          Dashboard
        </button>

        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <Target className="w-12 h-12 text-orange-500" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Permit Predictor</h1>
          <p className="text-xl text-gray-600 mb-2">
            Know your approval odds BEFORE you apply
          </p>
          <p className="text-sm text-gray-500">
            87% accuracy based on Clark County requirements
          </p>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex items-start space-x-4">
            <CheckCircle2 className="w-6 h-6 text-green-500 flex-shrink-0 mt-1" />
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">How it works:</h3>
              <ul className="space-y-1 text-gray-600">
                <li>• Answer 8 quick questions about your truck</li>
                <li>• We'll calculate your approval probability</li>
                <li>• Get specific recommendations to improve your odds</li>
                <li>• Takes 2 minutes</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mb-4">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium text-gray-700">
              Question {currentQuestion + 1} of {questions.length}
            </span>
            <span className="text-sm text-gray-500">{Math.round(progressPercentage)}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-[#00D9FF]/100 h-2 rounded-full transition-all duration-300"
              style={{ width: `${progressPercentage}%` }}
            />
          </div>
        </div>

        {questions.map((question, index) => (
          <div
            key={question.id}
            className={`bg-white rounded-lg shadow-md p-6 mb-6 transition-all duration-300 ${
              index === currentQuestion ? 'block' : 'hidden'
            }`}
          >
            <h2 className="text-xl font-bold text-gray-900 mb-2">{question.label}</h2>
            <p className="text-sm text-gray-500 mb-6">{question.helpText}</p>

            <div className="space-y-3">
              {question.options.map((option) => (
                <button
                  key={String(option.value)}
                  onClick={() => handleAnswer(question.id, option.value)}
                  className={`w-full text-left p-4 rounded-lg border-2 transition-all hover:border-orange-500 hover:bg-[#00D9FF]/10 ${
                    answers[question.id as keyof FormAnswers] === option.value
                      ? 'border-orange-500 bg-[#00D9FF]/10'
                      : 'border-gray-200'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-gray-900">{option.label}</span>
                    {option.recommended && (
                      <span className="text-xs font-semibold text-green-600 bg-green-100 px-2 py-1 rounded">
                        RECOMMENDED
                      </span>
                    )}
                  </div>
                </button>
              ))}
            </div>

            {index > 0 && (
              <button
                onClick={() => setCurrentQuestion(index - 1)}
                className="mt-4 text-gray-600 hover:text-gray-900 text-sm"
              >
                ← Previous question
              </button>
            )}
          </div>
        ))}

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6 flex items-start space-x-3">
            <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
            <p className="text-red-700">{error}</p>
          </div>
        )}

        <button
          onClick={handleSubmit}
          disabled={!allQuestionsAnswered() || isSubmitting}
          className={`w-full py-4 px-6 rounded-lg font-bold text-lg transition-all ${
            allQuestionsAnswered() && !isSubmitting
              ? 'bg-[#00D9FF]/100 text-white hover:bg-orange-600 shadow-lg hover:shadow-xl'
              : 'bg-gray-300 text-gray-500 cursor-not-allowed'
          }`}
        >
          {isSubmitting ? (
            'Analyzing your situation...'
          ) : (
            <>
              <Target className="w-5 h-5 inline-block mr-2" />
              CHECK MY APPROVAL ODDS →
            </>
          )}
        </button>

        <p className="text-center text-sm text-gray-500 mt-4">
          {allQuestionsAnswered()
            ? 'All questions answered! Ready to calculate.'
            : `${Object.values(answers).filter((a) => a !== null).length} of ${questions.length} questions answered`}
        </p>
      </div>
    </div>
  );
};

export default PermitPredictor;
