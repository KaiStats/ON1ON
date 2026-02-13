import React from 'react';
import { supabase } from '../lib/supabase';

export default function DiagnosticCheck() {
  const checkEnv = () => {
    console.log('=== ENVIRONMENT CHECK ===');

    console.log('Supabase URL:', import.meta.env.VITE_SUPABASE_URL?.substring(0, 30) + '...');
    console.log('Supabase Key exists:', !!import.meta.env.VITE_SUPABASE_ANON_KEY);

    if (!import.meta.env.VITE_SUPABASE_URL || !import.meta.env.VITE_SUPABASE_ANON_KEY) {
      console.error('❌ ISSUES FOUND: Supabase credentials missing');
    } else {
      console.log('✅ All frontend environment variables loaded correctly');
    }

    console.log('\nℹ️ AI API keys (Anthropic, OpenAI, Brave, Tavily) are handled server-side via Edge Functions');
  };

  const checkSupabase = async () => {
    console.log('\n=== SUPABASE CHECK ===');
    try {
      const { data, error } = await supabase.auth.getSession();
      console.log('Supabase connection:', error ? '❌ Failed' : '✅ Success');
      console.log('Current user:', data?.session?.user?.email || 'Not logged in');

      const { error: tablesError } = await supabase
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
