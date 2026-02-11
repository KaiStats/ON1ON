import { useState, useEffect } from 'react';
import { Shield, AlertCircle, CheckCircle, Clock, ExternalLink, TrendingUp } from 'lucide-react';
import { format, differenceInDays, parseISO } from 'date-fns';

interface Permit {
  id: string;
  name: string;
  status: 'active' | 'expiring_soon' | 'expired';
  issueDate: string;
  expirationDate: string;
  renewalCost: number;
  documents: string[];
  requiredFor: string[];
  renewalLink: string;
  daysUntilExpiration: number;
}

const samplePermits: Permit[] = [
  {
    id: '1',
    name: 'Clark County Health District Mobile Food Permit',
    status: 'active',
    issueDate: '2024-01-15',
    expirationDate: '2026-01-15',
    renewalCost: 285,
    documents: ['health-permit-2024.pdf'],
    requiredFor: ['All mobile food operations'],
    renewalLink: 'https://www.southernnevadahealthdistrict.org/permits-and-regulations/',
    daysUntilExpiration: 367,
  },
  {
    id: '2',
    name: 'Clark County Business License',
    status: 'expiring_soon',
    issueDate: '2024-03-01',
    expirationDate: '2025-02-28',
    renewalCost: 200,
    documents: [],
    requiredFor: ['All businesses operating in Clark County'],
    renewalLink: 'https://www.clarkcountynv.gov/government/departments/business_license',
    daysUntilExpiration: 42,
  },
  {
    id: '3',
    name: 'Mobile Vendor Permit (Strip Zone)',
    status: 'active',
    issueDate: '2024-06-01',
    expirationDate: '2025-05-31',
    renewalCost: 200,
    documents: ['vendor-permit-2024.pdf'],
    requiredFor: ['Operating on Las Vegas Strip'],
    renewalLink: 'https://www.clarkcountynv.gov/',
    daysUntilExpiration: 138,
  },
  {
    id: '4',
    name: 'Fire Marshal Approval',
    status: 'active',
    issueDate: '2024-01-20',
    expirationDate: '2026-01-20',
    renewalCost: 100,
    documents: ['fire-inspection-2024.pdf'],
    requiredFor: ['Cooking equipment with open flame or grease'],
    renewalLink: 'https://www.clarkcountynv.gov/government/departments/fire_department',
    daysUntilExpiration: 372,
  },
  {
    id: '5',
    name: 'Nevada Sales Tax Permit',
    status: 'active',
    issueDate: '2023-12-01',
    expirationDate: '2099-12-31',
    renewalCost: 0,
    documents: ['sales-tax-permit.pdf'],
    requiredFor: ['Selling taxable goods in Nevada'],
    renewalLink: 'https://tax.nv.gov',
    daysUntilExpiration: 99999,
  },
  {
    id: '6',
    name: 'Vehicle Registration',
    status: 'expired',
    issueDate: '2023-03-15',
    expirationDate: '2024-03-15',
    renewalCost: 150,
    documents: [],
    requiredFor: ['Operating motor vehicle in Nevada'],
    renewalLink: 'https://dmv.nv.gov',
    daysUntilExpiration: -304,
  },
];

