"use client";

import { useState } from "react";

type ViewName = "dashboard" | "students" | "attendance" | "homework" | "fees" | "reports" | "settings" | "history";

const navItems: { name: string; view: ViewName; icon: keyof typeof icons }[] = [
  { name: "Dashboard", view: "dashboard", icon: "grid" },
  { name: "Students", view: "students", icon: "users" },
  { name: "Attendance", view: "attendance", icon: "clock" },
  { name: "Homework", view: "homework", icon: "bookOpen" },
  { name: "Fees", view: "fees", icon: "creditCard" },
  { name: "Reports", view: "reports", icon: "barChart" },
  { name: "Settings", view: "settings", icon: "sliders" },
  { name: "Update History", view: "history", icon: "clock" },
];

const primaryViews: ViewName[] = ["dashboard", "students", "attendance", "homework"];

const icons = {
  grid: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>
  ),
  users: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
  ),
  clock: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
  ),
  bookOpen: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
  ),
  creditCard: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>
  ),
  barChart: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="20" x2="12" y2="10"/><line x1="18" y1="20" x2="18" y2="4"/><line x1="6" y1="20" x2="6" y2="16"/></svg>
  ),
  sliders: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="5" x2="23" y2="5"/></svg>
  ),
  more: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/></svg>
  ),
};

function Icon({ name }: { name: keyof typeof icons }) {
  return <span className="inline-flex items-center justify-center">{icons[name]}</span>;
}

type SidebarProps = {
  activeView: ViewName;
  onViewChange: (view: ViewName) => void;
};

export default function Sidebar({ activeView, onViewChange }: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);

  const moreItems = navItems.filter((i) => !primaryViews.includes(i.view));
  const moreActive = moreItems.some((i) => i.view === activeView);

  const handleNav = (view: ViewName) => {
    onViewChange(view);
    setCollapsed(true);
    setMoreOpen(false);
  };

  return (
    <>
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-teach-navy/95 backdrop-blur-md text-white border-r border-teach-bright-blue/20 shadow-lg transition-transform duration-300 ${
          collapsed ? "-translate-x-full" : "translate-x-0"
        } lg:translate-x-0`}
      >
        <div className="flex items-center justify-between h-16 px-6 border-b border-teach-bright-blue/20">
          <button
            onClick={() => handleNav("dashboard")}
            className="flex items-center gap-2 text-white font-bold text-xl tracking-tight focus-visible:outline-none"
          >
            <span className="text-teach-warm-yellow">T</span>
            TeachMate
          </button>
          <button
            onClick={() => setCollapsed(true)}
            className="lg:hidden p-2 text-white/80 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
            aria-label="Close menu"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>

        <nav className="mt-4 px-3 space-y-1" aria-label="Primary">
          {navItems.map((item) => {
            const isActive = activeView === item.view;
            return (
              <button
                key={item.name}
                onClick={() => handleNav(item.view)}
                aria-current={isActive ? "page" : undefined}
                className={`flex items-center gap-3 w-full px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-teach-bright-blue text-white shadow-sm"
                    : "text-teach-soft-blue/90 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon name={item.icon} />
                <span>{item.name}</span>
              </button>
            );
          })}
        </nav>

        <div className="mt-auto px-6 pb-6 border-t border-teach-bright-blue/20 pt-4">
          <p className="text-xs text-teach-soft-blue/60 mb-3">VERSEHACK 1.0</p>
          <button className="w-full flex items-center justify-center gap-2 px-4 py-2 border border-teach-bright-blue/60 rounded-lg text-teach-bright-blue text-sm font-medium hover:bg-teach-bright-blue/10 transition-colors">
            <span>Log out</span>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
          </button>
        </div>
      </aside>

      <button
        onClick={() => setCollapsed(false)}
        className="fixed top-4 left-4 z-30 lg:hidden p-2.5 text-white bg-teach-navy rounded-lg shadow-md hover:bg-teach-navy/90 transition-colors"
        aria-label="Open menu"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="6" x2="20" y2="6"/><line x1="4" y1="18" x2="20" y2="18"/></svg>
      </button>

      {/* Mobile bottom navigation */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/90 backdrop-blur-md border-t border-teach-soft-blue/60 shadow-lg pb-[env(safe-area-inset-bottom)]" aria-label="Mobile">
        <div className="grid grid-cols-5">
          {navItems.filter((i) => primaryViews.includes(i.view)).map((item) => {
            const isActive = activeView === item.view;
            return (
              <button
                key={item.view}
                onClick={() => handleNav(item.view)}
                aria-current={isActive ? "page" : undefined}
                className={`flex flex-col items-center justify-center gap-1 py-2 text-xs font-medium transition-colors ${
                  isActive ? "text-teach-bright-blue" : "text-teach-slate hover:text-teach-navy"
                }`}
              >
                <Icon name={item.icon} />
                <span>{item.name}</span>
              </button>
            );
          })}
          <button
            onClick={() => setMoreOpen(true)}
            aria-haspopup="dialog"
            aria-expanded={moreOpen}
            className={`flex flex-col items-center justify-center gap-1 py-2 text-xs font-medium transition-colors ${
              moreActive ? "text-teach-bright-blue" : "text-teach-slate hover:text-teach-navy"
            }`}
          >
            <Icon name="more" />
            <span>More</span>
          </button>
        </div>
      </nav>

      {moreOpen && (
        <div className="lg:hidden fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="More navigation">
          <button
            className="absolute inset-0 bg-teach-navy/40"
            aria-label="Close menu"
            onClick={() => setMoreOpen(false)}
          />
          <div className="absolute bottom-0 inset-x-0 bg-white rounded-t-2xl shadow-xl p-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
            <div className="w-10 h-1 bg-teach-soft-blue rounded-full mx-auto mb-4" />
            <div className="grid grid-cols-2 gap-2">
              {moreItems.map((item) => {
                const isActive = activeView === item.view;
                return (
                  <button
                    key={item.view}
                    onClick={() => handleNav(item.view)}
                    aria-current={isActive ? "page" : undefined}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                      isActive
                        ? "bg-teach-bright-blue text-white"
                        : "text-teach-navy hover:bg-teach-soft-blue"
                    }`}
                  >
                    <Icon name={item.icon} />
                    <span>{item.name}</span>
                  </button>
                );
              })}
            </div>
            <button
              onClick={() => setMoreOpen(false)}
              className="mt-3 w-full py-2.5 rounded-lg border border-teach-soft-blue text-teach-slate text-sm font-medium hover:bg-teach-soft-blue transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </>
  );
}