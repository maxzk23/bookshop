"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { BookOpen, Calendar, MapPin, Users, ArrowRight } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export default function Home() {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    activeUsers: 0,
    availableRooms: 0,
    availableDesks: 0,
  });

  // Fetch live stats from API with 10s polling for real-time updates
  useEffect(() => {
    async function fetchStats() {
      try {
        const res = await fetch("/api/stats");
        if (res.ok) {
          const data = await res.json();
          setStats({
            activeUsers: data.activeUsers,
            availableRooms: data.availableRooms,
            availableDesks: data.availableDesks,
          });
        }
      } catch (e) {
        console.error("Failed to load home page stats:", e);
      }
    }

    fetchStats();
    const interval = setInterval(fetchStats, 10000); // Poll every 10 seconds
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex-1 flex flex-col justify-center relative overflow-hidden pb-16">
      {/* Decorative gradient blobs */}
      <div className="absolute top-[-10%] right-[-5%] w-[450px] h-[450px] bg-indigo-400/20 rounded-full blur-[100px] pointer-events-none -z-10" />
      <div className="absolute bottom-[5%] left-[-10%] w-[350px] h-[350px] bg-cyan-400/15 rounded-full blur-[90px] pointer-events-none -z-10" />

      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-12 text-center">
        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight mb-6">
          <span className="block text-slate-900 leading-tight">
            จองพื้นที่เรียนรู้และห้องศึกษา
          </span>
          <span className="block bg-gradient-to-r from-indigo-600 via-indigo-500 to-cyan-500 bg-clip-text text-transparent leading-normal pb-2">
            ที่ตอบโจทย์ชีวิตนักศึกษา
          </span>
        </h1>
        
        <p className="max-w-2xl mx-auto text-base sm:text-lg text-slate-600 mb-8 leading-relaxed">
          หมดกังวลเรื่องหาที่อ่านหนังสือไม่ได้ ค้นหาและจองห้องศึกษากลุ่ม โต๊ะทำงานเดี่ยว หรือพื้นที่เงียบสงบในห้องสมุดแบบเรียลไทม์ผ่านมือถือของคุณได้ทันที
        </p>

        <div className="flex justify-center">
          <Link
            href={user ? "/booking" : "/login"}
            className="flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3.5 rounded-xl font-semibold text-base shadow-lg shadow-indigo-600/25 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-200"
          >
            <Calendar className="w-5 h-5" />
            จองห้องและโต๊ะทำงาน
          </Link>
        </div>
      </div>

      {/* Live Statistics Panel */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 mb-16 w-full">
        <div className="glass-panel rounded-2xl p-6 sm:p-8 grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-8 shadow-lg divide-y sm:divide-y-0 sm:divide-x divide-slate-200/55 dark:divide-slate-800/55">
          <div className="text-center pb-6 sm:pb-0">
            <p className="text-3xl sm:text-4xl font-extrabold text-indigo-600 dark:text-indigo-400">
              {stats.activeUsers}
            </p>
            <div className="flex items-center justify-center gap-1.5 mt-1 text-slate-500 dark:text-slate-400 text-xs sm:text-sm font-medium">
              <Users className="w-4 h-4 text-indigo-500" />
              <span>ผู้ใช้งานขณะนี้</span>
            </div>
          </div>
          
          <div className="text-center py-6 sm:py-0">
            <p className="text-3xl sm:text-4xl font-extrabold text-indigo-600 dark:text-indigo-400">
              {stats.availableRooms}
            </p>
            <div className="flex items-center justify-center gap-1.5 mt-1 text-slate-500 dark:text-slate-400 text-xs sm:text-sm font-medium">
              <MapPin className="w-4 h-4 text-cyan-500" />
              <span>ห้องศึกษาว่าง</span>
            </div>
          </div>

          <div className="text-center pt-6 sm:pt-0">
            <p className="text-3xl sm:text-4xl font-extrabold text-indigo-600 dark:text-indigo-400">
              {stats.availableDesks}
            </p>
            <div className="flex items-center justify-center gap-1.5 mt-1 text-slate-500 dark:text-slate-400 text-xs sm:text-sm font-medium">
              <MapPin className="w-4 h-4 text-emerald-500" />
              <span>โต๊ะทำงานเดี่ยวว่าง</span>
            </div>
          </div>
        </div>
      </div>

      {/* Feature Section */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <h2 className="text-2xl sm:text-3xl font-extrabold text-center mb-10 text-slate-900">
          สิ่งที่คุณสามารถทำได้ใน BookWork
        </h2>
        
        <div className="grid md:grid-cols-2 gap-8">
          {/* Card 1 */}
          <div className="glass-card rounded-2xl p-6 flex flex-col h-full">
            <div className="w-12 h-12 rounded-xl bg-indigo-500/10 text-indigo-600 flex items-center justify-center mb-5 border border-indigo-500/10">
              <Calendar className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold mb-2 text-slate-900">
              จองห้องศึกษากลุ่มและเดี่ยว
            </h3>
            <p className="text-sm text-slate-500 mb-6 flex-1">
              มีทีวี จออัจฉริยะ และไวท์บอร์ดสำหรับเรียนรู้ร่วมกัน จองล่วงหน้าได้ตลอด 24 ชั่วโมง และเข้าใช้งานตามคิวด้วยบาร์โค้ดสแกนผ่านแผงควบคุมสมาชิก
            </p>
            <Link
              href={user ? "/booking" : "/login"}
              className="inline-flex items-center gap-1.5 text-sm font-bold text-indigo-600 hover:gap-2.5 transition-all"
            >
              <span>เริ่มจองห้อง</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Card 2 */}
          <div className="glass-card rounded-2xl p-6 flex flex-col h-full">
            <div className="w-12 h-12 rounded-xl bg-cyan-500/10 text-cyan-600 flex items-center justify-center mb-5 border border-cyan-500/10">
              <MapPin className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold mb-2 text-slate-900">
              จองที่นั่งเดี่ยว / Quiet Zone
            </h3>
            <p className="text-sm text-slate-500 mb-6 flex-1">
              ต้องการสมาธิทำงานเงียบๆ หรือไม่? จองที่นั่งริมหน้าต่าง โต๊ะปลั๊กไฟครบครัน รับประกันที่นั่งสำหรับคุณทันทีที่ก้าวเข้าสู่ห้องสมุด
            </p>
            <Link
              href={user ? "/booking" : "/login"}
              className="inline-flex items-center gap-1.5 text-sm font-bold text-indigo-600 hover:gap-2.5 transition-all"
            >
              <span>ดูแผนผังโต๊ะ</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
