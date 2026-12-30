"use client";

import { useState, useEffect } from "react";
import type { Student, AttendanceRecord, FeeRecord, HomeworkItem } from "@/lib/storage";
import { getPendingBalance } from "@/lib/storage";

type Props = {
  students: Student[];
  attendance: AttendanceRecord[];
  fees: FeeRecord[];
  homework: HomeworkItem[];
};

export default function NeedsAttention({ students, attendance, fees, homework }: Props) {
  const [today, setToday] = useState("");
  useEffect(() => { setToday(new Date().toISOString().split("T")[0]); }, []);
  const pendingFeeStudents = fees.filter((f) => getPendingBalance(f) > 0).length;
  const pendingFeeAmount = fees.reduce((s, f) => s + getPendingBalance(f), 0);
  const absentToday = attendance.filter((a) => a.date === today && a.status === "Absent").length;
  const upcomingHomework = homework.filter((h) => h.deadline && h.deadline >= today).length;

  const items = [
    { label: "Pending fee payments", count: String(pendingFeeStudents), detail: `₹${pendingFeeAmount} outstanding`, icon: "💰" },
    { label: "Homework / tests assigned", count: String(homework.length), detail: `${upcomingHomework} upcoming deadlines`, icon: "📝" },
    { label: "Students absent today", count: String(absentToday), detail: "Attendance follow-up", icon: "⚠️" },
  ];

  return (
    <section className="bg-white/90 backdrop-blur-sm border border-teach-soft-blue/60 rounded-2xl p-6 shadow-sm mb-10">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-bold text-teach-navy">Needs Attention</h2>
        <span className="text-xs font-semibold text-teach-navy/60 uppercase tracking-wider">Live data</span>
      </div>
      <div className="space-y-3">
        {items.map((item) => (
          <div key={item.label} className="flex items-center justify-between px-4 py-3 rounded-xl border border-teach-soft-blue/50 bg-teach-soft-blue/30">
            <div className="flex items-center gap-3">
              <span className="text-xl">{item.icon}</span>
              <div>
                <p className="text-sm font-medium text-teach-navy">{item.label}</p>
                <p className="text-xs text-teach-navy/60">{item.detail}</p>
              </div>
            </div>
            <span className="text-xl font-bold text-teach-navy">{item.count}</span>
          </div>
        ))}
      </div>
    </section>
  );
}