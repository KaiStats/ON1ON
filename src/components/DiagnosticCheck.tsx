import { AI_CONFIG, getApiKeyStatus } from '../config/aiConfig';
import { supabase } from '../lib/supabase';

export default function DiagnosticCheck() {
  const checkEnv = () => {
    console.log('=== ENVIRONMENT CHECK ===');

    const status = getApiKeyStatus();
    console.log('Anthropic Key exists:', status.anthropic);
    console.log('OpenAI Key exists:', status.openai);
    console.log('Brave Key exists:', status.braveSearch);
    console.log('Tavily Key exists:', status.tavily);
    console.log('Supabase URL:', import.meta.env.VITE_SUPABASE_URL?.substring(0, 30) + '...');

    const issues = [];
    if (!status.anthropic) issues.push('Anthropic API key missing');
    if (!status.openai) issues.push('OpenAI API key missing');
    if (!status.braveSearch) issues.push('Brave Search API key missing');
    if (!status.tavily) issues.push('Tavily API key missing');

    if (issues.length > 0) {
      console.error('❌ ISSUES FOUND:', issues);
    } else {
      console.log('✅ All API keys loaded correctly');
    }

    console.log('\nActual key prefixes (first 10 chars):');
    console.log('Anthropic:', AI_CONFIG.anthropic.apiKey?.substring(0, 10) || 'MISSING');
    console.log('OpenAI:', AI_CONFIG.openai.apiKey?.substring(0, 10) || 'MISSING');
    console.log('Brave:', AI_CONFIG.braveSearch.apiKey?.substring(0, 10) || 'MISSING');
    console.log('Tavily:', AI_CONFIG.tavily.apiKey?.substring(0, 10) || 'MISSING');
  };

  const checkSupabase = async () => {
    console.log('\n=== SUPABASE CHECK ===');
    try {
      const { data, error } = await supabase.auth.getSession();
      console.log('Supabase connection:', error ? '❌ Failed' : '✅ Success');
      console.log('Current user:', data?.session?.user?.email || 'Not logged in');

      const { data: tables, error: tablesError } = await supabase
        .from('user_profiles')
        .select('count')
        .limit(1);

      if (tablesError) {
        console.error('Database query error:', tablesError);
      } else {
        console.log('✅ Database connection working');
      }
    } catch (err) {
      console.error('❌ Supabase error:', err);
    }
  };

  const checkComponents = () => {
    console.log('\n=== COMPONENT CHECK ===');
    console.log('React version:', React.version);
    console.log('Window location:', window.location.href);
    console.log('Root element exists:', !!document.getElementById('root'));
  };

  return (
    <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] border-2 border-[#00D9FF]/50 rounded-lg shadow-[0_0_30px_rgba(0,217,255,0.2)] p-6 m-6">
      <h3 className="text-xl font-bold mb-4 text-white">Diagnostic Panel</h3>
      <div className="space-y-3">
        <button
          onClick={checkEnv}
          className="w-full px-4 py-3 bg-gradient-to-r from-[#00D9FF] to-[#00FF88] text-black font-bold rounded-lg hover:shadow-[0_0_25px_rgba(0,217,255,0.6)] transition-all transform hover:scale-105"
        >
          Check Environment Variables
        </button>
        <button
          onClick={checkSupabase}
          className="w-full px-4 py-3 bg-gradient-to-r from-[#00FF88] to-[#00D9FF] text-black font-bold rounded-lg hover:shadow-[0_0_25px_rgba(0,255,136,0.6)] transition-all transform hover:scale-105"
        >
          Check Supabase Connection
        </button>
        <button
          onClick={checkComponents}
          className="w-full px-4 py-3 bg-gradient-to-r from-[#FF6B35] to-[#FF006E] text-white font-bold rounded-lg hover:shadow-[0_0_25px_rgba(255,107,53,0.6)] transition-all transform hover:scale-105"
        >
          Check Components
        </button>
      </div>
      <p className="text-sm text-gray-400 mt-4">
        Open browser console (F12) to see detailed results
      </p>
    </div>
  );
}
