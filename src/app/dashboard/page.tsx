"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { Calendar, Clock, AlertCircle, X, RefreshCw } from "lucide-react";

interface SpaceBooking {
  id: string;
  resourceId: string;
  startTime: string;
  endTime: string;
  status: "PENDING" | "CONFIRMED" | "CANCELLED" | "COMPLETED";
  resource: {
    name: string;
    type: "ROOM" | "DESK";
    location: string;
  };
}

export default function DashboardPage() {
  const { user, loading } = useAuth();
  const { showToast } = useToast();
  const router = useRouter();

  const [spaceBookings, setSpaceBookings] = useState<SpaceBooking[]>([]);
  const [dataLoading, setDataLoading] = useState(true);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

  const fetchDashboardData = async () => {
    try {
      const spaceRes = await fetch("/api/bookings/space");

      if (spaceRes.ok) {
        const spaceData = await spaceRes.json();
        setSpaceBookings(spaceData.bookings || []);
      }
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
      showToast("ไม่สามารถดึงข้อมูลแผงควบคุมได้", "error");
    } finally {
      setDataLoading(false);
    }
  };

  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.push("/login");
      } else {
        fetchDashboardData();
      }
    }
  }, [user, loading, router]);

  const handleCancelSpaceBooking = async (id: string) => {
    setActionLoadingId(id);
    try {
      const res = await fetch(`/api/bookings/space/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "CANCELLED" }),
      });

      if (res.ok) {
        showToast("ยกเลิกการจองพื้นที่สำเร็จแล้ว", "success");
        setSpaceBookings((prev) =>
          prev.map((b) => (b.id === id ? { ...b, status: "CANCELLED" } : b))
        );
      } else {
        const data = await res.json();
        showToast(data.error || "ยกเลิกไม่สำเร็จ", "error");
      }
    } catch (e) {
      showToast("เกิดข้อผิดพลาดในการเชื่อมต่อ", "error");
    } finally {
      setActionLoadingId(null);
    }
  };

  // Time format helper (Converts UTC timestamp to local Bangkok display string)
  const formatDateTime = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleString("th-TH", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "Asia/Bangkok",
    });
  };

  if (loading || dataLoading) {
    return (
      <div className="flex-grow flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">กำลังดาวน์โหลดข้อมูลแผงควบคุม...</p>
        </div>
      </div>
    );
  }

  // Filter active/upcoming bookings
  const activeSpaces = spaceBookings.filter((b) => b.status === "PENDING" || b.status === "CONFIRMED");
  const pastSpaces = spaceBookings.filter((b) => b.status === "CANCELLED" || b.status === "COMPLETED");

  return (
    <div className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10 relative">
      <div className="absolute top-[10%] right-[5%] w-[350px] h-[350px] bg-indigo-500/5 rounded-full blur-[100px] pointer-events-none -z-10" />

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-200 pb-6">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900">แผงควบคุมสมาชิก</h1>
          <p className="text-slate-500 mt-1">ยินดีต้อนรับคุณ {user?.name} | ตรวจสอบบัตรผ่านและคิวจองของคุณได้ที่นี่</p>
        </div>
        <button
          onClick={() => {
            setDataLoading(true);
            fetchDashboardData();
          }}
          className="flex items-center gap-1.5 px-4 py-2 border border-slate-200 rounded-xl hover:bg-slate-100 text-sm font-semibold transition-colors"
        >
          <RefreshCw className="w-4 h-4" />
          รีเฟรชข้อมูล
        </button>
      </div>

      {/* Active Space Bookings */}
      <div className="space-y-6">
        <h2 className="text-xl font-bold flex items-center gap-2 text-slate-900 dark:text-white">
          <Calendar className="w-5 h-5 text-indigo-500" />
          การจองพื้นที่ที่กำลังดำเนินการ
        </h2>

        {activeSpaces.length === 0 ? (
          <div className="p-12 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl text-center text-slate-500">
            <AlertCircle className="w-8 h-8 mx-auto mb-3 opacity-60 text-slate-400" />
            <p className="text-sm font-medium">คุณไม่มีการจองห้องหรือที่นั่งที่กำลังใช้งานในขณะนี้</p>
            <button
              onClick={() => router.push("/booking")}
              className="mt-4 inline-flex items-center gap-1 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold px-4 py-2 rounded-lg shadow-md transition-colors"
            >
              เริ่มจองพื้นที่ใหม่
            </button>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-6">
            {activeSpaces.map((booking) => (
              <div key={booking.id} className="glass-card rounded-2xl overflow-hidden flex flex-col border border-slate-200/60 dark:border-slate-800/60 shadow-lg">
                
                {/* Ticket Header */}
                <div className="bg-indigo-600 p-4 text-white flex justify-between items-center">
                  <div>
                    <span className="text-xs uppercase font-extrabold tracking-wider bg-white/20 px-2 py-0.5 rounded">
                      {booking.resource.type === "ROOM" ? "ห้องศึกษากลุ่ม" : "ที่นั่งทำงานเดี่ยว"}
                    </span>
                    <h3 className="text-lg font-bold mt-1 leading-tight">{booking.resource.name}</h3>
                  </div>
                  
                  <div className="text-right">
                    <span className={`text-xs font-extrabold px-2.5 py-1 rounded-full border
                      ${
                        booking.status === "CONFIRMED"
                          ? "bg-emerald-500/20 border-emerald-400 text-emerald-200"
                          : "bg-amber-500/20 border-amber-400 text-amber-200"
                      }`}
                    >
                      {booking.status === "CONFIRMED" ? "ยืนยันแล้ว" : "รออนุมัติ"}
                    </span>
                  </div>
                </div>

                {/* Ticket Body */}
                <div className="p-5 flex-1 space-y-4 text-sm text-slate-600 dark:text-slate-350">
                  <div className="flex items-start gap-2.5">
                    <Clock className="w-4 h-4 text-indigo-500 mt-0.5 shrink-0" />
                    <div>
                      <p className="font-bold text-slate-900 dark:text-white">วันและเวลาจอง</p>
                      <p className="text-xs mt-0.5">{formatDateTime(booking.startTime)}</p>
                      <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">ถึง {formatDateTime(booking.endTime)}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <Calendar className="w-4 h-4 text-indigo-500 mt-0.5 shrink-0" />
                    <div>
                      <p className="font-bold text-slate-900 dark:text-white">สถานที่ตั้ง</p>
                      <p className="text-xs mt-0.5">{booking.resource.location}</p>
                    </div>
                  </div>

                  {/* Entry Pass Barcode (For visual WOW effect) */}
                  {booking.status === "CONFIRMED" && (
                    <div className="pt-3 border-t border-slate-200/50 dark:border-slate-800/50">
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 text-center">บัตรผ่านประตูห้องสมุด (Scan to Enter)</p>
                      <div className="relative h-14 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-2 flex items-center justify-center overflow-hidden">
                        {/* Scanning laser anim */}
                        <div className="scanner-laser"></div>
                        {/* Visual Barcode bars */}
                        <div className="flex gap-[2px] items-stretch h-full w-[80%] opacity-80 dark:opacity-90">
                          {[1, 3, 1, 2, 4, 1, 2, 3, 1, 4, 2, 1, 3, 2, 4, 1, 1, 3, 2, 1, 4, 2].map((w, idx) => (
                            <div
                              key={idx}
                              className="bg-slate-900 dark:bg-slate-100 shrink-0"
                              style={{ width: `${w * 1.5}px` }}
                            />
                          ))}
                        </div>
                      </div>
                      <p className="text-[10px] font-mono text-center mt-1 text-slate-400">{booking.id.substring(0, 18).toUpperCase()}</p>
                    </div>
                  )}
                </div>

                {/* Ticket Footer */}
                <div className="px-5 py-4 bg-slate-50 dark:bg-slate-900/40 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center">
                  <span className="text-xs text-slate-400">รหัสจอง: #{booking.id.substring(0, 6)}</span>
                  <button
                    onClick={() => handleCancelSpaceBooking(booking.id)}
                    disabled={actionLoadingId === booking.id}
                    className="flex items-center gap-1 hover:bg-rose-500/10 text-rose-500 px-3 py-1.5 rounded-lg text-xs font-bold transition-all border border-rose-500/10"
                  >
                    <X className="w-3.5 h-3.5" />
                    ยกเลิกการจอง
                  </button>
                </div>

              </div>
            ))}
          </div>
        )}
      </div>

      {/* Past Space Bookings */}
      {pastSpaces.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-slate-450 dark:text-slate-500 uppercase tracking-wider">ประวัติการจองพื้นที่</h3>
          <div className="glass-panel rounded-2xl overflow-hidden shadow">
            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {pastSpaces.map((booking) => (
                <div key={booking.id} className="p-4 flex items-center justify-between text-sm hover:bg-slate-50/50 dark:hover:bg-slate-800/10">
                  <div className="space-y-1">
                    <p className="font-semibold text-slate-800 dark:text-slate-200">{booking.resource.name}</p>
                    <p className="text-xs text-slate-400 dark:text-slate-500">
                      {formatDateTime(booking.startTime)} ({booking.resource.type === "ROOM" ? "ห้องศึกษากลุ่ม" : "โต๊ะเดี่ยว"})
                    </p>
                  </div>
                  <span className={`text-xs font-bold px-2 py-0.5 rounded
                    ${
                      booking.status === "COMPLETED"
                        ? "bg-slate-100 dark:bg-slate-800 text-slate-500"
                        : "bg-rose-500/10 text-rose-500"
                    }`}
                  >
                    {booking.status === "COMPLETED" ? "ใช้งานสำเร็จ" : "ยกเลิกแล้ว"}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
