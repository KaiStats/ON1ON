import { useNavigate } from 'react-router-dom';
import { ArrowLeft, BookOpen, LogOut } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import ViolationReference from '../components/ViolationReference';

interface ViolationDatabaseProps {
  onBack?: () => void;
}

export default function ViolationDatabase({ onBack }: ViolationDatabaseProps) {
  const navigate = useNavigate();
  const { signOut } = useAuth();

  const handleLogout = async () => {
    await signOut();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <button
            onClick={onBack || (() => navigate(-1))}
            className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </button>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-4 py-2 text-red-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
          >
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-3 bg-blue-100 rounded-lg">
              <BookOpen className="w-6 h-6 text-blue-600" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900">Violation Reference Database</h1>
          </div>
          <p className="text-gray-600">
            Comprehensive guide to all 13 Las Vegas food truck violations with visual indicators, fines, and step-by-step fix instructions.
          </p>
        </div>

        <ViolationReference />
      </div>
    </div>
  );
}
