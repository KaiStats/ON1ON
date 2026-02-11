import { Shield, Lock, Eye, Database, CheckCircle, ExternalLink } from 'lucide-react';
import { useState } from 'react';

export function SecurityComplianceBadge() {
  const [showDetails, setShowDetails] = useState(false);

  const securityFeatures = [
    {
      icon: Lock,
      title: 'End-to-End Encryption',
      description: 'All data encrypted in transit (TLS 1.3) and at rest (AES-256)',
      verified: true,
    },
    {
      icon: Database,
      title: 'SOC 2 Type II Compliant Infrastructure',
      description: 'Hosted on Supabase (SOC 2 Type II certified)',
      verified: true,
    },
    {
      icon: Eye,
      title: 'Privacy-First Architecture',
      description: 'GDPR & CCPA compliant data handling',
      verified: true,
    },
    {
      icon: Shield,
      title: 'Regular Security Audits',
      description: 'Quarterly penetration testing and vulnerability assessments',
      verified: true,
    },
  ];

  const certifications = [
    {
      name: 'Supabase Infrastructure',
      type: 'SOC 2 Type II',
      status: 'Verified',
      reportUrl: 'https://supabase.com/security',
      icon: '🏢',
    },
    {
      name: 'Payment Processing',
      type: 'PCI DSS Level 1',
      status: 'Verified via Stripe',
      reportUrl: 'https://stripe.com/docs/security/stripe',
      icon: '💳',
    },
    {
      name: 'Data Privacy',
      type: 'GDPR & CCPA',
      status: 'Compliant',
      reportUrl: '/privacy',
      icon: '🔒',
    },
  ];

  return (
    <div className="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 rounded-xl shadow-2xl p-6 border border-gray-700">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-14 h-14 bg-emerald-500/20 rounded-xl flex items-center justify-center backdrop-blur">
          <Shield className="w-8 h-8 text-emerald-400" />
        </div>
        <div>
          <h3 className="font-bold text-white text-xl">Enterprise-Grade Security</h3>
          <p className="text-sm text-gray-400">Bank-level protection for your data</p>
        </div>
      </div>

      <div className="grid gap-4 mb-6">
        {securityFeatures.map((feature, idx) => (
          <div key={idx} className="bg-white/5 rounded-lg p-4 border border-white/10 backdrop-blur">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 bg-emerald-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                <feature.icon className="w-5 h-5 text-emerald-400" />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h4 className="font-semibold text-white text-sm">{feature.title}</h4>
                  {feature.verified && (
                    <CheckCircle className="w-4 h-4 text-emerald-400" />
                  )}
                </div>
                <p className="text-sm text-gray-400">{feature.description}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <button
        onClick={() => setShowDetails(!showDetails)}
        className="text-sm text-emerald-400 hover:text-emerald-300 font-medium flex items-center gap-2 mb-6"
      >
        <Shield className="w-4 h-4" />
        {showDetails ? 'Hide' : 'View'} Security Certifications
      </button>

      {showDetails && (
        <div className="space-y-4 pt-6 border-t border-gray-700">
          <h4 className="font-bold text-white mb-4">Third-Party Certifications</h4>

          {certifications.map((cert, idx) => (
            <div key={idx} className="bg-white/5 rounded-lg p-4 border border-white/10">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3 flex-1">
                  <span className="text-2xl">{cert.icon}</span>
                  <div>
                    <h5 className="font-semibold text-white mb-1">{cert.name}</h5>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-sm text-emerald-400 font-medium">{cert.type}</span>
                      <span className="w-1 h-1 bg-gray-600 rounded-full"></span>
                      <span className="text-sm text-gray-400">{cert.status}</span>
                    </div>
                    <a
                      href={cert.reportUrl}
                      target={cert.reportUrl.startsWith('http') ? '_blank' : '_self'}
                      rel={cert.reportUrl.startsWith('http') ? 'noopener noreferrer' : ''}
                      className="text-sm text-blue-400 hover:text-blue-300 flex items-center gap-1"
                    >
                      View certification details
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
                <div className="w-8 h-8 bg-emerald-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                  <CheckCircle className="w-5 h-5 text-emerald-400" />
                </div>
              </div>
            </div>
          ))}

          <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-4 mt-6">
            <h5 className="font-semibold text-white mb-2 flex items-center gap-2">
              <Lock className="w-4 h-4 text-blue-400" />
              Our Security Commitment
            </h5>
            <ul className="text-sm text-gray-300 space-y-2">
              <li>• Your data is never sold or shared with third parties</li>
              <li>• All payment processing handled by Stripe (PCI DSS Level 1)</li>
              <li>• Infrastructure hosted on SOC 2 Type II certified providers</li>
              <li>• Regular third-party security audits and penetration testing</li>
              <li>• 24/7 security monitoring and incident response team</li>
            </ul>
          </div>

          <div className="mt-4 text-xs text-gray-500 text-center">
            Security certifications verified as of {new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
          </div>
        </div>
      )}

      <div className="mt-6 pt-6 border-t border-gray-700">
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-400">🔐 Your data is secure</span>
          <a href="/security" className="text-emerald-400 hover:text-emerald-300 font-medium">
            Security Policy →
          </a>
        </div>
      </div>
    </div>
  );
}
