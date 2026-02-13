import { useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import EarlyWarningDashboard from '../components/EarlyWarningDashboard';
import { initializeDataSources } from '../lib/earlyWarning/dataSourceService';
import PageHeader from '../components/PageHeader';

export default function EarlyWarning() {
  const { user, loading, signOut } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !user) {
      navigate('/login');
    }
  }, [user, loading, navigate]);

  useEffect(() => {
    if (user) {
      // Initialize data sources for new users
      initializeDataSources(user.id).catch(err => {
        console.error('Error initializing data sources:', err);
      });
    }
  }, [user]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0a0a] via-[#1a1a2e] to-[#0a0a0a]">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <PageHeader
          title="Early Warning System"
          subtitle="AI-powered risk detection and business health monitoring"
          onLogout={signOut}
        />
      </div>
      <EarlyWarningDashboard />
    </div>
  );
}
