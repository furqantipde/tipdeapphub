import React from 'react';
import { Link } from 'react-router-dom';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-white/10 bg-[#0B1020] mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="flex items-center gap-2.5">
            <img
              src="/logo.png"
              alt="TIPDE App Hub"
              className="w-8 h-8 rounded-lg object-cover bg-white p-0.5"
            />
            <div>
              <p className="font-bold text-sm">TIPDE APP HUB</p>
              <p className="text-xs text-slate-400">One platform. Every platform. Endless possibilities.</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-6 text-sm text-slate-400">
            <Link to="/explore" className="hover:text-white transition-colors">
              Explore Apps
            </Link>
            <Link to="/about" className="hover:text-white transition-colors">
              About Us
            </Link>
            <Link to="/privacy-policy" className="hover:text-white transition-colors">
              Privacy Policy
            </Link>
            <Link to="/terms" className="hover:text-white transition-colors">
              Terms of Service
            </Link>
            <Link to="/contact" className="hover:text-white transition-colors">
              Contact
            </Link>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-white/5 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} TIPDE. All rights reserved.</p>
          <p>
            Disclaimer: TIPDE reviews submissions, but does not guarantee every third-party application is free of risk. Always verify SHA-256 checksums.
          </p>
        </div>
      </div>
    </footer>
  );
};
