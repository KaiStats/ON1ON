import { Zap } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="relative bg-gradient-to-b from-[#1a1a2e] to-[#0a0a0a] text-white py-12 px-4 border-t border-[#00D9FF]/30">
      {/* Subtle glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-32 bg-[#00D9FF] rounded-full filter blur-[100px] opacity-10"></div>

      <div className="relative max-w-5xl mx-auto text-center">
        <div className="inline-flex items-center gap-2 mb-4">
          <Zap className="text-[#00FF88]" size={20} />
          <span className="text-xl font-bold">
            <span className="text-[#00D9FF]">ON1ON</span>
            <span className="text-white">.live</span>
          </span>
        </div>
        <p className="text-gray-400 mb-4">
          © 2024 ON1ON. Made in <span className="text-[#00FF88]">Las Vegas</span> for Las Vegas food trucks.
        </p>
        <div className="flex justify-center space-x-6 text-gray-400">
          <a href="#" className="hover:text-[#00D9FF] transition-colors">
            Privacy Policy
          </a>
          <span>|</span>
          <a href="#" className="hover:text-[#00D9FF] transition-colors">
            Terms
          </a>
          <span>|</span>
          <a href="#" className="hover:text-[#00D9FF] transition-colors">
            Contact
          </a>
        </div>
      </div>
    </footer>
  );
}
