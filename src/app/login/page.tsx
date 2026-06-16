"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { KeyRound, Mail, User as UserIcon, BookOpen, ArrowRight } from "lucide-react";

export default function LoginPage() {
  const { user, login, register, loading } = useAuth();
  const { showToast } = useToast();
  const router = useRouter();

  const [isLoginTab, setIsLoginTab] = useState(true);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [formLoading, setFormLoading] = useState(false);

  // If already authenticated, redirect to dashboard
  useEffect(() => {
    if (!loading && user) {
      if (user.role === "ADMIN") {
        router.push("/admin");
      } else {
        router.push("/dashboard");
      }
    }
  }, [user, loading, router]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormLoading(true);

    if (isLoginTab) {
      // Login flow
      const res = await login(formData.email, formData.password);
      if (res.success) {
        showToast("ยินดีต้อนรับเข้าสู่ระบบ BookWork!", "success");
      } else {
        showToast(res.error || "เข้าสู่ระบบไม่สำเร็จ กรุณาลองใหม่อีกครั้ง", "error");
      }
    } else {
      // Register flow
      const res = await register(formData.name, formData.email, formData.password);
      if (res.success) {
        showToast("สมัครสมาชิกสำเร็จ! กรุณาเข้าสู่ระบบ", "success");
        setIsLoginTab(true); // Switch to login tab
        setFormData({ ...formData, password: "" }); // Clear password field
      } else {
        showToast(res.error || "สมัครสมาชิกไม่สำเร็จ กรุณาลองใหม่อีกครั้ง", "error");
      }
    }

    setFormLoading(false);
  };

  if (loading) {
    return (
      <div className="flex-grow flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">กำลังดาวน์โหลดข้อมูล...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-grow flex items-center justify-center px-4 py-16 relative overflow-hidden">
      {/* Background blur blobs */}
      <div className="absolute top-[20%] left-[10%] w-[300px] h-[300px] bg-indigo-500/10 rounded-full blur-[80px] pointer-events-none -z-10" />
      <div className="absolute bottom-[20%] right-[10%] w-[300px] h-[300px] bg-cyan-500/10 rounded-full blur-[80px] pointer-events-none -z-10" />

      <div className="w-full max-w-md glass-card rounded-2xl p-6 sm:p-8 shadow-xl">
        
        {/* Header */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-500 to-cyan-500 flex items-center justify-center text-white shadow-md shadow-indigo-500/20 mb-3">
            <BookOpen className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            {isLoginTab ? "เข้าสู่ระบบ BookWork" : "สมัครสมาชิกใหม่"}
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1.5 text-center">
            {isLoginTab ? "เข้าใช้งานเพื่อจองพื้นที่เรียนรู้และห้องศึกษากลุ่ม" : "ร่วมเป็นส่วนหนึ่งของระบบจองห้องสมุดอัจฉริยะ"}
          </p>
        </div>

        {/* Tabs */}
        <div className="flex p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl mb-6">
          <button
            onClick={() => setIsLoginTab(true)}
            className={`flex-1 text-center py-2.5 rounded-lg text-sm font-semibold transition-all duration-200
              ${
                isLoginTab
                  ? "bg-white dark:bg-slate-700 text-indigo-600 dark:text-white shadow-sm"
                  : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
              }`}
          >
            เข้าสู่ระบบ
          </button>
          <button
            onClick={() => setIsLoginTab(false)}
            className={`flex-1 text-center py-2.5 rounded-lg text-sm font-semibold transition-all duration-200
              ${
                !isLoginTab
                  ? "bg-white dark:bg-slate-700 text-indigo-600 dark:text-white shadow-sm"
                  : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
              }`}
          >
            สมัครสมาชิก
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          
          {!isLoginTab && (
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                ชื่อ - นามสกุล
              </label>
              <div className="relative">
                <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="text"
                  name="name"
                  required
                  placeholder="สมชาย ใจดี"
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 text-slate-900 dark:text-white placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all"
                />
              </div>
            </div>
          )}

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              อีเมล
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="email"
                name="email"
                required
                placeholder="example@bookwork.com"
                value={formData.email}
                onChange={handleChange}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 text-slate-900 dark:text-white placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              รหัสผ่าน
            </label>
            <div className="relative">
              <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="password"
                name="password"
                required
                placeholder="••••••••"
                value={formData.password}
                onChange={handleChange}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 text-slate-900 dark:text-white placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={formLoading}
            className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-600/50 text-white py-3 rounded-xl text-base font-semibold shadow-md shadow-indigo-600/20 hover:shadow-lg transition-all mt-6"
          >
            {formLoading ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <>
                <span>{isLoginTab ? "เข้าสู่ระบบ" : "ยืนยันการสมัคร"}</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Seed Info Box */}
        <div className="mt-8 p-4 bg-slate-100/50 border border-slate-200/50 rounded-xl text-xs text-slate-500 space-y-1">
          <p className="font-bold text-indigo-600 mb-1">บัญชีสำหรับทดลองใช้งาน (Seeded):</p>
          <div className="flex justify-between">
            <span>สมาชิก (Member):</span>
            <span className="font-semibold text-slate-700">member@bookwork.com / member123</span>
          </div>
          <div className="flex justify-between">
            <span>ผู้ดูแล (Admin):</span>
            <span className="font-semibold text-slate-700">admin@bookwork.com / admin123</span>
          </div>
        </div>

      </div>
    </div>
  );
}
