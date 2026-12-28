"use client";

import { useEffect, useState } from "react";
import Sidebar from "@/components/sidebar";
import Header from "@/components/header";
import DashboardView from "@/components/views/dashboard";
import StudentsView from "@/components/views/students";
import AttendanceView from "@/components/views/attendance";
import HomeworkView from "@/components/views/homework";
import FeesView from "@/components/views/fees";
import ReportsView from "@/components/views/reports";
import SettingsView from "@/components/views/settings";
import UpdateHistory, { loadHistory, saveHistory } from "@/components/update-history";
import {
  type Student,
  loadStudents,
  saveStudents,
  normalizeStudent,
  type AttendanceRecord,
  loadAttendance,
  saveAttendance,
  type FeeRecord,
  loadFees,
  saveFees,
  type HomeworkItem,
  loadHomework,
  saveHomework,
} from "@/lib/storage";
import { type HistoryEntry } from "@/components/update-history";
import type { Interpretation } from "@/lib/parser";

type ViewName = "dashboard" | "students" | "attendance" | "homework" | "fees" | "reports" | "settings" | "history";

export default function TeachMateApp() {
  const [currentView, setCurrentView] = useState<ViewName>("dashboard");

  // Data state
  const [students, setStudents] = useState<Student[]>(() => loadStudents());
  const [attendance, setAttendance] = useState<AttendanceRecord[]>(() => loadAttendance());
  const [fees, setFees] = useState<FeeRecord[]>(() => loadFees());
  const [homework, setHomework] = useState<HomeworkItem[]>(() => loadHomework());
  const [history, setHistory] = useState<HistoryEntry[]>(() => loadHistory());

  const [loaded, setLoaded] = useState(false);
  const [editInstruction, setEditInstruction] = useState<string | null>(null);
  const [editOriginalId, setEditOriginalId] = useState<string | null>(null);

  // Load on mount
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setStudents(loadStudents().map(normalizeStudent));
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setAttendance(loadAttendance());
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setFees(loadFees());
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setHomework(loadHomework());
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setHistory(loadHistory());
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoaded(true);
  }, []);

  // Save on change (only after load)
  useEffect(() => {
    if (loaded) saveStudents(students);
  }, [students, loaded]);
  useEffect(() => {
    if (loaded) saveAttendance(attendance);
  }, [attendance, loaded]);
  useEffect(() => {
    if (loaded) saveFees(fees);
  }, [fees, loaded]);
  useEffect(() => {
    if (loaded) saveHomework(homework);
  }, [homework, loaded]);
  useEffect(() => {
    if (loaded) saveHistory(history);
  }, [history, loaded]);

  const handleUpdateConfirmed = (instruction: string, interpretation: Interpretation) => {
    const newEntry: HistoryEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      instruction,
      timestamp: new Date().toLocaleString("en-GB", {
        weekday: "short",
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }),
      activity: interpretation.activity,
      className: interpretation.className,
      subject: interpretation.subject,
      chapter: interpretation.chapter,
      deadline: interpretation.deadline,
      revisionOf: editOriginalId,
    };
    setHistory((prev) => [newEntry, ...prev]);
    setEditInstruction(null);
    setEditOriginalId(null);
  };

  const handleEditHistory = (instruction: string, originalId: string) => {
    setEditInstruction(instruction);
    setEditOriginalId(originalId);
    setCurrentView("dashboard");
  };

  const renderView = () => {
    switch (currentView) {
      case "dashboard":
        return (
          <DashboardView
            editInstruction={editInstruction}
            onUpdateConfirmed={handleUpdateConfirmed}
            students={students}
            setStudents={setStudents}
            attendance={attendance}
            setAttendance={setAttendance}
            fees={fees}
            setFees={setFees}
            homework={homework}
            setHomework={setHomework}
          />
        );
      case "students":
        return (
          <StudentsView
            students={students}
            setStudents={setStudents}
            attendance={attendance}
            fees={fees}
          />
        );
      case "attendance":
        return (
          <AttendanceView
            students={students}
            attendance={attendance}
            setAttendance={setAttendance}
          />
        );
      case "homework":
        return <HomeworkView homework={homework} setHomework={setHomework} />;
      case "fees":
        return (
          <FeesView
            students={students}
            fees={fees}
            setFees={setFees}
          />
        );
      case "reports":
        return <ReportsView />;
      case "settings":
        return <SettingsView />;
      case "history":
        return <UpdateHistory history={history} onEdit={handleEditHistory} />;
      default:
        return (
          <DashboardView
            editInstruction={editInstruction}
            onUpdateConfirmed={handleUpdateConfirmed}
            students={students}
            setStudents={setStudents}
            attendance={attendance}
            setAttendance={setAttendance}
            fees={fees}
            setFees={setFees}
            homework={homework}
            setHomework={setHomework}
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-teach-soft-blue text-teach-navy font-sans">
      <Sidebar activeView={currentView} onViewChange={setCurrentView} />

      <div className="lg:pl-64 flex flex-col min-h-screen">
        <Header />
        <main className="flex-1 overflow-y-auto">
          <div className="px-4 sm:px-6 lg:px-8 pb-24 lg:pb-12">
            {renderView()}
          </div>
        </main>
      </div>
    </div>
  );
}
