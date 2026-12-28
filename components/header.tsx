"use client";

import { useState, useEffect } from "react";

export default function Header() {
  const [date, setDate] = useState("");

  useEffect(() => {
    const options: Intl.DateTimeFormatOptions = {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    };
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDate(new Date().toLocaleDateString("en-GB", options));
  }, []);

  return (
    <header className="sticky top-0 z-20 bg-white/80 backdrop-blur-md border-b border-teach-soft-blue/60">
      <div className="flex items-center justify-between gap-3 px-4 sm:px-6 lg:px-8 py-3">
        <div className="min-w-0">
          <h1 className="text-base sm:text-lg font-bold text-teach-navy truncate">Good morning, Teacher!</h1>
          <p className="text-xs sm:text-sm text-teach-navy/60 truncate">{date}</p>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            className="p-2 text-teach-navy/70 hover:text-teach-navy hover:bg-teach-soft-blue rounded-lg transition-colors"
            aria-label="Notifications"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
              <path d="M13.73 21a2 2 0 0 1-3.46 0" />
            </svg>
          </button>
          <div className="flex items-center gap-2 pl-2 sm:pl-3 border-l border-teach-soft-blue">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-medium text-teach-navy">Ms. Sharma</p>
              <p className="text-xs text-teach-navy/60">Class 9 Homeroom</p>
            </div>
            <div className="w-8 h-8 rounded-full bg-teach-bright-blue flex items-center justify-center text-white text-xs font-bold">
              MS
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}