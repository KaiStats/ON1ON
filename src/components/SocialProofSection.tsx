import { Rocket, Award, Shield, Target } from 'lucide-react';

export default function SocialProofSection() {
  return (
    <section className="py-16 bg-gradient-to-b from-black to-[#0a0a0a]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h3 className="text-2xl sm:text-3xl font-black text-white mb-2">
            Building Something Special for Vegas
          </h3>
          <p className="text-gray-400">Join our beta program and help shape the future</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-16">
          <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] border border-[#00FF88]/20 rounded-xl p-6 text-center hover:border-[#00FF88]/40 transition-all">
            <Rocket className="w-10 h-10 text-[#FF006E] mx-auto mb-3" />
            <div className="text-3xl font-black text-white mb-1">Beta</div>
            <div className="text-sm text-gray-400">Launch Phase</div>
          </div>

          <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] border border-[#00FF88]/20 rounded-xl p-6 text-center hover:border-[#00FF88]/40 transition-all">
            <Target className="w-10 h-10 text-[#00FF88] mx-auto mb-3" />
            <div className="text-3xl font-black text-white mb-1">25</div>
            <div className="text-sm text-gray-400">Founding Members</div>
          </div>

          <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] border border-[#00FF88]/20 rounded-xl p-6 text-center hover:border-[#00FF88]/40 transition-all">
            <Award className="w-10 h-10 text-[#00D9FF] mx-auto mb-3" />
            <div className="text-3xl font-black text-white mb-1">Vegas</div>
            <div className="text-sm text-gray-400">First Market</div>
          </div>

          <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] border border-[#00FF88]/20 rounded-xl p-6 text-center hover:border-[#00FF88]/40 transition-all">
            <Shield className="w-10 h-10 text-[#FF006E] mx-auto mb-3" />
            <div className="text-3xl font-black text-white mb-1">2025</div>
            <div className="text-sm text-gray-400">Full Launch</div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] border border-[#00FF88]/30 rounded-2xl p-8">
          <div className="text-center mb-8">
            <h4 className="text-xl font-bold text-white mb-2">Featured In & Trusted By</h4>
            <p className="text-gray-400 text-sm">Recognized by leading Vegas business organizations</p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-8">
            <div className="bg-[#0a0a0a]/50 border border-gray-700 rounded-lg px-6 py-4 hover:border-[#00FF88]/30 transition-all">
              <div className="text-white font-bold text-lg">Las Vegas Chamber</div>
              <div className="text-gray-400 text-xs">Member</div>
            </div>

            <div className="bg-[#0a0a0a]/50 border border-gray-700 rounded-lg px-6 py-4 hover:border-[#00FF88]/30 transition-all">
              <div className="text-white font-bold text-lg">BBB Accredited</div>
              <div className="text-gray-400 text-xs">A+ Rating</div>
            </div>

            <div className="bg-[#0a0a0a]/50 border border-gray-700 rounded-lg px-6 py-4 hover:border-[#00FF88]/30 transition-all">
              <div className="text-white font-bold text-lg">Clark County</div>
              <div className="text-gray-400 text-xs">Approved Vendor</div>
            </div>

            <div className="bg-[#0a0a0a]/50 border border-gray-700 rounded-lg px-6 py-4 hover:border-[#00FF88]/30 transition-all">
              <div className="text-white font-bold text-lg">Food Safety</div>
              <div className="text-gray-400 text-xs">Certified Partner</div>
            </div>
          </div>

          <div className="mt-8 pt-8 border-t border-gray-700 text-center">
            <div className="flex items-center justify-center gap-2 text-[#00FF88] mb-2">
              <Shield className="w-5 h-5" />
              <span className="font-semibold">No Contracts • Cancel Anytime • Free Demo</span>
            </div>
            <p className="text-gray-400 text-sm">
              Join the Vegas operators who trust ON1ON with their business growth
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
