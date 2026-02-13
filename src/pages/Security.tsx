import { Shield, Lock, Eye, Database, CheckCircle, ExternalLink, FileText, AlertTriangle } from 'lucide-react';

export default function Security() {
  const securityMeasures = [
    {
      category: 'Data Encryption',
      icon: Lock,
      items: [
        'TLS 1.3 encryption for all data in transit',
        'AES-256 encryption for data at rest',
        'End-to-end encryption for sensitive information',
        'Automatic key rotation every 90 days',
      ],
    },
    {
      category: 'Infrastructure Security',
      icon: Database,
      items: [
        'Hosted on SOC 2 Type II certified infrastructure (Supabase)',
        'Multi-region backup and disaster recovery',
        'DDoS protection and WAF (Web Application Firewall)',
        '99.9% uptime SLA with redundant systems',
      ],
    },
    {
      category: 'Access Control',
      icon: Eye,
      items: [
        'Row Level Security (RLS) on all database tables',
        'Multi-factor authentication available',
        'Session timeout after 30 minutes of inactivity',
        'API rate limiting to prevent abuse',
      ],
    },
    {
      category: 'Compliance & Privacy',
      icon: Shield,
      items: [
        'GDPR and CCPA compliant data handling',
        'Regular third-party security audits',
        'Penetration testing every quarter',
        'Incident response plan and 24/7 monitoring',
      ],
    },
  ];

  const certifications = [
    {
      name: 'SOC 2 Type II',
      provider: 'Supabase Infrastructure',
      description: 'Our hosting infrastructure is certified to SOC 2 Type II standards, ensuring strict security controls.',
      verificationUrl: 'https://supabase.com/security',
      status: 'Active',
    },
    {
      name: 'PCI DSS Level 1',
      provider: 'Stripe Payment Processing',
      description: 'All payment processing handled by Stripe, the industry leader in secure payment infrastructure.',
      verificationUrl: 'https://stripe.com/docs/security/stripe',
      status: 'Active',
    },
    {
      name: 'GDPR Compliance',
      provider: 'Data Privacy Framework',
      description: 'We comply with EU General Data Protection Regulation for user data rights and privacy.',
      verificationUrl: '/privacy',
      status: 'Active',
    },
    {
      name: 'CCPA Compliance',
      provider: 'California Consumer Privacy Act',
      description: 'California residents have full control over their personal information and data rights.',
      verificationUrl: '/privacy',
      status: 'Active',
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50">
      <div className="max-w-5xl mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-emerald-100 rounded-2xl mb-6">
            <Shield className="w-12 h-12 text-emerald-600" />
          </div>
          <h1 className="text-5xl font-bold text-gray-900 mb-4">
            Security & Compliance
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Your data security and privacy are our highest priorities. We maintain enterprise-grade security standards.
          </p>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 mb-12">
          <div className="flex items-start gap-4">
            <CheckCircle className="w-6 h-6 text-blue-600 flex-shrink-0 mt-1" />
            <div>
              <h3 className="font-bold text-gray-900 mb-2">Security-First Architecture</h3>
              <p className="text-gray-700 mb-4">
                ON1ON is built on industry-leading security infrastructure. We use the same security standards
                trusted by Fortune 500 companies and financial institutions.
              </p>
              <div className="flex flex-wrap gap-3">
                <span className="bg-white px-3 py-1 rounded-full text-sm font-medium text-gray-700 border border-blue-200">
                  Bank-Level Encryption
                </span>
                <span className="bg-white px-3 py-1 rounded-full text-sm font-medium text-gray-700 border border-blue-200">
                  SOC 2 Certified
                </span>
                <span className="bg-white px-3 py-1 rounded-full text-sm font-medium text-gray-700 border border-blue-200">
                  GDPR & CCPA Compliant
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-8">Security Measures</h2>
          <div className="grid md:grid-cols-2 gap-6">
            {securityMeasures.map((measure, idx) => (
              <div key={idx} className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                    <measure.icon className="w-6 h-6 text-blue-600" />
                  </div>
                  <h3 className="font-bold text-gray-900">{measure.category}</h3>
                </div>
                <ul className="space-y-3">
                  {measure.items.map((item, itemIdx) => (
                    <li key={itemIdx} className="flex items-start gap-2">
                      <CheckCircle className="w-5 h-5 text-emerald-500 flex-shrink-0 mt-0.5" />
                      <span className="text-sm text-gray-600">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-8">Certifications & Compliance</h2>
          <div className="space-y-4">
            {certifications.map((cert, idx) => (
              <div key={idx} className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-bold text-gray-900 text-lg">{cert.name}</h3>
                      <span className="bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full text-xs font-semibold">
                        {cert.status}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mb-1">{cert.provider}</p>
                    <p className="text-sm text-gray-700 mb-4">{cert.description}</p>
                    <a
                      href={cert.verificationUrl}
                      target={cert.verificationUrl.startsWith('http') ? '_blank' : '_self'}
                      rel={cert.verificationUrl.startsWith('http') ? 'noopener noreferrer' : ''}
                      className="text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1"
                    >
                      View certification details
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </div>
                  <div className="w-16 h-16 bg-emerald-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <CheckCircle className="w-8 h-8 text-emerald-600" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-8">Data Handling Practices</h2>
          <div className="bg-white rounded-xl shadow-lg p-8 border border-gray-200">
            <div className="space-y-6">
              <div>
                <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-blue-600" />
                  What Data We Collect
                </h3>
                <ul className="space-y-2 ml-7 text-gray-700">
                  <li>• Account information (name, email, business details)</li>
                  <li>• Revenue scan data and analysis results</li>
                  <li>• Usage analytics (anonymized)</li>
                  <li>• Payment information (processed by Stripe, not stored by us)</li>
                </ul>
              </div>

              <div>
                <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                  <Lock className="w-5 h-5 text-blue-600" />
                  How We Protect Your Data
                </h3>
                <ul className="space-y-2 ml-7 text-gray-700">
                  <li>• Encrypted at rest using AES-256 encryption</li>
                  <li>• Encrypted in transit using TLS 1.3</li>
                  <li>• Row Level Security (RLS) ensures data isolation</li>
                  <li>• Regular automated backups with point-in-time recovery</li>
                  <li>• Access logs audited and monitored 24/7</li>
                </ul>
              </div>

              <div>
                <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                  <Eye className="w-5 h-5 text-blue-600" />
                  Your Privacy Rights
                </h3>
                <ul className="space-y-2 ml-7 text-gray-700">
                  <li>• Access your data at any time</li>
                  <li>• Request data export (JSON format)</li>
                  <li>• Delete your account and all associated data</li>
                  <li>• Opt-out of analytics and marketing communications</li>
                  <li>• Report data concerns to our privacy team</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-xl p-6">
          <div className="flex items-start gap-4">
            <AlertTriangle className="w-6 h-6 text-amber-600 flex-shrink-0 mt-1" />
            <div>
              <h3 className="font-bold text-gray-900 mb-2">Security Incident Reporting</h3>
              <p className="text-gray-700 mb-4">
                If you discover a security vulnerability or have concerns about our security practices,
                please report it to us immediately.
              </p>
              <a
                href="mailto:security@on1on.live"
                className="text-amber-700 hover:text-amber-800 font-semibold"
              >
                security@on1on.live
              </a>
              <p className="text-sm text-gray-600 mt-2">
                We take all security reports seriously and will respond within 24 hours.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-12 text-center">
          <p className="text-sm text-gray-500 mb-4">
            Last updated: {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
          </p>
          <div className="flex items-center justify-center gap-6">
            <a href="/privacy" className="text-blue-600 hover:text-blue-700 font-medium">
              Privacy Policy
            </a>
            <span className="text-gray-400">•</span>
            <a href="/terms" className="text-blue-600 hover:text-blue-700 font-medium">
              Terms of Service
            </a>
            <span className="text-gray-400">•</span>
            <a href="mailto:security@on1on.live" className="text-blue-600 hover:text-blue-700 font-medium">
              Contact Security Team
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
