"use client";

import { type HomeworkItem } from "@/lib/storage";

type HomeworkViewProps = {
  homework: HomeworkItem[];
};

export default function HomeworkView({ homework }: HomeworkViewProps) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-teach-navy">Homework & Tests</h1>
        <p className="text-sm text-teach-navy/60 mt-1">
        Sample assignments and tests — demo data stored in this browser.
        </p>
      </div>

      {homework.length === 0 && (
        <div className="bg-white/90 backdrop-blur-sm border border-teach-soft-blue/60 rounded-2xl p-8 text-center shadow-sm">
          <p className="text-sm text-teach-navy/60">
            No homework or tests recorded yet. Use the AI Assistant to add them.
          </p>
        </div>
      )}

      <div className="space-y-4">
        {homework.map((item) => (
          <div
            key={item.id}
            className="bg-white/90 backdrop-blur-sm border border-teach-soft-blue/60 rounded-2xl p-6 shadow-sm"
          >
            <div className="flex items-start justify-between mb-3">
              <div>
                <h3 className="text-lg font-bold text-teach-navy">{item.task}</h3>
                <p className="text-sm text-teach-navy/60">
                  {item.className} · {item.subject} · Chapter {item.chapter}
                </p>
              </div>
              <span
                className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                  item.type === "homework"
                    ? "bg-teach-soft-blue text-teach-navy"
                    : item.type === "test"
                    ? "bg-amber-100 text-amber-700"
                    : "bg-teach-navy/10 text-teach-navy"
                }`}
              >
                {item.type === "homework" ? "Homework" : item.type === "test" ? "Test" : "Reminder"}
              </span>
            </div>
            <p className="text-sm text-teach-navy/70">
              <span className="font-medium">Deadline:</span> {item.deadline}
            </p>
          </div>
        ))}
      </div>

      <p className="text-xs text-teach-navy/50">
        Demo data only — records stored in this browser.
      </p>
    </div>
  );
}
