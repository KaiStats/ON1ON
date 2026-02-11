import { useState, memo } from 'react';
import { MessageSquare, Bug, X, Send, Star } from 'lucide-react';
import { betaTracking, updateBetaTesterSatisfaction } from '../lib/betaTracking';
import { toastSuccess, toastError } from '../lib/toastUtils';
import Modal from './Modal';

function BetaFeedbackWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [showBugModal, setShowBugModal] = useState(false);
  const [showSatisfactionModal, setShowSatisfactionModal] = useState(false);

  const [feedbackForm, setFeedbackForm] = useState({
    type: 'general' as 'feature_request' | 'improvement' | 'praise' | 'complaint' | 'general',
    title: '',
    description: '',
    category: '',
  });

  const [bugForm, setBugForm] = useState({
    title: '',
    description: '',
    severity: 'medium' as 'low' | 'medium' | 'high' | 'critical',
    stepsToReproduce: '',
    expectedBehavior: '',
    actualBehavior: '',
  });

  const [satisfaction, setSatisfaction] = useState({
    score: 5,
    wouldRecommend: true,
  });

  const [submitting, setSubmitting] = useState(false);

  const handleSubmitFeedback = async () => {
    if (!feedbackForm.title || !feedbackForm.description) {
      toastError('Please fill in title and description');
      return;
    }

    setSubmitting(true);

    try {
      const success = await betaTracking.submitFeedback({
        feedbackType: feedbackForm.type,
        title: feedbackForm.title,
        description: feedbackForm.description,
        category: feedbackForm.category,
      });

      if (success) {
        toastSuccess('Thank you for your feedback!');
        setFeedbackForm({ type: 'general', title: '', description: '', category: '' });
        setShowFeedbackModal(false);
        setIsOpen(false);
      } else {
        toastError('Failed to submit feedback');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmitBug = async () => {
    if (!bugForm.title || !bugForm.description) {
      toastError('Please fill in title and description');
      return;
    }

    setSubmitting(true);

    try {
      const success = await betaTracking.trackBugReport({
        title: bugForm.title,
        description: bugForm.description,
        severity: bugForm.severity,
        stepsToReproduce: bugForm.stepsToReproduce ? bugForm.stepsToReproduce.split('\n').filter(s => s.trim()) : [],
        expectedBehavior: bugForm.expectedBehavior,
        actualBehavior: bugForm.actualBehavior,
      });

      if (success) {
        toastSuccess('Bug report submitted. Thank you!');
        setBugForm({
          title: '',
          description: '',
          severity: 'medium',
          stepsToReproduce: '',
          expectedBehavior: '',
          actualBehavior: '',
        });
        setShowBugModal(false);
        setIsOpen(false);
      } else {
        toastError('Failed to submit bug report');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmitSatisfaction = async () => {
    setSubmitting(true);

    try {
      const success = await updateBetaTesterSatisfaction(
        satisfaction.score,
        satisfaction.wouldRecommend
      );

      if (success) {
        toastSuccess('Thank you for rating your experience!');
        setShowSatisfactionModal(false);
        setIsOpen(false);
      } else {
        toastError('Failed to save rating');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {/* Floating Action Button */}
      <div className="fixed bottom-6 right-6 z-50">
        {!isOpen && (
          <button
            onClick={() => setIsOpen(true)}
            className="bg-gradient-to-r from-[#00FF88] to-[#00D9FF] text-black p-4 rounded-full shadow-lg hover:shadow-[0_0_30px_rgba(0,255,136,0.5)] transition-all transform hover:scale-110 active:scale-95"
            aria-label="Beta Feedback"
          >
            <MessageSquare size={24} />
          </button>
        )}

        {isOpen && (
          <div className="bg-[#1a1a2e] border-2 border-[#00D9FF] rounded-2xl shadow-2xl p-4 min-w-[280px]">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-white font-bold flex items-center gap-2">
                <Star size={18} className="text-[#FFD60A]" />
                Beta Feedback
              </h3>
              <button
                onClick={() => setIsOpen(false)}
                className="text-gray-400 hover:text-white transition"
                aria-label="Close feedback widget"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-2">
              <button
                onClick={() => {
                  setShowFeedbackModal(true);
                  setIsOpen(false);
                }}
                className="w-full bg-[#0a0a0a] hover:bg-[#00D9FF]/20 border border-[#00D9FF]/30 hover:border-[#00D9FF] text-white px-4 py-3 rounded-lg transition flex items-center gap-3"
              >
                <MessageSquare size={18} />
                <span className="text-sm font-semibold">Share Feedback</span>
              </button>

              <button
                onClick={() => {
                  setShowBugModal(true);
                  setIsOpen(false);
                }}
                className="w-full bg-[#0a0a0a] hover:bg-red-500/20 border border-red-500/30 hover:border-red-500 text-white px-4 py-3 rounded-lg transition flex items-center gap-3"
              >
                <Bug size={18} />
                <span className="text-sm font-semibold">Report Bug</span>
              </button>

              <button
                onClick={() => {
                  setShowSatisfactionModal(true);
                  setIsOpen(false);
                }}
                className="w-full bg-[#0a0a0a] hover:bg-[#FFD60A]/20 border border-[#FFD60A]/30 hover:border-[#FFD60A] text-white px-4 py-3 rounded-lg transition flex items-center gap-3"
              >
                <Star size={18} />
                <span className="text-sm font-semibold">Rate Experience</span>
              </button>
            </div>

            <div className="mt-4 pt-4 border-t border-gray-700">
              <p className="text-xs text-gray-400 text-center">
                Help us improve ON1ON!
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Feedback Modal */}
      {showFeedbackModal && (
        <Modal
          isOpen={true}
          onClose={() => setShowFeedbackModal(false)}
          title="Share Your Feedback"
        >
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-white mb-2">
                Feedback Type
              </label>
              <select
                value={feedbackForm.type}
                onChange={(e) => setFeedbackForm({ ...feedbackForm, type: e.target.value as any })}
                className="w-full bg-[#0a0a0a] border border-gray-700 rounded-lg px-4 py-3 text-white focus:border-[#00D9FF] focus:outline-none"
              >
                <option value="general">General</option>
                <option value="feature_request">Feature Request</option>
                <option value="improvement">Improvement</option>
                <option value="praise">Praise</option>
                <option value="complaint">Complaint</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-white mb-2">
                Title
              </label>
              <input
                type="text"
                value={feedbackForm.title}
                onChange={(e) => setFeedbackForm({ ...feedbackForm, title: e.target.value })}
                placeholder="Brief summary"
                className="w-full bg-[#0a0a0a] border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:border-[#00D9FF] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-white mb-2">
                Description
              </label>
              <textarea
                value={feedbackForm.description}
                onChange={(e) => setFeedbackForm({ ...feedbackForm, description: e.target.value })}
                placeholder="Tell us more..."
                rows={4}
                className="w-full bg-[#0a0a0a] border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:border-[#00D9FF] focus:outline-none resize-none"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-white mb-2">
                Category (Optional)
              </label>
              <input
                type="text"
                value={feedbackForm.category}
                onChange={(e) => setFeedbackForm({ ...feedbackForm, category: e.target.value })}
                placeholder="e.g., Dashboard, Pricing, etc."
                className="w-full bg-[#0a0a0a] border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:border-[#00D9FF] focus:outline-none"
              />
            </div>

            <button
              onClick={handleSubmitFeedback}
              disabled={submitting}
              className="w-full bg-gradient-to-r from-[#00FF88] to-[#00D9FF] text-black py-3 px-6 rounded-lg font-bold hover:shadow-[0_0_30px_rgba(0,255,136,0.5)] transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              <Send size={18} />
              {submitting ? 'Submitting...' : 'Submit Feedback'}
            </button>
          </div>
        </Modal>
      )}

      {/* Bug Report Modal */}
      {showBugModal && (
        <Modal
          isOpen={true}
          onClose={() => setShowBugModal(false)}
          title="Report a Bug"
        >
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-white mb-2">
                Bug Title
              </label>
              <input
                type="text"
                value={bugForm.title}
                onChange={(e) => setBugForm({ ...bugForm, title: e.target.value })}
                placeholder="Brief description of the bug"
                className="w-full bg-[#0a0a0a] border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:border-red-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-white mb-2">
                Severity
              </label>
              <select
                value={bugForm.severity}
                onChange={(e) => setBugForm({ ...bugForm, severity: e.target.value as any })}
                className="w-full bg-[#0a0a0a] border border-gray-700 rounded-lg px-4 py-3 text-white focus:border-red-500 focus:outline-none"
              >
                <option value="low">Low - Minor issue</option>
                <option value="medium">Medium - Affects functionality</option>
                <option value="high">High - Major issue</option>
                <option value="critical">Critical - App broken</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-white mb-2">
                Description
              </label>
              <textarea
                value={bugForm.description}
                onChange={(e) => setBugForm({ ...bugForm, description: e.target.value })}
                placeholder="What happened?"
                rows={3}
                className="w-full bg-[#0a0a0a] border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:border-red-500 focus:outline-none resize-none"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-white mb-2">
                Steps to Reproduce (Optional)
              </label>
              <textarea
                value={bugForm.stepsToReproduce}
                onChange={(e) => setBugForm({ ...bugForm, stepsToReproduce: e.target.value })}
                placeholder="1. Go to...\n2. Click on...\n3. See error..."
                rows={3}
                className="w-full bg-[#0a0a0a] border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:border-red-500 focus:outline-none resize-none"
              />
            </div>

            <button
              onClick={handleSubmitBug}
              disabled={submitting}
              className="w-full bg-gradient-to-r from-red-500 to-orange-500 text-white py-3 px-6 rounded-lg font-bold hover:shadow-[0_0_30px_rgba(239,68,68,0.5)] transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              <Bug size={18} />
              {submitting ? 'Submitting...' : 'Submit Bug Report'}
            </button>
          </div>
        </Modal>
      )}

      {/* Satisfaction Modal */}
      {showSatisfactionModal && (
        <Modal
          isOpen={true}
          onClose={() => setShowSatisfactionModal(false)}
          title="Rate Your Experience"
        >
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-semibold text-white mb-3 text-center">
                How satisfied are you with ON1ON Beta?
              </label>
              <div className="flex justify-center gap-2">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((score) => (
                  <button
                    key={score}
                    onClick={() => setSatisfaction({ ...satisfaction, score })}
                    className={`w-12 h-12 rounded-lg font-bold transition ${
                      satisfaction.score === score
                        ? 'bg-gradient-to-r from-[#00FF88] to-[#00D9FF] text-black scale-110'
                        : 'bg-[#0a0a0a] text-gray-400 hover:bg-gray-800'
                    }`}
                  >
                    {score}
                  </button>
                ))}
              </div>
              <div className="flex justify-between text-xs text-gray-500 mt-2 px-2">
                <span>Not satisfied</span>
                <span>Very satisfied</span>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-white mb-3 text-center">
                Would you recommend ON1ON to others?
              </label>
              <div className="flex justify-center gap-4">
                <button
                  onClick={() => setSatisfaction({ ...satisfaction, wouldRecommend: true })}
                  className={`px-8 py-3 rounded-lg font-bold transition ${
                    satisfaction.wouldRecommend
                      ? 'bg-gradient-to-r from-[#00FF88] to-[#00D9FF] text-black'
                      : 'bg-[#0a0a0a] text-gray-400 hover:bg-gray-800'
                  }`}
                >
                  Yes
                </button>
                <button
                  onClick={() => setSatisfaction({ ...satisfaction, wouldRecommend: false })}
                  className={`px-8 py-3 rounded-lg font-bold transition ${
                    !satisfaction.wouldRecommend
                      ? 'bg-gradient-to-r from-red-500 to-orange-500 text-white'
                      : 'bg-[#0a0a0a] text-gray-400 hover:bg-gray-800'
                  }`}
                >
                  No
                </button>
              </div>
            </div>

            <button
              onClick={handleSubmitSatisfaction}
              disabled={submitting}
              className="w-full bg-gradient-to-r from-[#00FF88] to-[#00D9FF] text-black py-3 px-6 rounded-lg font-bold hover:shadow-[0_0_30px_rgba(0,255,136,0.5)] transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              <Star size={18} />
              {submitting ? 'Submitting...' : 'Submit Rating'}
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}

export default memo(BetaFeedbackWidget);
