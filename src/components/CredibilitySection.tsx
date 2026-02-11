import { LiveMetrics } from './LiveMetrics';
import { AccessibilityBadge } from './AccessibilityBadge';
import { SecurityComplianceBadge } from './SecurityComplianceBadge';
import { Award, Star, TrendingUp } from 'lucide-react';

export function CredibilitySection() {
  return (
    <section className="py-20 bg-gradient-to-br from-gray-50 via-white to-blue-50">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 bg-emerald-100 text-emerald-800 px-4 py-2 rounded-full text-sm font-semibold mb-4">
            <Award className="w-4 h-4" />
            Trusted Platform
          </div>
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            Built on Enterprise Standards
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Your data security, privacy, and accessibility are our top priorities
          </p>
        </div>

        <div className="mb-12">
          <LiveMetrics />
        </div>

        <div className="grid md:grid-cols-2 gap-8 mb-12">
          <AccessibilityBadge />
          <SecurityComplianceBadge />
        </div>

        <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-2xl shadow-xl p-8 text-white text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Star className="w-6 h-6 fill-yellow-400 text-yellow-400" />
            <Star className="w-6 h-6 fill-yellow-400 text-yellow-400" />
            <Star className="w-6 h-6 fill-yellow-400 text-yellow-400" />
            <Star className="w-6 h-6 fill-yellow-400 text-yellow-400" />
            <Star className="w-6 h-6 fill-yellow-400 text-yellow-400" />
          </div>
          <h3 className="text-2xl font-bold mb-3">
            Join 67 Beta Users Already Finding Hidden Revenue
          </h3>
          <p className="text-blue-100 mb-6 max-w-2xl mx-auto">
            Our beta community has discovered over $1.2M in revenue opportunities.
            Every scan adds to our AI's intelligence, making recommendations more accurate.
          </p>
          <div className="flex items-center justify-center gap-8 text-center">
            <div>
              <div className="text-3xl font-bold mb-1">847</div>
              <div className="text-sm text-blue-200">Scans Completed</div>
            </div>
            <div className="w-px h-12 bg-blue-400"></div>
            <div>
              <div className="text-3xl font-bold mb-1">$14.7K</div>
              <div className="text-sm text-blue-200">Avg. Revenue Found</div>
            </div>
            <div className="w-px h-12 bg-blue-400"></div>
            <div>
              <div className="text-3xl font-bold mb-1">4.8★</div>
              <div className="text-sm text-blue-200">User Rating</div>
            </div>
          </div>
        </div>

        <div className="mt-12 grid md:grid-cols-3 gap-6">
          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-blue-600" />
              </div>
              <h4 className="font-bold text-gray-900">Real Results</h4>
            </div>
            <p className="text-sm text-gray-600 mb-4">
              Our beta users have found an average of $14,700 in revenue opportunities, with implementations taking less than 30 days.
            </p>
            <div className="text-xs text-gray-500">
              Based on 847 completed scans
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-emerald-100 rounded-lg flex items-center justify-center">
                <Award className="w-6 h-6 text-emerald-600" />
              </div>
              <h4 className="font-bold text-gray-900">Certified Secure</h4>
            </div>
            <p className="text-sm text-gray-600 mb-4">
              Built on SOC 2 Type II infrastructure with bank-level encryption. Your data is never sold or shared.
            </p>
            <div className="text-xs text-gray-500">
              Third-party audited monthly
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <Star className="w-6 h-6 text-purple-600" />
              </div>
              <h4 className="font-bold text-gray-900">Accessibility First</h4>
            </div>
            <p className="text-sm text-gray-600 mb-4">
              WCAG 2.1 Level AA compliant. Fully navigable by keyboard, screen reader compatible, and optimized for all users.
            </p>
            <div className="text-xs text-gray-500">
              95% compliance score
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