export default function PermitDashboard() {
  const [permits, setPermits] = useState<Permit[]>([]);

  useEffect(() => {
    // Calculate days until expiration for each permit
    const updatedPermits = samplePermits.map((permit) => ({
      ...permit,
      daysUntilExpiration: differenceInDays(parseISO(permit.expirationDate), new Date()),
      status:
        differenceInDays(parseISO(permit.expirationDate), new Date()) < 0
          ? 'expired' as const
          : differenceInDays(parseISO(permit.expirationDate), new Date()) <= 60
          ? 'expiring_soon' as const
          : 'active' as const,
    }));
    setPermits(updatedPermits);
  }, []);

  const activePermits = permits.filter((p) => p.status === 'active').length;
  const totalPermits = permits.length;
  const complianceScore = Math.round((activePermits / totalPermits) * 100);

  const statusConfig = {
    active: {
      color: 'bg-green-100 text-green-800 border-green-300 dark:bg-green-900/30 dark:text-green-300',
      icon: CheckCircle,
      label: 'Active',
    },
    expiring_soon: {
      color: 'bg-yellow-100 text-yellow-800 border-yellow-300 dark:bg-yellow-900/30 dark:text-yellow-300',
      icon: Clock,
      label: 'Expiring Soon',
    },
    expired: {
      color: 'bg-red-100 text-red-800 border-red-300 dark:bg-red-900/30 dark:text-red-300',
      icon: AlertCircle,
      label: 'Expired',
    },
  };

  return (
    <div className="space-y-6">
      {/* Overview Cards */}
      <div className="grid md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-green-500 to-green-600 text-white rounded-lg p-6">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium opacity-90">Compliance Score</h3>
            <TrendingUp className="w-6 h-6" />
          </div>
          <p className="text-4xl font-bold">{complianceScore}%</p>
          <p className="text-sm opacity-75 mt-1">
            {activePermits} of {totalPermits} permits current
          </p>
        </div>

        <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-lg p-6">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium opacity-90">Active Permits</h3>
            <CheckCircle className="w-6 h-6" />
          </div>
          <p className="text-4xl font-bold">{activePermits}</p>
          <p className="text-sm opacity-75 mt-1">All requirements met</p>
        </div>

        <div className="bg-gradient-to-br from-yellow-500 to-yellow-600 text-white rounded-lg p-6">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium opacity-90">Expiring Soon</h3>
            <Clock className="w-6 h-6" />
          </div>
          <p className="text-4xl font-bold">
            {permits.filter((p) => p.status === 'expiring_soon').length}
          </p>
          <p className="text-sm opacity-75 mt-1">Requires attention</p>
        </div>
      </div>

      {/* Permit Cards */}
      <div className="grid gap-6">
        {permits.map((permit) => {
          const StatusIcon = statusConfig[permit.status].icon;

          return (
            <div
              key={permit.id}
              className={`bg-white dark:bg-slate-800 rounded-lg shadow-lg p-6 border-2 ${
                permit.status === 'expired'
                  ? 'border-red-300 dark:border-red-800'
                  : permit.status === 'expiring_soon'
                  ? 'border-yellow-300 dark:border-yellow-800'
                  : 'border-transparent'
              }`}
            >
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-start gap-3 mb-3">
                    <Shield className="w-6 h-6 text-blue-600 dark:text-blue-400 mt-1" />
                    <div>
                      <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
                        {permit.name}
                      </h3>
                      <div className="flex items-center gap-2 mb-3">
                        <StatusIcon className="w-5 h-5" />
                        <span
                          className={`px-3 py-1 rounded-full text-sm font-semibold border ${statusConfig[permit.status].color}`}
                        >
                          {statusConfig[permit.status].label}
                        </span>
                        {permit.daysUntilExpiration >= 0 ? (
                          <span className="text-sm text-slate-600 dark:text-slate-400">
                            Expires in {permit.daysUntilExpiration} days
                          </span>
                        ) : (
                          <span className="text-sm text-red-600 dark:text-red-400 font-semibold">
                            Expired {Math.abs(permit.daysUntilExpiration)} days ago
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Issue Date
                      </p>
                      <p className="text-slate-600 dark:text-slate-400">
                        {format(parseISO(permit.issueDate), 'MMM d, yyyy')}
                      </p>
                    </div>
                    <div>
                      <p className="font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Expiration Date
                      </p>
                      <p className="text-slate-600 dark:text-slate-400">
                        {format(parseISO(permit.expirationDate), 'MMM d, yyyy')}
                      </p>
                    </div>
                    <div>
                      <p className="font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Renewal Cost
                      </p>
                      <p className="text-green-600 dark:text-green-400 font-semibold">
                        ${permit.renewalCost}
                      </p>
                    </div>
                    <div>
                      <p className="font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Documents on File
                      </p>
                      <p className="text-slate-600 dark:text-slate-400">{permit.documents.length}</p>
                    </div>
                  </div>

                  <div className="mt-4">
                    <p className="font-semibold text-slate-700 dark:text-slate-300 mb-2">
                      Required For
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {permit.requiredFor.map((req, idx) => (
                        <span
                          key={idx}
                          className="px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-full text-xs font-medium"
                        >
                          {req}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <a
                    href={permit.renewalLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium whitespace-nowrap"
                  >
                    Renew Online
                    <ExternalLink className="w-4 h-4" />
                  </a>
                  {permit.status === 'expired' && (
                    <button className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm font-medium">
                      Urgent: Renew Now
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Achievement Badge */}
      {complianceScore === 100 && (
        <div className="bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-lg p-8 text-center">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-white/20 rounded-full mb-4">
            <CheckCircle className="w-12 h-12" />
          </div>
          <h3 className="text-2xl font-bold mb-2">Perfect Compliance!</h3>
          <p className="text-green-100">All permits are current and up to date</p>
        </div>
      )}
    </div>
  );
}
