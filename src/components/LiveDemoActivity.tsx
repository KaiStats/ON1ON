import { Users, Clock, CheckCircle, Flame } from 'lucide-react';

export default function LiveDemoActivity() {
  return (
    <section className="relative bg-gradient-to-b from-[#0a0a0a] to-[#1a1a2e] py-16 px-4">
      <div className="relative max-w-4xl mx-auto">
        <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] border border-[#00FF88]/30 rounded-2xl p-8">
          <h3 className="text-2xl font-black text-white mb-6 flex items-center gap-3">
            <span className="text-2xl">📅</span> Live Demo Activity
          </h3>

          <div className="space-y-4">
            <div className="flex items-center justify-between bg-[#0a0a0a]/50 rounded-lg p-4 border border-[#00D9FF]/20">
              <div className="flex items-center gap-3">
                <Users className="text-[#00D9FF]" size={24} />
                <span className="text-gray-300">7 demos already booked today</span>
              </div>
              <span className="bg-[#00FF88] text-black px-3 py-1 rounded-full text-xs font-bold">LIVE</span>
            </div>

            <div className="flex items-center justify-between bg-[#0a0a0a]/50 rounded-lg p-4 border border-[#FF006E]/20">
              <div className="flex items-center gap-3">
                <Flame className="text-[#FF006E]" size={24} />
                <span className="text-gray-300">Most popular time: 2-3pm PT (lunch break)</span>
              </div>
              <span className="text-[#FF006E] font-bold text-sm">🔥</span>
            </div>

            <div className="flex items-center justify-between bg-[#0a0a0a]/50 rounded-lg p-4 border border-[#00D9FF]/20">
              <div className="flex items-center gap-3">
                <Clock className="text-[#00D9FF]" size={24} />
                <span className="text-gray-300">Average booking: 48 hours out (book now for tomorrow)</span>
              </div>
              <span className="text-[#00D9FF] font-bold text-sm">⏰</span>
            </div>

            <div className="flex items-center justify-between bg-[#0a0a0a]/50 rounded-lg p-4 border border-[#00FF88]/20">
              <div className="flex items-center gap-3">
                <CheckCircle className="text-[#00FF88]" size={24} />
                <span className="text-gray-300">Beta program: Join the first 25 Vegas operators</span>
              </div>
              <span className="text-[#00FF88] font-bold text-sm">✅</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
