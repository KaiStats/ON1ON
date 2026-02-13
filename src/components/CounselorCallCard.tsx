/**
 * Counselor Call Card - Empathetic intervention for operator disengagement
 *
 * Displays when behavioral signals indicate burnout, stress, or disengagement
 * Offers human support through business counseling
 */

import { useState } from 'react';
import { Heart, Calendar, Phone, Check } from 'lucide-react';
import { Button } from './Button';
import { Modal } from './Modal';

interface CounselorCallCardProps {
  action: {
    actionName: string;
    actionDescription: string;
    successRate: number;
    instructionText: string;
    additionalData?: {
      message?: string;
      counselorUrl?: string;
      benefits?: string[];
      successStory?: string;
    };
  };
  onSchedule?: () => void;
}

export function CounselorCallCard({ action, onSchedule }: CounselorCallCardProps) {
  const [showDetails, setShowDetails] = useState(false);
  const [isScheduling, setIsScheduling] = useState(false);

  const handleSchedule = () => {
    setIsScheduling(true);
    const url = action.additionalData?.counselorUrl || 'https://calendly.com/on1on/business-counseling';
    window.open(url, '_blank');
    if (onSchedule) onSchedule();
  };

  return (
    <>
      <div className="bg-gradient-to-br from-rose-50 to-pink-50 border-2 border-rose-200 rounded-xl p-6 shadow-md hover:shadow-lg transition-all">
        {/* Header with Heart Icon */}
        <div className="flex items-start gap-4 mb-4">
          <div className="bg-rose-100 p-3 rounded-full">
            <Heart className="w-6 h-6 text-rose-600" />
          </div>
          <div className="flex-1">
            <h3 className="text-xl font-bold text-gray-900 mb-1">
              {action.actionName}
            </h3>
            <p className="text-gray-700 mb-2">
              {action.actionDescription}
            </p>
            <div className="flex items-center gap-2 text-sm">
              <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full font-semibold">
                {Math.round(action.successRate * 100)}% Success Rate
              </span>
              <span className="text-gray-600">• Free • 30 minutes</span>
            </div>
          </div>
        </div>

        {/* Empathetic Message */}
        <div className="bg-white rounded-lg p-4 mb-4 border border-rose-200">
          <p className="text-gray-800 leading-relaxed">
            {action.instructionText}
          </p>
          {action.additionalData?.message && (
            <p className="text-gray-700 mt-3 leading-relaxed">
              {action.additionalData.message}
            </p>
          )}
        </div>

        {/* Benefits List */}
        {action.additionalData?.benefits && (
          <div className="mb-4">
            <h4 className="font-semibold text-gray-900 mb-2">What you'll get:</h4>
            <ul className="space-y-2">
              {action.additionalData.benefits.map((benefit, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <Check className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                  <span className="text-gray-700">{benefit}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Success Story */}
        {action.additionalData?.successStory && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-3 mb-4">
            <p className="text-sm text-green-900">
              <strong>Success Story:</strong> {action.additionalData.successStory}
            </p>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3">
          <Button
            onClick={handleSchedule}
            disabled={isScheduling}
            className="flex-1 bg-rose-600 hover:bg-rose-700 text-white"
          >
            <Calendar className="w-4 h-4 mr-2" />
            {isScheduling ? 'Opening Calendar...' : 'Schedule Free Call'}
          </Button>
          <Button
            onClick={() => setShowDetails(true)}
            variant="secondary"
            className="flex-1"
          >
            Learn More
          </Button>
        </div>

        {/* Help Text */}
        <p className="text-center text-sm text-gray-600 mt-4">
          <Phone className="w-4 h-4 inline mr-1" />
          Confidential • Non-judgmental • Here to help
        </p>
      </div>

      {/* Details Modal */}
      <Modal
        isOpen={showDetails}
        onClose={() => setShowDetails(false)}
        title="About Business Counseling"
      >
        <div className="space-y-4">
          <p className="text-gray-700 leading-relaxed">
            Our business counselors are experienced food truck operators who understand the unique challenges you face. They provide:
          </p>

          <ul className="space-y-3">
            <li className="flex items-start gap-3">
              <div className="bg-blue-100 p-2 rounded">
                <Heart className="w-4 h-4 text-blue-600" />
              </div>
              <div>
                <strong className="text-gray-900">Emotional Support</strong>
                <p className="text-sm text-gray-600">A safe space to discuss stress, burnout, and challenges</p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <div className="bg-green-100 p-2 rounded">
                <Check className="w-4 h-4 text-green-600" />
              </div>
              <div>
                <strong className="text-gray-900">Strategic Guidance</strong>
                <p className="text-sm text-gray-600">Practical advice from operators who've been there</p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <div className="bg-purple-100 p-2 rounded">
                <Calendar className="w-4 h-4 text-purple-600" />
              </div>
              <div>
                <strong className="text-gray-900">Action Planning</strong>
                <p className="text-sm text-gray-600">Help prioritizing and executing next steps</p>
              </div>
            </li>
          </ul>

          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <p className="text-sm text-yellow-900">
              <strong>Important:</strong> If you're experiencing a mental health crisis, please contact the National Suicide Prevention Lifeline at 988 or Crisis Text Line by texting HOME to 741741.
            </p>
          </div>

          <Button onClick={handleSchedule} className="w-full">
            <Calendar className="w-4 h-4 mr-2" />
            Schedule Your Free Call
          </Button>
        </div>
      </Modal>
    </>
  );
}
