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

export default function OverviewCards({ students, attendance, fees, homework }: Props) {
  const [today, setToday] = useState("");
  useEffect(() => { setToday(new Date().toISOString().split("T")[0]); }, []);
  const presentToday = attendance.filter((a) => a.date === today && a.status === "Present").length;
  const pendingFeeStudents = fees.filter((f) => getPendingBalance(f) > 0).length;
  const pendingFeeAmount = fees.reduce((s, f) => s + getPendingBalance(f), 0);

  const cards = [
    { label: "Total Students", value: students.length, delta: `${students.filter((s) => s.status === "Active").length} active`, color: "teach-bright-blue" },
    { label: "Present Today", value: presentToday, delta: attendance.filter((a) => a.date === today && a.status === "Absent").length + " absent", color: "teach-navy" },
    { label: "Pending Fees", value: pendingFeeStudents, delta: `₹${pendingFeeAmount} outstanding`, color: "teach-warm-yellow" },
    { label: "Assignments", value: homework.length, delta: `${homework.filter((h) => h.type === "test").length} tests`, color: "teach-navy" },
  ];

  return (
    <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
      {cards.map((card) => (
        <div key={card.label} className="bg-white/90 backdrop-blur-sm border border-teach-soft-blue/60 rounded-2xl p-6 shadow-sm">
          <p className="text-sm text-teach-navy/60 mb-2">{card.label}</p>
          <p className="text-2xl font-bold text-teach-navy">{card.value}</p>
          <p className="text-xs text-teach-navy/60 mt-1">{card.delta}</p>
        </div>
      ))}
    </section>
  );
}
