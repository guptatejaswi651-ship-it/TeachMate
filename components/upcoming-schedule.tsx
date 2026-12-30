"use client";

import { useState, useEffect } from "react";
import type { HomeworkItem } from "@/lib/storage";

type Props = { homework: HomeworkItem[] };

export default function UpcomingSchedule({ homework }: Props) {
  const [today, setToday] = useState("");
  useEffect(() => { setToday(new Date().toISOString().split("T")[0]); }, []);

  const items = homework
    .filter((h) => h.deadline && today && h.deadline >= today)
    .sort((a, b) => (a.deadline > b.deadline ? 1 : -1));

  if (items.length === 0) {
    return (
      <section className="bg-white/90 backdrop-blur-sm border border-teach-soft-blue/60 rounded-2xl p-6 shadow-sm mb-10">
        <h2 className="text-lg font-bold text-teach-navy mb-4">Upcoming Schedule</h2>
        <p className="text-sm text-teach-navy/60">No upcoming homework or tests.</p>
      </section>
    );
  }

  return (
    <section className="bg-white/90 backdrop-blur-sm border border-teach-soft-blue/60 rounded-2xl p-6 shadow-sm mb-10">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-bold text-teach-navy">Upcoming Schedule</h2>
        <span className="text-xs font-semibold text-teach-navy/60 uppercase tracking-wider">Live data</span>
      </div>
      <div className="overflow-x-auto border-b border-teach-soft-blue/50 pb-4">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="text-xs text-teach-navy/50 uppercase tracking-wider border-b border-teach-soft-blue/30">
              <th className="pb-3 font-medium text-teach-navy">Batch/Task</th>
              <th className="pb-3 font-medium text-teach-navy">Date</th>
              <th className="pb-3 font-medium text-teach-navy">Type</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-teach-soft-blue/30">
            {items.map((row) => (
              <tr key={row.id} className="text-sm">
                <td className="py-3 text-teach-navy font-medium">{row.task} — {row.className}</td>
                <td className="py-3 text-teach-navy/70">{row.deadline}</td>
                <td className="py-3 text-teach-navy/60">{row.type}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}