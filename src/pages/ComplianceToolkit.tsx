import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Shield, Upload, CheckSquare, FileText, Bell, History, BookOpen } from 'lucide-react';
import PermitDashboard from '../components/compliance/PermitDashboard';
import DocumentManager from '../components/compliance/DocumentManager';
import ComplianceChecklist from '../components/compliance/ComplianceChecklist';
import ViolationScanner from '../components/compliance/ViolationScanner';
import ReminderSystem from '../components/compliance/ReminderSystem';
import FormsLibrary from '../components/compliance/FormsLibrary';
import ViolationHistory from '../components/compliance/ViolationHistory';
import EducationalResources from '../components/compliance/EducationalResources';
import PageHeader from '../components/PageHeader';

type Tab = 'permits' | 'documents' | 'checklist' | 'scanner' | 'reminders' | 'forms' | 'history' | 'resources';

export default function ComplianceToolkit() {
  const { signOut } = useAuth();
  const [activeTab, setActiveTab] = useState<Tab>('permits');

  const tabs = [
    { id: 'permits' as Tab, label: 'Permit Dashboard', icon: Shield },
    { id: 'documents' as Tab, label: 'Documents', icon: Upload },
    { id: 'checklist' as Tab, label: 'Compliance Checklist', icon: CheckSquare },
    { id: 'scanner' as Tab, label: 'Violation Scanner', icon: FileText },
    { id: 'reminders' as Tab, label: 'Reminders', icon: Bell },
    { id: 'forms' as Tab, label: 'Forms Library', icon: FileText },
    { id: 'history' as Tab, label: 'Violation History', icon: History },
    { id: 'resources' as Tab, label: 'Resources', icon: BookOpen },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0a0a] via-[#1a1a2e] to-[#0a0a0a]">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <PageHeader
          title="Compliance Toolkit"
          subtitle="Stay compliant with Clark County regulations and avoid costly violations"
          onLogout={signOut}
        />
      </div>

      {/* Header */}
      <div className="bg-gradient-to-r from-green-600 via-emerald-600 to-teal-600 text-white shadow-xl">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center gap-4">
            <Shield className="w-10 h-10" />
            <div>
              <h2 className="text-2xl font-bold">AI-Powered Compliance Scanner</h2>
              <p className="text-green-100">
                Automated violation detection and permit tracking
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white dark:bg-slate-800 shadow-md sticky top-0 z-40">
        <div className="container mx-auto px-4">
          <div className="flex gap-1 overflow-x-auto">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-4 font-semibold transition-colors whitespace-nowrap border-b-2 text-sm ${
                  activeTab === tab.id
                    ? 'border-green-600 text-green-600 dark:text-green-400'
                    : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 py-8">
        {activeTab === 'permits' && <PermitDashboard />}
        {activeTab === 'documents' && <DocumentManager />}
        {activeTab === 'checklist' && <ComplianceChecklist />}
        {activeTab === 'scanner' && <ViolationScanner />}
        {activeTab === 'reminders' && <ReminderSystem />}
        {activeTab === 'forms' && <FormsLibrary />}
        {activeTab === 'history' && <ViolationHistory />}
        {activeTab === 'resources' && <EducationalResources />}
      </div>

      {/* Footer */}
      <footer className="bg-slate-800 text-white mt-16 py-8">
        <div className="container mx-auto px-4 text-center">
          <p className="text-slate-400">
            Compliance Toolkit • Always verify requirements with Clark County officials
          </p>
          <p className="text-slate-500 text-sm mt-2">
            This tool is for informational purposes only
          </p>
        </div>
      </footer>
    </div>
  );
}
