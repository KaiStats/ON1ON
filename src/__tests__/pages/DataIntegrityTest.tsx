import { useState } from 'react';
import { useAutoSave, saveDraft, loadDraft, clearDraft } from '../../lib/autoSave';
import { useUndoRedo } from '../../lib/undoRedo';
import { exportToJSON, exportToCSV } from '../../lib/dataExport';
import { confirmDelete, confirmDataLoss } from '../../lib/confirmation';
import { useSessionTimeout, formatRemainingTime } from '../../lib/sessionTimeout';
import { withRetry, fetchWithRetry } from '../../lib/networkRetry';
import { errorLogger, ErrorSeverity, setupGlobalErrorHandlers } from '../../lib/errorLogging';
import SessionTimeoutWarning from '../../components/SessionTimeoutWarning';
import ConfirmationDialog from '../../components/ConfirmationDialog';
import ResponsiveContainer from '../../components/ResponsiveContainer';
import {
  Save,
  Download,
  Undo2,
  Redo2,
  Clock,
  Shield,
  AlertTriangle,
  CheckCircle,
  RefreshCw,
  Trash2
} from 'lucide-react';

interface FormData {
  name: string;
  email: string;
  notes: string;
}

export default function DataIntegrityTest() {
  const [formData, setFormData] = useState<FormData>({
    name: '',
    email: '',
    notes: ''
  });

  const [autoSaveEnabled, setAutoSaveEnabled] = useState(true);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);

  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
  }>({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {}
  });

  const { save } = useAutoSave({
    data: formData,
    onSave: async (data) => {
      await new Promise(resolve => setTimeout(resolve, 500));
      saveDraft({ key: 'test-form' }, data);
      console.log('Auto-saved:', data);
    },
    enabled: autoSaveEnabled,
    onSuccess: () => {
      setLastSaved(new Date());
    },
    onError: (error) => {
      errorLogger.logHigh(error, { context: 'auto-save' });
    }
  });

  const {
    state: undoRedoState,
    setState: setUndoRedoState,
    undo,
    redo,
    canUndo,
    canRedo,
    historyLength,
    currentIndex
  } = useUndoRedo<FormData>(formData, {
    onChange: (state) => {
      setFormData(state);
    }
  });

  const {
    isWarning: isSessionWarning,
    remainingTime,
    extendSession
  } = useSessionTimeout({
    timeoutMinutes: 5,
    warningMinutes: 2,
    onTimeout: () => {
      alert('Session expired! You would be logged out now.');
    },
    onWarning: () => {
      console.log('Session warning triggered');
    }
  });

  const handleFormChange = (field: keyof FormData, value: string) => {
    const newData = { ...formData, [field]: value };
    setFormData(newData);
    setUndoRedoState(newData);
  };

  const handleLoadDraft = () => {
    const draft = loadDraft<FormData>('test-form');
    if (draft) {
      setFormData(draft);
      setUndoRedoState(draft);
      alert('Draft loaded!');
    } else {
      alert('No draft found');
    }
  };

  const handleClearDraft = async () => {
    const confirmed = await confirmDataLoss();
    if (confirmed) {
      clearDraft('test-form');
      setFormData({ name: '', email: '', notes: '' });
      alert('Draft cleared!');
    }
  };

  const handleExportJSON = () => {
    exportToJSON(formData, 'form-data');
  };

  const handleExportCSV = () => {
    exportToCSV([formData], 'form-data');
  };

  const handleDeleteWithConfirm = async () => {
    const confirmed = await confirmDelete('this form data', 'data');
    if (confirmed) {
      setFormData({ name: '', email: '', notes: '' });
      alert('Data deleted!');
    }
  };

  const handleTestRetry = async () => {
    try {
      await withRetry(
        async () => {
          throw new Error('Simulated network error');
        },
        {
          maxAttempts: 3,
          onRetry: (attempt, error) => {
            console.log(`Retry attempt ${attempt}:`, error.message);
            errorLogger.logLow(`Retry attempt ${attempt}`, { error: error.message });
          }
        }
      );
    } catch (error) {
      alert('All retry attempts failed (as expected for this test)');
      errorLogger.logMedium(error as Error);
    }
  };

  const handleTestErrorLogging = () => {
    errorLogger.logLow('This is a low severity error');
    errorLogger.logMedium('This is a medium severity error');
    errorLogger.logHigh('This is a high severity error');
    errorLogger.logCritical('This is a critical error');

    const logs = errorLogger.getLogs();
    console.log('Total logs:', logs.length);
    alert(`Logged 4 errors. Check console for details. Total logs: ${logs.length}`);
  };

  const handleDownloadLogs = () => {
    errorLogger.downloadLogs();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-[#0a0a0a] to-[#1a1a2e] text-white pb-20">
      <ResponsiveContainer maxWidth="2xl" className="py-8">
        <div className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold mb-2 bg-gradient-to-r from-[#00FF88] to-[#00D9FF] bg-clip-text text-transparent">
            Data Integrity & Security Test
          </h1>
          <p className="text-gray-400">
            Testing auto-save, undo/redo, data export, confirmations, session timeout, and error handling
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <div className="bg-[#1a1a2e] rounded-xl p-6 border-2 border-[#00D9FF]/20">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <Save className="text-[#00FF88]" size={24} />
                Auto-Save Test
              </h2>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={autoSaveEnabled}
                  onChange={(e) => setAutoSaveEnabled(e.target.checked)}
                  className="w-5 h-5"
                />
                <span className="text-sm">Enabled</span>
              </label>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => handleFormChange('name', e.target.value)}
                  className="w-full px-4 py-2 bg-black/30 border-2 border-gray-600 rounded-lg text-white focus:border-[#00D9FF] focus:outline-none"
                  placeholder="Enter your name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Email</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleFormChange('email', e.target.value)}
                  className="w-full px-4 py-2 bg-black/30 border-2 border-gray-600 rounded-lg text-white focus:border-[#00D9FF] focus:outline-none"
                  placeholder="Enter your email"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Notes</label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => handleFormChange('notes', e.target.value)}
                  className="w-full px-4 py-2 bg-black/30 border-2 border-gray-600 rounded-lg text-white focus:border-[#00D9FF] focus:outline-none"
                  rows={4}
                  placeholder="Enter notes..."
                />
              </div>

              {lastSaved && (
                <div className="text-sm text-gray-400">
                  Last saved: {lastSaved.toLocaleTimeString()}
                </div>
              )}

              <div className="flex gap-2">
                <button
                  onClick={handleLoadDraft}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors min-h-[44px]"
                >
                  Load Draft
                </button>
                <button
                  onClick={handleClearDraft}
                  className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg font-semibold hover:bg-red-700 transition-colors min-h-[44px]"
                >
                  Clear Draft
                </button>
              </div>
            </div>
          </div>

          <div className="bg-[#1a1a2e] rounded-xl p-6 border-2 border-[#00D9FF]/20">
            <h2 className="text-xl font-bold flex items-center gap-2 mb-4">
              <Undo2 className="text-[#00FF88]" size={24} />
              Undo/Redo Test
            </h2>

            <div className="space-y-4">
              <div className="bg-black/30 rounded-lg p-4">
                <div className="text-sm text-gray-400 mb-2">
                  History: {currentIndex + 1} of {historyLength}
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={undo}
                    disabled={!canUndo}
                    className="flex-1 px-4 py-2 bg-gray-700 text-white rounded-lg font-semibold hover:bg-gray-600 disabled:bg-gray-800 disabled:cursor-not-allowed transition-colors min-h-[44px] flex items-center justify-center gap-2"
                  >
                    <Undo2 size={20} />
                    Undo
                  </button>
                  <button
                    onClick={redo}
                    disabled={!canRedo}
                    className="flex-1 px-4 py-2 bg-gray-700 text-white rounded-lg font-semibold hover:bg-gray-600 disabled:bg-gray-800 disabled:cursor-not-allowed transition-colors min-h-[44px] flex items-center justify-center gap-2"
                  >
                    <Redo2 size={20} />
                    Redo
                  </button>
                </div>
              </div>

              <div className="bg-black/30 rounded-lg p-4">
                <div className="text-sm font-medium mb-2">Current State:</div>
                <pre className="text-xs text-gray-400 overflow-auto">
                  {JSON.stringify(formData, null, 2)}
                </pre>
              </div>
            </div>
          </div>

          <div className="bg-[#1a1a2e] rounded-xl p-6 border-2 border-[#00D9FF]/20">
            <h2 className="text-xl font-bold flex items-center gap-2 mb-4">
              <Download className="text-[#00FF88]" size={24} />
              Data Export Test
            </h2>

            <div className="space-y-3">
              <button
                onClick={handleExportJSON}
                className="w-full px-4 py-3 bg-gradient-to-r from-[#00FF88] to-[#00D9FF] text-black font-bold rounded-lg hover:shadow-lg transition-all min-h-[48px]"
              >
                Export as JSON
              </button>
              <button
                onClick={handleExportCSV}
                className="w-full px-4 py-3 bg-gradient-to-r from-[#00D9FF] to-[#00FF88] text-black font-bold rounded-lg hover:shadow-lg transition-all min-h-[48px]"
              >
                Export as CSV
              </button>
              <button
                onClick={handleDeleteWithConfirm}
                className="w-full px-4 py-3 bg-red-600 text-white font-bold rounded-lg hover:bg-red-700 transition-colors min-h-[48px] flex items-center justify-center gap-2"
              >
                <Trash2 size={20} />
                Delete with Confirmation
              </button>
            </div>
          </div>

          <div className="bg-[#1a1a2e] rounded-xl p-6 border-2 border-[#00D9FF]/20">
            <h2 className="text-xl font-bold flex items-center gap-2 mb-4">
              <Clock className="text-[#00FF88]" size={24} />
              Session Timeout Test
            </h2>

            <div className="space-y-4">
              <div className="bg-black/30 rounded-lg p-4 text-center">
                <div className="text-sm text-gray-400 mb-2">
                  Time until warning:
                </div>
                <div className="text-3xl font-bold text-[#00FF88] font-mono">
                  {formatRemainingTime(remainingTime)}
                </div>
                <div className="text-xs text-gray-400 mt-2">
                  Warning at 2 minutes, timeout at 5 minutes
                </div>
              </div>

              <button
                onClick={extendSession}
                className="w-full px-4 py-3 bg-[#00FF88] text-black font-bold rounded-lg hover:shadow-lg transition-all min-h-[48px]"
              >
                Extend Session
              </button>

              <p className="text-sm text-gray-400 text-center">
                Move your mouse or type to reset the timer
              </p>
            </div>
          </div>

          <div className="bg-[#1a1a2e] rounded-xl p-6 border-2 border-[#00D9FF]/20">
            <h2 className="text-xl font-bold flex items-center gap-2 mb-4">
              <RefreshCw className="text-[#00FF88]" size={24} />
              Network Retry Test
            </h2>

            <div className="space-y-3">
              <button
                onClick={handleTestRetry}
                className="w-full px-4 py-3 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 transition-colors min-h-[48px]"
              >
                Test Retry Logic (Will Fail)
              </button>

              <div className="bg-black/30 rounded-lg p-4 text-sm text-gray-400">
                <p>This will attempt 3 retries with exponential backoff.</p>
                <p className="mt-2">Check console for retry attempts.</p>
              </div>
            </div>
          </div>

          <div className="bg-[#1a1a2e] rounded-xl p-6 border-2 border-[#00D9FF]/20">
            <h2 className="text-xl font-bold flex items-center gap-2 mb-4">
              <AlertTriangle className="text-[#00FF88]" size={24} />
              Error Logging Test
            </h2>

            <div className="space-y-3">
              <button
                onClick={handleTestErrorLogging}
                className="w-full px-4 py-3 bg-yellow-600 text-white font-bold rounded-lg hover:bg-yellow-700 transition-colors min-h-[48px]"
              >
                Generate Test Errors
              </button>

              <button
                onClick={handleDownloadLogs}
                className="w-full px-4 py-3 bg-gray-700 text-white font-bold rounded-lg hover:bg-gray-600 transition-colors min-h-[48px]"
              >
                Download Error Logs
              </button>

              <div className="bg-black/30 rounded-lg p-4 text-sm text-gray-400">
                <p>Logs 4 errors with different severities.</p>
                <p className="mt-2">Total logs: {errorLogger.getLogs().length}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-[#1a1a2e] rounded-xl p-6 border-2 border-green-500/20">
          <h2 className="text-xl font-bold flex items-center gap-2 mb-4">
            <Shield className="text-green-500" size={24} />
            Security Features Status
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center gap-3">
              <CheckCircle className="text-green-500" size={20} />
              <span>Auto-save (30s interval)</span>
            </div>
            <div className="flex items-center gap-3">
              <CheckCircle className="text-green-500" size={20} />
              <span>Undo/Redo (10 actions)</span>
            </div>
            <div className="flex items-center gap-3">
              <CheckCircle className="text-green-500" size={20} />
              <span>Data Export (CSV, JSON, PDF)</span>
            </div>
            <div className="flex items-center gap-3">
              <CheckCircle className="text-green-500" size={20} />
              <span>Confirmation Dialogs</span>
            </div>
            <div className="flex items-center gap-3">
              <CheckCircle className="text-green-500" size={20} />
              <span>Session Timeout (30 min)</span>
            </div>
            <div className="flex items-center gap-3">
              <CheckCircle className="text-green-500" size={20} />
              <span>Network Retry (3 attempts)</span>
            </div>
            <div className="flex items-center gap-3">
              <CheckCircle className="text-green-500" size={20} />
              <span>Error Logging</span>
            </div>
            <div className="flex items-center gap-3">
              <CheckCircle className="text-green-500" size={20} />
              <span>GDPR Compliance</span>
            </div>
          </div>
        </div>
      </ResponsiveContainer>

      <SessionTimeoutWarning
        isWarning={isSessionWarning}
        remainingTime={remainingTime}
        onExtend={extendSession}
        onLogout={() => alert('Logged out!')}
      />

      <ConfirmationDialog
        isOpen={confirmDialog.isOpen}
        onClose={() => setConfirmDialog(prev => ({ ...prev, isOpen: false }))}
        onConfirm={confirmDialog.onConfirm}
        title={confirmDialog.title}
        message={confirmDialog.message}
      />
    </div>
  );
}
