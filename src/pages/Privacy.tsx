import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export default function Privacy() {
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

        <h1 className="text-4xl sm:text-5xl font-black text-white mb-4">Privacy Policy</h1>
        <p className="text-gray-400 mb-8">Last updated: January 2025</p>

        <div className="space-y-8 text-gray-300">
          <section>
            <h2 className="text-2xl font-bold text-white mb-4">1. Introduction</h2>
            <p>
              Welcome to ON1ON.LIVE ("we," "our," or "us"). We are committed to protecting your personal information and your right to privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our food truck business intelligence platform.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">2. Information We Collect</h2>
            <h3 className="text-xl font-semibold text-white mb-2">2.1 Personal Information</h3>
            <p className="mb-4">When you create an account or use our services, we collect:</p>
            <ul className="list-disc list-inside space-y-2 ml-4">
              <li>Name and email address</li>
              <li>Food truck business name</li>
              <li>Phone number (optional, required for SMS notifications)</li>
              <li>Payment information (processed securely through Stripe)</li>
              <li>Business location and operating information</li>
            </ul>

            <h3 className="text-xl font-semibold text-white mb-2 mt-6">2.2 Usage Data</h3>
            <p className="mb-4">We automatically collect certain information when you use our platform:</p>
            <ul className="list-disc list-inside space-y-2 ml-4">
              <li>Log data and device information</li>
              <li>Browser type and version</li>
              <li>Pages visited and time spent</li>
              <li>IP address and location data</li>
            </ul>

            <h3 className="text-xl font-semibold text-white mb-2 mt-6">2.3 Third-Party Authentication (OAuth)</h3>
            <p className="mb-4">When you sign up or log in using Google OAuth, we collect:</p>
            <ul className="list-disc list-inside space-y-2 ml-4">
              <li>Email address (from Google)</li>
              <li>Name (from Google profile)</li>
              <li>Profile photo URL (if provided by Google)</li>
              <li>OAuth tokens for authentication (securely stored)</li>
            </ul>
            <p className="mt-4 text-sm text-gray-400">
              We do not receive or store your Google password. Authentication is handled securely by Google's OAuth 2.0 system. You can revoke our access at any time through your Google Account settings.
            </p>

            <h3 className="text-xl font-semibold text-white mb-2 mt-6">2.4 Business Data</h3>
            <p className="mb-4">To provide our AI-powered insights, we collect:</p>
            <ul className="list-disc list-inside space-y-2 ml-4">
              <li>Revenue and sales data</li>
              <li>Menu information and pricing</li>
              <li>Location and permit information</li>
              <li>Photos of your truck, menu, and operations</li>
              <li>Event and operating schedule data</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">3. How We Use Your Information</h2>
            <p className="mb-4">We use your information to:</p>
            <ul className="list-disc list-inside space-y-2 ml-4">
              <li>Provide and improve our AI-powered revenue analysis services</li>
              <li>Generate personalized insights and recommendations</li>
              <li>Process payments and manage subscriptions</li>
              <li>Send important updates about your account and services</li>
              <li>Deliver SMS notifications for time-sensitive business opportunities (when opted in)</li>
              <li>Send event alerts, location recommendations, and critical business updates via SMS</li>
              <li>Respond to customer support requests</li>
              <li>Detect and prevent fraud or security issues</li>
              <li>Comply with legal obligations</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">4. Data Security</h2>
            <p className="mb-4">
              We implement industry-standard security measures to protect your data:
            </p>
            <ul className="list-disc list-inside space-y-2 ml-4">
              <li>End-to-end encryption for sensitive data</li>
              <li>Secure cloud infrastructure (Supabase)</li>
              <li>Regular security audits and updates</li>
              <li>Payment processing through PCI-compliant Stripe</li>
              <li>Access controls and authentication protocols</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">5. Data Sharing and Disclosure</h2>
            <p className="mb-4">We do not sell your personal information. We may share data with:</p>
            <ul className="list-disc list-inside space-y-2 ml-4">
              <li><strong>Authentication Providers:</strong> Google OAuth (for secure login - they provide email verification and authentication)</li>
              <li><strong>Service Providers:</strong> Third-party services like Stripe (payments), Anthropic/OpenAI (AI analysis), Calendly (scheduling), and Twilio (SMS delivery)</li>
              <li><strong>Legal Requirements:</strong> When required by law or to protect our rights</li>
              <li><strong>Business Transfers:</strong> In connection with a merger, acquisition, or sale of assets</li>
            </ul>
            <p className="mt-4 text-sm text-gray-400">
              <strong>Note on OAuth:</strong> When you authenticate with Google, your authentication is handled directly by Google. We receive limited information (email, name) necessary to create your account. We do not share your business data with Google beyond what is required for authentication.
            </p>
            <p className="mt-4 text-sm text-gray-400">
              <strong>Note on SMS:</strong> When you opt in to SMS notifications, your phone number is shared with Twilio (our SMS service provider) solely for message delivery. Twilio does not use your phone number for any other purpose and does not share it with third parties.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">6. Your Privacy Rights (GDPR & CCPA Compliance)</h2>
            <p className="mb-4">You have the right to:</p>
            <ul className="list-disc list-inside space-y-2 ml-4">
              <li><strong>Access:</strong> View all personal data we have about you</li>
              <li><strong>Correct:</strong> Update inaccurate information in your account settings</li>
              <li><strong>Delete:</strong> Permanently delete your account and all associated data (available in Settings)</li>
              <li><strong>Export:</strong> Download your data in machine-readable format</li>
              <li><strong>Opt-out:</strong> Unsubscribe from marketing communications</li>
              <li><strong>Withdraw Consent:</strong> Revoke data processing consent at any time</li>
              <li><strong>Revoke OAuth Access:</strong> Disconnect Google authentication through your Google Account settings</li>
            </ul>
            <p className="mt-4">
              <strong>To delete your account:</strong> Go to Settings → Data & Privacy → Delete Account. This will permanently remove all your data within 24 hours.
            </p>
            <p className="mt-2">
              <strong>For other requests:</strong> Contact us at <a href="mailto:privacy@on1on.live" className="text-[#00FF88] hover:text-[#00D9FF]">privacy@on1on.live</a>
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">7. Cookies and Tracking</h2>
            <p>
              We use cookies and similar technologies to enhance your experience, analyze usage, and provide personalized content. You can control cookie preferences through your browser settings.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">8. Data Retention</h2>
            <p>
              We retain your data for as long as necessary to provide our services and comply with legal obligations. When you close your account, we will delete or anonymize your data within 90 days, unless required by law to retain it longer.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">9. Children's Privacy</h2>
            <p>
              Our services are not intended for individuals under 18 years of age. We do not knowingly collect data from children.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">10. International Data Transfers</h2>
            <p>
              Your data may be transferred to and processed in countries other than your own. We ensure appropriate safeguards are in place to protect your data in accordance with this Privacy Policy.
            </p>
          </section>

          <section className="bg-gradient-to-br from-[#00D9FF]/10 to-[#00FF88]/10 rounded-xl p-6 border border-[#00D9FF]/30">
            <h2 className="text-2xl font-bold text-white mb-4">11. SMS Communications</h2>
            <p className="mb-4">
              By providing your phone number and opting in to SMS notifications, you consent to receive text messages from ON1ON.Live including:
            </p>
            <ul className="list-disc list-inside space-y-2 ml-4 mb-6">
              <li>Event alerts and business opportunities</li>
              <li>Location recommendations</li>
              <li>Account notifications</li>
              <li>Service updates</li>
            </ul>

            <h3 className="text-xl font-semibold text-white mb-2">11.1 How to Opt-Out</h3>
            <p className="mb-4">You can unsubscribe from SMS messages at any time by:</p>
            <ul className="list-disc list-inside space-y-2 ml-4 mb-6">
              <li>Replying <strong className="text-[#00FF88]">STOP</strong> to any message</li>
              <li>Updating preferences in your dashboard at <a href="https://on1on.live/settings" className="text-[#00D9FF] hover:underline">on1on.live/settings</a></li>
              <li>Contacting support at <a href="mailto:support@on1on.live" className="text-[#00D9FF] hover:underline">support@on1on.live</a></li>
            </ul>

            <h3 className="text-xl font-semibold text-white mb-2">11.2 Message Frequency</h3>
            <p className="mb-6">
              Message frequency varies based on your subscription plan and local events. Typically 3-10 messages per week. You can configure your daily SMS limit in Settings (default: 10 messages per day).
            </p>

            <h3 className="text-xl font-semibold text-white mb-2">11.3 Data Usage</h3>
            <p className="mb-6">
              Message and data rates may apply. We do not charge for SMS notifications, but your carrier's rates apply.
            </p>

            <h3 className="text-xl font-semibold text-white mb-2">11.4 SMS Data Protection</h3>
            <p className="mb-4">
              We take your phone number privacy seriously:
            </p>
            <ul className="list-disc list-inside space-y-2 ml-4">
              <li>We <strong>do not sell or share</strong> your phone number with third parties</li>
              <li>Your phone number is used solely to provide ON1ON.Live services</li>
              <li>Phone numbers are encrypted and stored securely</li>
              <li>SMS delivery is handled through Twilio, a trusted messaging platform</li>
              <li>You can verify your phone number before enabling SMS notifications</li>
              <li>All SMS logs are retained for service improvement and support purposes</li>
            </ul>
            <p className="mt-4 text-sm text-gray-400">
              <strong>Questions about SMS?</strong> Email: <a href="mailto:privacy@on1on.live" className="text-[#00D9FF] hover:underline">privacy@on1on.live</a>
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">12. Changes to This Policy</h2>
            <p>
              We may update this Privacy Policy from time to time. We will notify you of any material changes by posting the new policy on this page and updating the "Last updated" date.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">13. Contact Us</h2>
            <p className="mb-4">
              If you have questions about this Privacy Policy or our data practices, please contact us:
            </p>
            <ul className="space-y-2">
              <li><strong>Email:</strong> <a href="mailto:privacy@on1on.live" className="text-[#00FF88] hover:text-[#00D9FF]">privacy@on1on.live</a></li>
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
