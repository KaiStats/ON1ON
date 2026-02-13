import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export default function Terms() {
  const navigate = useNavigate();

  const handleGoHome = () => {
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0a0a0a] to-[#1a1a2e] text-white">
      <div className="max-w-4xl mx-auto px-4 py-12">
        <button
          onClick={handleGoHome}
          className="flex items-center gap-2 text-[#00FF88] hover:text-[#00D9FF] mb-8 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Back to Home</span>
        </button>

        <h1 className="text-4xl sm:text-5xl font-black text-white mb-4">Terms of Service</h1>
        <p className="text-gray-400 mb-8">Last updated: December 14, 2024</p>

        <div className="space-y-8 text-gray-300">
          <section>
            <h2 className="text-2xl font-bold text-white mb-4">1. Agreement to Terms</h2>
            <p>
              By accessing or using ON1ON.LIVE ("Service," "Platform," "we," "our," or "us"), you agree to be bound by these Terms of Service ("Terms"). If you do not agree to these Terms, you may not access or use the Service.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">2. Description of Service</h2>
            <p className="mb-4">
              ON1ON.LIVE provides AI-powered business intelligence and revenue optimization tools specifically designed for food truck operators. Our services include:
            </p>
            <ul className="list-disc list-inside space-y-2 ml-4">
              <li>Revenue analysis and leak detection</li>
              <li>AI-powered business recommendations</li>
              <li>Permit prediction and compliance tools</li>
              <li>Event planning and location optimization</li>
              <li>Market intelligence and competitive analysis</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">3. Account Registration and Eligibility</h2>
            <h3 className="text-xl font-semibold text-white mb-2">3.1 Eligibility</h3>
            <p className="mb-4">
              You must be at least 18 years old and capable of forming a binding contract to use our Service. By registering, you represent that you meet these requirements.
            </p>

            <h3 className="text-xl font-semibold text-white mb-2">3.2 Account Security</h3>
            <p className="mb-4">You are responsible for:</p>
            <ul className="list-disc list-inside space-y-2 ml-4">
              <li>Maintaining the confidentiality of your account credentials</li>
              <li>All activities that occur under your account</li>
              <li>Notifying us immediately of any unauthorized access</li>
              <li>Providing accurate and current information</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">4. Subscription and Payments</h2>
            <h3 className="text-xl font-semibold text-white mb-2">4.1 Subscription Plans</h3>
            <p className="mb-4">
              We offer multiple subscription tiers (Starter, Pro, Enterprise) with varying features and pricing. Current pricing is available on our website.
            </p>

            <h3 className="text-xl font-semibold text-white mb-2">4.2 Billing</h3>
            <ul className="list-disc list-inside space-y-2 ml-4 mb-4">
              <li>Subscriptions are billed monthly or annually in advance</li>
              <li>All payments are processed securely through Stripe</li>
              <li>Prices are subject to change with 30 days notice</li>
              <li>You authorize us to charge your payment method automatically</li>
            </ul>

            <h3 className="text-xl font-semibold text-white mb-2">4.3 Refund Policy</h3>
            <p>
              We offer a 30-day money-back guarantee for first-time subscribers. Contact us at <a href="mailto:support@on1on.live" className="text-[#00FF88] hover:text-[#00D9FF]">support@on1on.live</a> to request a refund within 30 days of your initial purchase.
            </p>

            <h3 className="text-xl font-semibold text-white mb-2 mt-4">4.4 Cancellation</h3>
            <p>
              You may cancel your subscription at any time through your account settings. Cancellations take effect at the end of the current billing period.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">5. Acceptable Use</h2>
            <h3 className="text-xl font-semibold text-white mb-2">You agree NOT to:</h3>
            <ul className="list-disc list-inside space-y-2 ml-4">
              <li>Violate any laws or regulations</li>
              <li>Infringe on intellectual property rights</li>
              <li>Upload malicious code or viruses</li>
              <li>Attempt to gain unauthorized access to our systems</li>
              <li>Use the Service for any illegal or unauthorized purpose</li>
              <li>Reverse engineer or attempt to extract source code</li>
              <li>Share your account credentials with others</li>
              <li>Scrape, mine, or harvest data from the Service</li>
              <li>Resell or redistribute our services without permission</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">6. Intellectual Property Rights</h2>
            <h3 className="text-xl font-semibold text-white mb-2">6.1 Our Rights</h3>
            <p className="mb-4">
              The Service, including all content, features, and functionality, is owned by ON1ON.LIVE and protected by copyright, trademark, and other intellectual property laws.
            </p>

            <h3 className="text-xl font-semibold text-white mb-2">6.2 Your Data</h3>
            <p>
              You retain ownership of all data you upload to our Service. By using the Service, you grant us a license to use, process, and analyze your data to provide our services and generate insights.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">7. AI-Generated Content and Recommendations</h2>
            <h3 className="text-xl font-semibold text-white mb-2">7.1 Nature of AI Insights</h3>
            <p className="mb-4">
              Our Service uses artificial intelligence (GPT-4, Claude) to analyze your business data and generate recommendations. These insights are:
            </p>
            <ul className="list-disc list-inside space-y-2 ml-4">
              <li>Based on algorithmic analysis and historical data</li>
              <li>Provided for informational purposes only</li>
              <li>Not guaranteed to be accurate or complete</li>
              <li>Not a substitute for professional business advice</li>
            </ul>

            <h3 className="text-xl font-semibold text-white mb-2 mt-4">7.2 No Guarantees</h3>
            <p>
              We do not guarantee specific revenue increases or business outcomes. Results may vary based on numerous factors beyond our control.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">8. Data Privacy and Security</h2>
            <p>
              Your privacy is important to us. Please review our <a href="/privacy" className="text-[#00FF88] hover:text-[#00D9FF]">Privacy Policy</a> to understand how we collect, use, and protect your data.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">9. Disclaimer of Warranties</h2>
            <p className="mb-4">
              THE SERVICE IS PROVIDED "AS IS" AND "AS AVAILABLE" WITHOUT WARRANTIES OF ANY KIND, EITHER EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO:
            </p>
            <ul className="list-disc list-inside space-y-2 ml-4">
              <li>MERCHANTABILITY OR FITNESS FOR A PARTICULAR PURPOSE</li>
              <li>ACCURACY, RELIABILITY, OR AVAILABILITY OF THE SERVICE</li>
              <li>UNINTERRUPTED OR ERROR-FREE OPERATION</li>
              <li>SECURITY OR FREEDOM FROM VIRUSES</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">10. Limitation of Liability</h2>
            <p className="mb-4">
              TO THE MAXIMUM EXTENT PERMITTED BY LAW, ON1ON.LIVE SHALL NOT BE LIABLE FOR:
            </p>
            <ul className="list-disc list-inside space-y-2 ml-4">
              <li>INDIRECT, INCIDENTAL, SPECIAL, OR CONSEQUENTIAL DAMAGES</li>
              <li>LOSS OF PROFITS, REVENUE, OR DATA</li>
              <li>BUSINESS INTERRUPTION OR LOST OPPORTUNITIES</li>
              <li>DAMAGES ARISING FROM YOUR USE OF THE SERVICE</li>
            </ul>
            <p className="mt-4">
              OUR TOTAL LIABILITY SHALL NOT EXCEED THE AMOUNT YOU PAID US IN THE 12 MONTHS PRECEDING THE CLAIM.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">11. Indemnification</h2>
            <p>
              You agree to indemnify and hold harmless ON1ON.LIVE and its officers, directors, employees, and agents from any claims, damages, losses, or expenses arising from your use of the Service or violation of these Terms.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">12. Termination</h2>
            <p className="mb-4">We may terminate or suspend your account immediately, without notice, for:</p>
            <ul className="list-disc list-inside space-y-2 ml-4">
              <li>Violation of these Terms</li>
              <li>Fraudulent or illegal activity</li>
              <li>Non-payment of fees</li>
              <li>Any reason at our sole discretion</li>
            </ul>
            <p className="mt-4">
              Upon termination, your right to use the Service will cease immediately, and we may delete your data after 90 days.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">13. Modifications to Terms</h2>
            <p>
              We reserve the right to modify these Terms at any time. Material changes will be communicated via email or through the Service. Your continued use after changes constitutes acceptance of the modified Terms.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">14. Governing Law and Dispute Resolution</h2>
            <p className="mb-4">
              These Terms are governed by the laws of the United States. Any disputes shall be resolved through:
            </p>
            <ul className="list-disc list-inside space-y-2 ml-4">
              <li>Good faith negotiation</li>
              <li>Binding arbitration if negotiation fails</li>
              <li>In accordance with the rules of the American Arbitration Association</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">15. Severability</h2>
            <p>
              If any provision of these Terms is found to be unenforceable, the remaining provisions will continue in full force and effect.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">16. Entire Agreement</h2>
            <p>
              These Terms, together with our Privacy Policy, constitute the entire agreement between you and ON1ON.LIVE regarding the Service.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">17. Contact Information</h2>
            <p className="mb-4">
              For questions about these Terms, please contact us:
            </p>
            <ul className="space-y-2">
              <li><strong>Email:</strong> <a href="mailto:legal@on1on.live" className="text-[#00FF88] hover:text-[#00D9FF]">legal@on1on.live</a></li>
              <li><strong>Support:</strong> <a href="mailto:support@on1on.live" className="text-[#00FF88] hover:text-[#00D9FF]">support@on1on.live</a></li>
              <li><strong>Website:</strong> <a href="https://on1on.live" className="text-[#00FF88] hover:text-[#00D9FF]">on1on.live</a></li>
            </ul>
          </section>
        </div>

        <div className="mt-12 pt-8 border-t border-gray-800">
          <button
            onClick={handleGoHome}
            className="bg-gradient-to-r from-[#00FF88] to-[#00D9FF] text-black font-bold py-3 px-8 rounded-full hover:shadow-[0_0_30px_rgba(0,255,136,0.5)] transition-all duration-300 transform hover:scale-105"
          >
            Return to Home
          </button>
        </div>
      </div>
    </div>
  );
}
