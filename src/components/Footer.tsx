import React from "react";
import Link from "next/link";
import { BookOpen } from "lucide-react";

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-slate-200/50 dark:border-slate-800/50 bg-white/30 dark:bg-slate-900/30 backdrop-blur-md transition-colors py-8 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
        
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white">
            <BookOpen className="w-4 h-4" />
          </div>
          <span className="font-bold text-slate-800 dark:text-slate-200">BookWork</span>
        </div>

        <p className="text-sm text-slate-500 dark:text-slate-400 text-center md:text-left">
          © {new Date().getFullYear()} BookWork Library Booking System. All rights reserved.
        </p>

        <div className="flex gap-6 text-sm text-slate-500 dark:text-slate-400">
          <Link href="/booking" className="hover:text-indigo-600 dark:hover:text-cyan-400 transition-colors">
            จองพื้นที่
          </Link>
          <span className="text-slate-300 dark:text-slate-700">|</span>
          <span className="text-xs font-semibold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
            SQLite (Dev Only)
          </span>
        </div>

      </div>
    </footer>
  );
};
