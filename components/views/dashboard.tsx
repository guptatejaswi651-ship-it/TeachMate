"use client";

import OverviewCards from "@/components/overview-cards";
import QuickUpdate from "@/components/quick-update";
import TodayActivities from "@/components/today-activities";
import NeedsAttention from "@/components/needs-attention";
import UpcomingSchedule from "@/components/upcoming-schedule";
import type { Student, AttendanceRecord, FeeRecord, HomeworkItem } from "@/lib/storage";
import type { Interpretation } from "@/lib/parser";

type DashboardViewProps = {
  editInstruction: string | null;
  onUpdateConfirmed: (instruction: string, interpretation: Interpretation) => void;
  students: Student[];
  setStudents: (s: Student[]) => void;
  attendance: AttendanceRecord[];
  setAttendance: (a: AttendanceRecord[]) => void;
  fees: FeeRecord[];
  setFees: (f: FeeRecord[]) => void;
  homework: HomeworkItem[];
  setHomework: (h: HomeworkItem[]) => void;
};

export default function DashboardView({
  editInstruction,
  onUpdateConfirmed,
  students,
  setStudents,
  attendance,
  setAttendance,
  fees,
  setFees,
  homework,
  setHomework,
}: DashboardViewProps) {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-teach-navy">Dashboard</h1>
        <p className="text-sm text-teach-navy/60 mt-1">
          Your teaching day, organised.
        </p>
      </div>

      <OverviewCards students={students} attendance={attendance} fees={fees} homework={homework} />
      <QuickUpdate
        initialText={editInstruction}
        onUpdateConfirmed={onUpdateConfirmed}
        students={students}
        setStudents={setStudents}
        attendance={attendance}
        setAttendance={setAttendance}
        fees={fees}
        setFees={setFees}
        homework={homework}
        setHomework={setHomework}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <TodayActivities homework={homework} />
        <NeedsAttention students={students} attendance={attendance} fees={fees} homework={homework} />
      </div>

      <UpcomingSchedule homework={homework} />
    </div>
  );
}
