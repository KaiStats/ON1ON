import { useState } from 'react';
import { supabase } from '../../lib/supabase';

export default function SignupDiagnostic() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [truckName, setTruckName] = useState('Test Truck');
  const [logs, setLogs] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const addLog = (message: string) => {
    setLogs(prev => [...prev, `${new Date().toISOString()}: ${message}`]);
  };

  const testSignup = async () => {
    setLoading(true);
    setLogs([]);

    try {
      addLog('Starting signup test...');

      addLog(`Supabase URL: ${import.meta.env.VITE_SUPABASE_URL}`);
      addLog(`Anon Key exists: ${!!import.meta.env.VITE_SUPABASE_ANON_KEY}`);

      addLog('Calling supabase.auth.signUp...');
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            truck_name: truckName,
            phone_number: '',
          }
        }
      });

      if (error) {
        addLog(`ERROR: ${error.message}`);
        addLog(`Error details: ${JSON.stringify(error, null, 2)}`);
      } else {
        addLog(`SUCCESS: User created with ID: ${data.user?.id}`);
        addLog(`Has session: ${!!data.session}`);
        addLog(`User email: ${data.user?.email}`);

        if (data.user?.id) {
          await new Promise(resolve => setTimeout(resolve, 1000));

          addLog('Checking if profile was created...');
          const { data: profile, error: profileError } = await supabase
            .from('user_profiles')
            .select('*')
            .eq('id', data.user.id)
            .maybeSingle();

          if (profileError) {
            addLog(`Profile check error: ${profileError.message}`);
          } else if (profile) {
            addLog(`Profile found: ${JSON.stringify(profile, null, 2)}`);
          } else {
            addLog('Profile NOT found - this is the issue!');
          }
        }
      }
    } catch (err: any) {
      addLog(`EXCEPTION: ${err.message}`);
      addLog(`Stack: ${err.stack}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Signup Diagnostic Tool</h1>

        <div className="bg-gray-800 rounded-lg p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Test Signup</h2>

          <div className="space-y-4">
            <div>
              <label className="block text-sm mb-2">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-2 bg-gray-700 rounded"
                placeholder="test@example.com"
              />
            </div>

            <div>
              <label className="block text-sm mb-2">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-2 bg-gray-700 rounded"
                placeholder="minimum 8 characters"
                minLength={8}
              />
            </div>

            <div>
              <label className="block text-sm mb-2">Truck Name</label>
              <input
                type="text"
                value={truckName}
                onChange={(e) => setTruckName(e.target.value)}
                className="w-full px-4 py-2 bg-gray-700 rounded"
              />
            </div>

            <button
              onClick={testSignup}
              disabled={loading || !email || !password}
              className="w-full bg-blue-600 hover:bg-blue-700 px-6 py-3 rounded font-semibold disabled:opacity-50"
            >
              {loading ? 'Testing...' : 'Test Signup'}
            </button>
          </div>
        </div>

        <div className="bg-gray-800 rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4">Diagnostic Logs</h2>
          <div className="bg-black rounded p-4 font-mono text-sm space-y-1 max-h-96 overflow-y-auto">
            {logs.length === 0 ? (
              <div className="text-gray-500">No logs yet. Run a test to see results.</div>
            ) : (
              logs.map((log, i) => (
                <div key={i} className="text-green-400">{log}</div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
