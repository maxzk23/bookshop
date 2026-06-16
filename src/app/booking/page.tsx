"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { Calendar as CalendarIcon, Clock, MapPin, Users, Check, AlertCircle } from "lucide-react";

interface Resource {
  id: string;
  name: string;
  type: "ROOM" | "DESK";
  capacity: number;
  location: string;
  status: "AVAILABLE" | "MAINTENANCE";
}

interface Booking {
  id: string;
  resourceId: string;
  startTime: string;
  endTime: string;
  status: "PENDING" | "CONFIRMED" | "CANCELLED" | "COMPLETED";
}

// Fixed time slots for easy reservation (Asia/Bangkok local library hours)
const TIME_SLOTS = [
  { label: "08:00 - 10:00", start: "08:00", end: "10:00" },
  { label: "10:00 - 12:00", start: "10:00", end: "12:00" },
  { label: "12:00 - 14:00", start: "12:00", end: "14:00" },
  { label: "14:00 - 16:00", start: "14:00", end: "16:00" },
  { label: "16:00 - 18:00", start: "16:00", end: "18:00" },
  { label: "18:00 - 20:00", start: "18:00", end: "20:00" },
];

export default function BookingPage() {
  const { user, loading } = useAuth();
  const { showToast } = useToast();
  const router = useRouter();

  const [resources, setResources] = useState<Resource[]>([]);
  const [existingBookings, setExistingBookings] = useState<Booking[]>([]);
  const [pageLoading, setPageLoading] = useState(true);

  // Booking selections
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [selectedSlot, setSelectedSlot] = useState<typeof TIME_SLOTS[0] | null>(null);
  const [filterType, setFilterType] = useState<"ALL" | "ROOM" | "DESK">("ALL");
  const [bookingLoading, setBookingLoading] = useState(false);

  // Initialize date selection to local today
  useEffect(() => {
    const today = new Date();
    // Offset correction for local date string extraction
    const offset = today.getTimezoneOffset();
    const localToday = new Date(today.getTime() - (offset * 60 * 1000));
    setSelectedDate(localToday.toISOString().split("T")[0]);
    setSelectedSlot(TIME_SLOTS[1]); // default to 10:00 - 12:00
  }, []);

  const fetchData = async () => {
    try {
      const [resRes, bookingRes] = await Promise.all([
        fetch("/api/resources"),
        fetch("/api/bookings/space"),
      ]);

      if (resRes.ok && bookingRes.ok) {
        const resData = await resRes.json();
        const bookingData = await bookingRes.json();
        setResources(resData.resources || []);
        setExistingBookings(bookingData.bookings || []);
      }
    } catch (e) {
      console.error("Error fetching resources/bookings:", e);
      showToast("ไม่สามารถโหลดแผนผังที่นั่งได้", "error");
    } finally {
      setPageLoading(false);
    }
  };

  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.push("/login");
      } else {
        fetchData();
      }
    }
  }, [user, loading, router]);

  // Helper to determine if a space is occupied for the selected date & time slot
  const isResourceOccupied = (resourceId: string) => {
    if (!selectedDate || !selectedSlot) return false;

    // Construct local selection ISO-like strings in UTC
    // Selection date: YYYY-MM-DD
    // Slot start: HH:MM
    const selectStart = new Date(`${selectedDate}T${selectedSlot.start}:00+07:00`);
    const selectEnd = new Date(`${selectedDate}T${selectedSlot.end}:00+07:00`);

    return existingBookings.some((b) => {
      if (b.resourceId !== resourceId) return false;
      if (b.status === "CANCELLED" || b.status === "COMPLETED") return false;

      const bookStart = new Date(b.startTime);
      const bookEnd = new Date(b.endTime);

      // Overlap logic: selectStart < bookEnd AND selectEnd > bookStart
      return selectStart < bookEnd && selectEnd > bookStart;
    });
  };

  const handleBooking = async (resourceId: string, resourceName: string) => {
    if (!selectedDate || !selectedSlot) {
      showToast("กรุณาเลือกวันที่และเวลาจอง", "error");
      return;
    }

    setBookingLoading(true);

    const selectStart = new Date(`${selectedDate}T${selectedSlot.start}:00+07:00`);
    const selectEnd = new Date(`${selectedDate}T${selectedSlot.end}:00+07:00`);

    try {
      const res = await fetch("/api/bookings/space", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resourceId,
          startTime: selectStart.toISOString(),
          endTime: selectEnd.toISOString(),
        }),
      });

      const data = await res.json();

      if (res.ok) {
        showToast(`ส่งคำขอจอง ${resourceName} สำเร็จแล้ว!`, "success");
        router.push("/dashboard");
      } else {
        showToast(data.error || "จองพื้นที่ไม่สำเร็จ", "error");
      }
    } catch (e) {
      showToast("เชื่อมต่อระบบไม่สำเร็จ", "error");
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading || pageLoading) {
    return (
      <div className="flex-grow flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">กำลังโหลดรายการพื้นที่...</p>
        </div>
      </div>
    );
  }

  // Filter resources based on selection type
  const filteredResources = resources.filter((r) => {
    if (filterType === "ALL") return true;
    return r.type === filterType;
  });

  return (
    <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10 relative">
      <div className="absolute top-[20%] left-[-5%] w-[350px] h-[350px] bg-cyan-500/5 rounded-full blur-[100px] pointer-events-none -z-10" />

      {/* Header */}
      <div className="border-b border-slate-200 pb-6">
        <h1 className="text-3xl font-extrabold text-slate-900">จองพื้นที่การเรียนรู้</h1>
        <p className="text-slate-500 mt-1">เลือกวันที่ ช่วงเวลา และที่นั่งหรือห้องที่ว่างอยู่บนแผนผังด้านล่างเพื่อจองสิทธิ์เข้าใช้</p>
      </div>

      <div className="grid lg:grid-cols-4 gap-8 items-start">
        
        {/* Step 1 & 2 Sidebar: Date & Slot Selectors */}
        <div className="lg:col-span-1 space-y-6">
          
          {/* Date Picker Card */}
          <div className="glass-card rounded-2xl p-5 border border-slate-200/50 dark:border-slate-800/50 shadow">
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 flex items-center gap-1.5 mb-4">
              <CalendarIcon className="w-4 h-4" />
              1. เลือกวันเข้าใช้
            </h2>
            <input
              type="date"
              value={selectedDate}
              min={new Date().toISOString().split("T")[0]} // Disable past dates
              onChange={(e) => {
                setSelectedDate(e.target.value);
                // Refresh data to get fresh bookings for that date
                fetchData();
              }}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all font-semibold"
            />
          </div>

          {/* Time Slot Selector Card */}
          <div className="glass-card rounded-2xl p-5 border border-slate-200/50 dark:border-slate-800/50 shadow">
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 flex items-center gap-1.5 mb-4">
              <Clock className="w-4 h-4" />
              2. เลือกช่วงเวลา
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-1 gap-2.5">
              {TIME_SLOTS.map((slot) => {
                const isSelected = selectedSlot?.label === slot.label;
                return (
                  <button
                    key={slot.label}
                    onClick={() => setSelectedSlot(slot)}
                    className={`text-center lg:text-left px-4 py-3 rounded-xl border text-xs sm:text-sm font-bold transition-all duration-200
                      ${
                        isSelected
                          ? "bg-indigo-600 border-indigo-600 text-white shadow-md shadow-indigo-600/10"
                          : "border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300"
                      }`}
                  >
                    {slot.label}
                  </button>
                );
              })}
            </div>
          </div>

        </div>

        {/* Step 3: Interactive Resource Grid Map */}
        <div className="lg:col-span-3 space-y-6">
          
          {/* Map Controls */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white/40 dark:bg-slate-900/40 backdrop-blur border border-slate-200/50 dark:border-slate-800/50 p-4 rounded-2xl w-full overflow-hidden">
            <div className="flex gap-2 overflow-x-auto scrollbar-none whitespace-nowrap w-full sm:w-auto pb-1 sm:pb-0">
              {(["ALL", "ROOM", "DESK"] as const).map((type) => (
                <button
                  key={type}
                  onClick={() => setFilterType(type)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0
                    ${
                      filterType === type
                        ? "bg-indigo-600 text-white shadow-sm"
                        : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700"
                    }`}
                >
                  {type === "ALL" && "ทั้งหมด"}
                  {type === "ROOM" && "ห้องศึกษากลุ่ม"}
                  {type === "DESK" && "โต๊ะทำงานเดี่ยว"}
                </button>
              ))}
            </div>

            {/* Legend */}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
              <div className="flex items-center gap-1.5">
                <div className="w-3.5 h-3.5 rounded bg-emerald-500" />
                <span>ว่าง</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-3.5 h-3.5 rounded bg-rose-500" />
                <span>ไม่ว่าง</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-3.5 h-3.5 rounded bg-slate-300 dark:bg-slate-700" />
                <span>ปิดปรับปรุง</span>
              </div>
            </div>
          </div>

          {/* Interactive Map Layout Grid */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredResources.map((res) => {
              const isOccupied = isResourceOccupied(res.id);
              const isMaintenance = res.status === "MAINTENANCE";
              
              return (
                <div
                  key={res.id}
                  className={`glass-card rounded-2xl overflow-hidden flex flex-col border transition-all duration-300 shadow
                    ${
                      isMaintenance
                        ? "opacity-60 border-slate-200 dark:border-slate-800 pointer-events-none"
                        : isOccupied
                        ? "border-rose-500/25 bg-rose-500/5 dark:bg-rose-950/5"
                        : "border-slate-200/50 dark:border-slate-800/50 hover:border-emerald-500 hover:shadow-lg"
                    }`}
                >
                  {/* Card Header Color Ribbon */}
                  <div
                    className={`h-2.5 w-full
                      ${
                        isMaintenance
                          ? "bg-slate-400"
                          : isOccupied
                          ? "bg-rose-500"
                          : "bg-emerald-500"
                      }`}
                  />

                  {/* Card Info */}
                  <div className="p-5 flex-1 space-y-4 flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start gap-1.5">
                        <span className="text-[10px] font-extrabold uppercase bg-indigo-500/10 text-indigo-600 px-2 py-0.5 rounded border border-indigo-500/5">
                          {res.type === "ROOM" ? "ห้องศึกษากลุ่ม" : "โต๊ะทำงานเดี่ยว"}
                        </span>
                        <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full border
                          ${
                            isMaintenance
                              ? "bg-slate-100 text-slate-500 border-slate-200"
                              : isOccupied
                              ? "bg-rose-500/10 text-rose-600 border-rose-500/20"
                              : "bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
                          }`}
                        >
                          {isMaintenance ? "ปิดซ่อม" : isOccupied ? "จองแล้ว" : "ว่าง"}
                        </span>
                      </div>
                      
                      <h3 className="text-base font-extrabold mt-3 text-slate-800">{res.name}</h3>
                      
                      <div className="mt-3.5 space-y-1.5 text-xs text-slate-500">
                        <p className="flex items-center gap-1.5">
                          <Users className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                          รองรับสูงสุด: {res.capacity} คน
                        </p>
                        <p className="flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                          พิกัด: {res.location}
                        </p>
                      </div>
                    </div>

                    {/* Book Action Button */}
                    <div className="pt-4 border-t border-slate-100 dark:border-slate-800/80">
                      {isMaintenance ? (
                        <div className="w-full text-center text-xs font-bold text-slate-400 py-2 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-xl">
                          ปิดซ่อมชั่วคราว
                        </div>
                      ) : isOccupied ? (
                        <div className="w-full text-center text-xs font-bold text-rose-500 py-2 border border-rose-500/10 bg-rose-500/5 rounded-xl flex items-center justify-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5" />
                          ไม่ว่างในช่วงเวลานี้
                        </div>
                      ) : (
                        <button
                          onClick={() => handleBooking(res.id, res.name)}
                          disabled={bookingLoading}
                          className="w-full flex items-center justify-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white py-2 rounded-xl text-xs font-bold shadow-md shadow-emerald-600/10 hover:shadow-lg transition-all"
                        >
                          <Check className="w-3.5 h-3.5" />
                          จองพื้นที่นี้
                        </button>
                      )}
                    </div>
                  </div>

                </div>
              );
            })}
          </div>

        </div>

      </div>
    </div>
  );
}
