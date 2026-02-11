import { Link } from 'react-router-dom';
import { Shield, Lock, Award, MapPin } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-gray-900 border-t border-gray-800">
      {/* Trust Badges Row */}
      <div className="border-b border-gray-800 py-6">
        <div className="container mx-auto px-6">
          <div className="flex flex-wrap justify-center items-center gap-8">
            <div className="flex items-center gap-2 text-gray-400">
              <Lock className="w-5 h-5 text-green-400" />
              <span className="text-sm">256-bit SSL Secured</span>
            </div>
            <div className="flex items-center gap-2 text-gray-400">
              <Shield className="w-5 h-5 text-blue-400" />
              <span className="text-sm">SOC 2 Compliant</span>
            </div>
            <div className="flex items-center gap-2 text-gray-400">
              <Award className="w-5 h-5 text-yellow-400" />
              <span className="text-sm">Vegas Chamber Member</span>
            </div>
            <div className="flex items-center gap-2 text-gray-400">
              <MapPin className="w-5 h-5 text-red-400" />
              <span className="text-sm">Made in Las Vegas</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer */}
      <div className="container mx-auto px-6 py-12">
        <div className="flex flex-col md:flex-row justify-between items-center gap-8">
          <div>
            <h3 className="text-2xl font-bold text-white mb-2">ON1ON.Live</h3>
            <p className="text-gray-400">
              The AI-Powered Business Advisor for Vegas Food Trucks
            </p>
          </div>

          <div className="flex items-center gap-6">
            <Link to="/privacy" className="text-gray-400 hover:text-white transition-colors">
              Privacy Policy
            </Link>
            <span className="text-gray-700">|</span>
            <Link to="/terms" className="text-gray-400 hover:text-white transition-colors">
              Terms
            </Link>
            <span className="text-gray-700">|</span>
            <a href="mailto:hello@on1on.live" className="text-gray-400 hover:text-white transition-colors">
              Contact
            </a>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-8 pt-8 text-center">
          <p className="text-gray-500">
            © 2024 ON1ON. Made in Las Vegas for Las Vegas food trucks. 🎰🌮
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
