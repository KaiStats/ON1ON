import { useState } from 'react';
import { MessageCircle, Phone, Mail, X } from 'lucide-react';

export default function SupportWidget() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {isOpen && (
        <div className="absolute bottom-20 right-0 w-80 max-w-[calc(100vw-2rem)] bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] border-2 border-[#00D9FF]/40 rounded-2xl shadow-[0_0_40px_rgba(0,217,255,0.3)] overflow-hidden animate-in slide-in-from-bottom-4 duration-200">
          <div className="bg-gradient-to-r from-[#00D9FF] to-[#00FF88] p-4 flex items-center justify-between">
            <div>
              <h4 className="text-black font-black text-lg">Need Help?</h4>
              <p className="text-black/70 text-xs">We're here for you</p>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="min-w-[48px] min-h-[48px] bg-black/20 hover:bg-black/30 rounded-full flex items-center justify-center transition-colors active:scale-95 focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2 focus:ring-offset-[#00D9FF]"
              aria-label="Close support panel"
            >
              <X className="text-black" size={18} />
            </button>
          </div>

          <div className="p-5 space-y-3">
            <div className="bg-[#0a0a0a]/50 border border-[#00FF88]/30 rounded-xl p-4 hover:border-[#00FF88]/60 transition-all">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-[#00FF88] to-[#00D9FF] rounded-lg flex items-center justify-center flex-shrink-0">
                  <Phone className="text-black" size={20} />
                </div>
                <div>
                  <strong className="text-white font-bold block mb-1">Call Now</strong>
                  <a href={`tel:${import.meta.env.VITE_SUPPORT_PHONE}`} className="text-[#00D9FF] hover:text-[#00FF88] transition-colors text-lg font-bold">
                    {import.meta.env.VITE_SUPPORT_PHONE?.replace('+1', '(').replace(/(\d{3})(\d{3})/, '$1) $2-') || '(725) 273-1842'}
                  </a>
                  <span className="block text-gray-400 text-xs mt-1">Mon-Fri 8am-6pm PST</span>
                </div>
              </div>
            </div>

            <div className="bg-[#0a0a0a]/50 border border-[#00D9FF]/30 rounded-xl p-4 hover:border-[#00D9FF]/60 transition-all">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-[#00D9FF] to-[#00FF88] rounded-lg flex items-center justify-center flex-shrink-0">
                  <Mail className="text-black" size={20} />
                </div>
                <div>
                  <strong className="text-white font-bold block mb-1">Email</strong>
                  <a href={`mailto:${import.meta.env.VITE_SUPPORT_EMAIL}`} className="text-[#00D9FF] hover:text-[#00FF88] transition-colors">
                    {import.meta.env.VITE_SUPPORT_EMAIL}
                  </a>
                  <span className="block text-gray-400 text-xs mt-1">~2 hour response time</span>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-[#00FF88]/10 to-[#00D9FF]/10 border-2 border-[#00FF88]/50 rounded-xl p-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 bg-[#00FF88] rounded-lg flex items-center justify-center flex-shrink-0 shadow-[0_0_20px_rgba(0,255,136,0.5)]">
                  <MessageCircle className="text-black" size={20} />
                </div>
                <div className="flex-1">
                  <strong className="text-white font-bold block mb-1">Live Chat</strong>
                  <button className="w-full mt-2 bg-gradient-to-r from-[#00FF88] to-[#00D9FF] text-black font-bold py-2 px-4 rounded-lg hover:shadow-[0_0_20px_rgba(0,255,136,0.4)] transition-all min-h-[48px] active:scale-95 focus:outline-none focus:ring-2 focus:ring-[#00FF88] focus:ring-offset-2 focus:ring-offset-[#0a0a0a]">
                    Start Chat Now
                  </button>
                  <div className="flex items-center gap-2 mt-2">
                    <div className="w-2 h-2 bg-[#00FF88] rounded-full animate-pulse"></div>
                    <span className="text-[#00FF88] text-xs font-bold">Online now</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="text-center pt-2">
              <p className="text-gray-500 text-xs">
                Average response time: <span className="text-[#00FF88] font-bold">3 minutes</span>
              </p>
            </div>
          </div>
        </div>
      )}

      <button
        onClick={() => setIsOpen(!isOpen)}
        className="group relative bg-gradient-to-r from-[#FF6B00] to-[#FF8C00] text-white px-6 py-4 rounded-full shadow-[0_0_30px_rgba(255,107,0,0.4)] hover:shadow-[0_0_40px_rgba(255,107,0,0.6)] transition-all duration-300 hover:scale-105 active:scale-95 flex items-center gap-3 min-h-[48px] focus:outline-none focus:ring-2 focus:ring-[#FF6B00] focus:ring-offset-2 focus:ring-offset-black"
        aria-label="Toggle support"
      >
        <MessageCircle className="text-white" size={24} />
        <span className="font-bold text-lg">Questions?</span>
        <div className="absolute -top-1 -right-1 w-4 h-4 bg-[#00FF88] rounded-full animate-pulse border-2 border-white"></div>
        <div className="absolute inset-0 rounded-full bg-gradient-to-r from-[#FF6B00] to-[#FF8C00] opacity-0 group-hover:opacity-100 blur-xl transition-opacity duration-300"></div>
      </button>
    </div>
  );
}
