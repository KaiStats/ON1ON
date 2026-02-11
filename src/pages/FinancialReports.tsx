import { useState } from 'react';
import { PLStatementComponent } from '@/components/PLStatement';
import { PlaidLink } from '@/components/PlaidLink';
import { FileText, Building2 } from 'lucide-react';

export default function FinancialReports() {
  const [activeTab, setActiveTab] = useState<'pl' | 'bank'>('pl');

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Financial Reports</h1>
          <p className="text-gray-600">Professional financial statements and bank integration</p>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 mb-6">
          <div className="flex border-b border-gray-200">
            <button
              onClick={() => setActiveTab('pl')}
              className={`flex items-center gap-2 px-6 py-4 font-medium ${
                activeTab === 'pl'
                  ? 'border-b-2 border-blue-600 text-blue-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <FileText className="w-5 h-5" />
              <span>P&L Statements</span>
            </button>
            <button
              onClick={() => setActiveTab('bank')}
              className={`flex items-center gap-2 px-6 py-4 font-medium ${
                activeTab === 'bank'
                  ? 'border-b-2 border-blue-600 text-blue-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Building2 className="w-5 h-5" />
              <span>Bank Accounts</span>
            </button>
          </div>
        </div>

        {/* Content */}
        {activeTab === 'pl' ? (
          <PLStatementComponent />
        ) : (
          <PlaidLink />
        )}
      </div>
    </div>
  );
}
