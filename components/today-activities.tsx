"use client";

import { useState, useEffect } from "react";
import type { HomeworkItem } from "@/lib/storage";

type Props = { homework: HomeworkItem[] };

export default function TodayActivities({ homework }: Props) {
  const [today, setToday] = useState("");
  useEffect(() => { setToday(new Date().toISOString().split("T")[0]); }, []);

  const items = homework
    .filter((h) => h.deadline && today && h.deadline >= today)
    .sort((a, b) => (a.deadline > b.deadline ? 1 : -1))
    .slice(0, 5);

  if (items.length === 0) {
    return (
      <section className="bg-white/90 backdrop-blur-sm border border-teach-soft-blue/60 rounded-2xl p-6 shadow-sm mb-10">
        <h2 className="text-lg font-bold text-teach-navy mb-4">Today's Activities</h2>
        <p className="text-sm text-teach-navy/60">No upcoming homework or tests.</p>
      </section>
    );
  }

  return (
    <section className="bg-white/90 backdrop-blur-sm border border-teach-soft-blue/60 rounded-2xl p-6 shadow-sm mb-10">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-bold text-teach-navy">Today's Activities</h2>
        <span className="text-xs font-semibold text-teach-navy/60 uppercase tracking-wider">Live data</span>
      </div>
      <div className="space-y-3">
        {items.map((item, i) => (
          <div key={item.id} className="flex items-center justify-between px-4 py-3 rounded-xl bg-teach-soft-blue/40 border border-teach-soft-blue/50">
            <div className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-lg bg-teach-navy flex items-center justify-center text-white text-xs font-bold">{String.fromCharCode(65 + i)}</span>
              <div>
                <p className="text-sm font-medium text-teach-navy">{item.task}</p>
                <p className="text-xs text-teach-navy/60">{item.className} · {item.subject}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-teach-soft-blue text-teach-navy">{item.deadline === today ? "Due today" : "Upcoming"}</span>
              <p className="text-xs text-teach-navy/60">{item.deadline}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}