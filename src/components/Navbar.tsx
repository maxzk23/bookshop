"use client";

import React, { useEffect, useState } from "react";
import Link from "next/navigation"; // Wait, in Next.js, Link is imported from 'next/link', NOT 'next/navigation'!
// Let's import it from 'next/link'! Yes: import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { BookOpen, Calendar, ShieldAlert, LogOut, LogIn, Menu, X, LayoutDashboard } from "lucide-react";

import LinkElement from "next/link"; // Re-mapped for clarity

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  // Enforce single light theme (blue & white)
  useEffect(() => {
    document.documentElement.classList.remove("dark");
    localStorage.setItem("theme", "light");
  }, []);

  const navLinks = [
    { href: "/booking", label: "จองพื้นที่/ห้อง", icon: Calendar, roles: ["MEMBER", "ADMIN"] },
    { href: "/dashboard", label: "แผงควบคุม", icon: LayoutDashboard, roles: ["MEMBER", "ADMIN"] },
    { href: "/admin", label: "ผู้ดูแลระบบ", icon: ShieldAlert, roles: ["ADMIN"] },
  ];

  const visibleLinks = navLinks.filter((link) => {
    if (!user) return link.roles.includes("GUEST");
    return link.roles.includes(user.role);
  });

  const isActive = (path: string) => pathname === path;

  return (
    <nav className="sticky top-0 z-40 w-full glass-panel border-b border-slate-200/50 dark:border-slate-800/50 transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center">
            <LinkElement href="/" className="flex items-center gap-2 group">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 to-cyan-500 flex items-center justify-center text-white shadow-md shadow-indigo-500/20 group-hover:scale-105 transition-transform duration-200">
                <BookOpen className="w-5.5 h-5.5" />
              </div>
              <span className="text-xl font-bold bg-gradient-to-r from-indigo-600 to-cyan-600 dark:from-indigo-400 dark:to-cyan-400 bg-clip-text text-transparent group-hover:opacity-90 transition-opacity">
                BookWork
              </span>
            </LinkElement>
          </div>

          {/* Desktop Nav Items */}
          <div className="hidden md:flex items-center gap-6">
            <div className="flex items-center gap-1.5">
              {visibleLinks.map((link) => {
                const Icon = link.icon;
                return (
                  <LinkElement
                    key={link.href}
                    href={link.href}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200
                      ${
                        isActive(link.href)
                          ? "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400"
                          : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/50"
                      }`}
                  >
                    <Icon className="w-4 h-4" />
                    {link.label}
                  </LinkElement>
                );
              })}
            </div>

            <div className="flex items-center gap-4 border-l border-slate-200 dark:border-slate-800 pl-6">
              {/* Login/Logout */}
              {user ? (
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="text-xs font-semibold text-indigo-600 dark:text-cyan-400">
                      {user.role === "ADMIN" ? "ผู้ดูแลระบบ" : "สมาชิก"}
                    </p>
                    <p className="text-sm font-medium text-slate-800 dark:text-slate-200 line-clamp-1 max-w-[120px]">
                      {user.name}
                    </p>
                  </div>
                  <button
                    onClick={logout}
                    className="flex items-center gap-1.5 bg-rose-500/10 hover:bg-rose-500 text-rose-600 hover:text-white dark:text-rose-400 dark:hover:text-white px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200"
                  >
                    <LogOut className="w-4 h-4" />
                    ออกจากระบบ
                  </button>
                </div>
              ) : (
                <LinkElement
                  href="/login"
                  className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium shadow-md shadow-indigo-600/20 hover:shadow-lg transition-all duration-200"
                >
                  <LogIn className="w-4 h-4" />
                  เข้าสู่ระบบ
                </LinkElement>
              )}
            </div>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center gap-3">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/55 rounded-lg"
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden glass-panel border-b border-slate-200/50 dark:border-slate-800/50 px-2 pt-2 pb-4 space-y-1 sm:px-3 animate-fade-in">
          {visibleLinks.map((link) => {
            const Icon = link.icon;
            return (
              <LinkElement
                key={link.href}
                href={link.href}
                onClick={() => setIsOpen(false)}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-base font-medium transition-all
                  ${
                    isActive(link.href)
                      ? "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400"
                      : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/50"
                  }`}
              >
                <Icon className="w-5 h-5" />
                {link.label}
              </LinkElement>
            );
          })}
          
          <div className="pt-4 pb-2 border-t border-slate-200 dark:border-slate-800 mt-4 px-3 flex flex-col gap-3">
            {user ? (
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-sm font-bold text-slate-800 dark:text-slate-200">{user.name}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{user.email}</p>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-xs font-semibold">
                    {user.role === "ADMIN" ? "ผู้ดูแลระบบ" : "สมาชิก"}
                  </span>
                </div>
                <button
                  onClick={() => {
                    setIsOpen(false);
                    logout();
                  }}
                  className="w-full flex items-center justify-center gap-2 bg-rose-500 text-white py-2 rounded-lg text-sm font-semibold shadow-md shadow-rose-500/10 hover:bg-rose-600 transition-all duration-200"
                >
                  <LogOut className="w-4 h-4" />
                  ออกจากระบบ
                </button>
              </div>
            ) : (
              <LinkElement
                href="/login"
                onClick={() => setIsOpen(false)}
                className="w-full flex items-center justify-center gap-2 bg-indigo-600 text-white py-2.5 rounded-lg text-sm font-semibold shadow-md shadow-indigo-600/20 hover:bg-indigo-700 transition-all"
              >
                <LogIn className="w-4 h-4" />
                เข้าสู่ระบบ
              </LinkElement>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};
