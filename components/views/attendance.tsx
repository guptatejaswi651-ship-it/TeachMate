"use client";

import { useState, useEffect } from "react";
import {
  type Student,
  type AttendanceRecord,
} from "@/lib/storage";

const CLASSES = ["Class 7", "Class 8", "Class 9", "Class 10"];

type AttendanceViewProps = {
  students: Student[];
  attendance: AttendanceRecord[];
  setAttendance: (a: AttendanceRecord[]) => void;
};

export default function AttendanceView({ students, attendance, setAttendance }: AttendanceViewProps) {
  const [selectedClass, setSelectedClass] = useState("Class 9");
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0]);
  const [statusMap, setStatusMap] = useState<Record<string, "Present" | "Absent">>({});
  const [saved, setSaved] = useState(false);

  const classStudents = students.filter((s) => s.className === selectedClass && s.status === "Active");

  // Initialize status map from existing attendance for selected date/class
  const initStatusMap = () => {
    const map: Record<string, "Present" | "Absent"> = {};
    classStudents.forEach((s) => {
      const existing = attendance.find(
        (a) => a.studentId === s.id && a.date === selectedDate && a.className === selectedClass
      );
      map[s.id] = existing ? existing.status : "Present";
    });
    setStatusMap(map);
    setSaved(false);
  };

  // Re-init when class/date changes
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    initStatusMap();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedClass, selectedDate, students.length]);

  const toggleStatus = (studentId: string) => {
    setStatusMap((prev) => ({
      ...prev,
      [studentId]: prev[studentId] === "Present" ? "Absent" : "Present",
    }));
    setSaved(false);
  };

  const handleSave = () => {
    // Remove existing entries for this class/date, then add new ones
    const filtered = attendance.filter(
      (a) => !(a.className === selectedClass && a.date === selectedDate)
    );
    const newRecords: AttendanceRecord[] = classStudents.map((s) => ({
      id: `att-${s.id}-${selectedDate}`,
      studentId: s.id,
      className: selectedClass,
      date: selectedDate,
      status: statusMap[s.id] || "Present",
    }));
    const updated = [...filtered, ...newRecords];
    setAttendance(updated);
    setSaved(true);
  };

  const presentCount = Object.values(statusMap).filter((s) => s === "Present").length;
  const absentCount = Object.values(statusMap).filter((s) => s === "Absent").length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-teach-navy">Attendance</h1>
        <p className="text-sm text-teach-navy/60 mt-1">
          Mark and correct attendance — demo data stored in this browser.
        </p>
      </div>

      {/* Controls */}
      <div className="flex flex-col sm:flex-row gap-3">
        <select
          value={selectedClass}
          onChange={(e) => setSelectedClass(e.target.value)}
          className="rounded-xl border border-teach-soft-blue bg-white px-4 py-2.5 text-teach-navy focus:ring-2 focus:ring-teach-bright-blue focus:border-transparent outline-none transition-colors"
        >
          {CLASSES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <input
          type="date"
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
          className="rounded-xl border border-teach-soft-blue bg-white px-4 py-2.5 text-teach-navy focus:ring-2 focus:ring-teach-bright-blue focus:border-transparent outline-none transition-colors"
        />
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white/90 backdrop-blur-sm border border-teach-soft-blue/60 rounded-2xl p-5 shadow-sm">
          <p className="text-xs font-semibold text-teach-navy/50 uppercase tracking-wider mb-1">Total</p>
          <p className="text-2xl font-bold text-teach-navy">{classStudents.length}</p>
        </div>
        <div className="bg-white/90 backdrop-blur-sm border border-teach-soft-blue/60 rounded-2xl p-5 shadow-sm">
          <p className="text-xs font-semibold text-teach-navy/50 uppercase tracking-wider mb-1">Present</p>
          <p className="text-2xl font-bold text-teach-bright-blue">{presentCount}</p>
        </div>
        <div className="bg-white/90 backdrop-blur-sm border border-teach-soft-blue/60 rounded-2xl p-5 shadow-sm">
          <p className="text-xs font-semibold text-teach-navy/50 uppercase tracking-wider mb-1">Absent</p>
          <p className="text-2xl font-bold text-amber-600">{absentCount}</p>
        </div>
      </div>

      {/* Student list */}
      <div className="bg-white/90 backdrop-blur-sm border border-teach-soft-blue/60 rounded-2xl shadow-sm overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-teach-soft-blue/50 border-b border-teach-soft-blue/30">
              <th className="px-6 py-3 text-xs font-semibold text-teach-navy/50 uppercase tracking-wider">Student</th>
              <th className="px-6 py-3 text-xs font-semibold text-teach-navy/50 uppercase tracking-wider">ID</th>
              <th className="px-6 py-3 text-xs font-semibold text-teach-navy/50 uppercase tracking-wider">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-teach-soft-blue/30">
            {classStudents.map((s) => (
              <tr key={s.id} className="hover:bg-teach-soft-blue/20 transition-colors">
                <td className="px-6 py-4 text-sm font-medium text-teach-navy">{s.name}</td>
                <td className="px-6 py-4 text-sm text-teach-navy/70">{s.studentId}</td>
                <td className="px-6 py-4">
                  <button
                    onClick={() => toggleStatus(s.id)}
                    className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                      statusMap[s.id] === "Present"
                        ? "bg-teach-soft-blue text-teach-navy hover:bg-teach-bright-blue/20"
                        : "bg-amber-100 text-amber-700 hover:bg-amber-200"
                    }`}
                  >
                    {statusMap[s.id] || "Present"}
                  </button>
                </td>
              </tr>
            ))}
            {classStudents.length === 0 && (
              <tr>
                <td colSpan={3} className="px-6 py-8 text-center text-sm text-teach-navy/50">
                  No active students in this class.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="flex items-center gap-3">
        <button
          onClick={handleSave}
          className="px-6 py-2.5 bg-teach-navy text-white rounded-xl font-medium hover:bg-teach-bright-blue transition-colors"
        >
          Save Attendance
        </button>
        {saved && (
          <span className="text-sm text-teach-bright-blue font-medium">
            Attendance saved for {selectedDate}.
          </span>
        )}
      </div>

      <p className="text-xs text-teach-navy/50">
        Demo data only — attendance records are stored in this browser.
      </p>
    </div>
  );
}
