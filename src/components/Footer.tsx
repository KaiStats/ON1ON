import { Zap } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="relative bg-vegas-gradient text-white py-12 px-4 border-t border-vegas-neon-cyan/30">
      {/* Subtle glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-32 bg-vegas-neon-cyan rounded-full filter blur-[100px] opacity-10"></div>

      <div className="relative max-w-5xl mx-auto text-center">
        <div className="inline-flex items-center gap-2 mb-4">
          <Zap className="text-vegas-neon-green" size={20} />
          <span className="text-xl font-bold">
            <span className="text-vegas-neon-cyan">ON1ON</span>
            <span className="text-white">.live</span>
          </span>
        </div>
        <p className="text-gray-400 mb-4">
          © 2024 ON1ON. Made in <span className="text-vegas-neon-green">Las Vegas</span> for Las Vegas food trucks.
        </p>
        <div className="flex justify-center space-x-6 text-gray-400">
          <a href="#" className="hover:text-vegas-neon-cyan transition-colors">
            Privacy Policy
          </a>
          <span>|</span>
          <a href="#" className="hover:text-vegas-neon-cyan transition-colors">
            Terms
          </a>
          <span>|</span>
          <a href="#" className="hover:text-vegas-neon-cyan transition-colors">
            Contact
          </a>
        </div>
      </div>
    </footer>
  );
}
