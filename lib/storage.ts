export type Student = {
  id: string;
  name: string;
  studentId: string;
  className: string;
  parentName: string;
  parentContact: string;
  admissionDate: string;
  status: "Active" | "Inactive";
};

export type AttendanceRecord = {
  id: string;
  studentId: string;
  className: string;
  date: string;
  status: "Present" | "Absent";
};

export type HomeworkItem = {
  id: string;
  className: string;
  subject: string;
  chapter: string;
  task: string;
  deadline: string;
  type: "homework" | "test" | "reminder";
};

export type FeePayment = {
  id: string;
  studentId: string;
  amount: number;
  date: string;
  mode: "Cash" | "UPI" | "Bank Transfer";
  note: string;
};

export type FeeRecord = {
  studentId: string;
  totalFee: number;
  payments: FeePayment[];
};

// Add to KEYS
const KEYS = {
  students: "teachmate-students",
  attendance: "teachmate-attendance",
  fees: "teachmate-fees",
  homework: "teachmate-homework",
};

function safeLoad<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed as T;
  } catch {
    return fallback;
  }
}

function safeSave<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage errors
  }
}

// Students
export function loadStudents(): Student[] {
  return safeLoad<Student[]>(KEYS.students, defaultStudents);
}

export function saveStudents(students: Student[]): void {
  safeSave(KEYS.students, students);
}

// Attendance
export function loadAttendance(): AttendanceRecord[] {
  return safeLoad<AttendanceRecord[]>(KEYS.attendance, []);
}

export function saveAttendance(records: AttendanceRecord[]): void {
  safeSave(KEYS.attendance, records);
}

// Fees
export function loadFees(): FeeRecord[] {
  return safeLoad<FeeRecord[]>(KEYS.fees, defaultFees);
}

export function saveFees(fees: FeeRecord[]): void {
  safeSave(KEYS.fees, fees);
}

// Default sample data
const defaultStudents: Student[] = [
  { id: "s1", name: "Rahul Sharma", studentId: "STU001", className: "Class 9", parentName: "Mr. Sharma", parentContact: "+91 98765 43210", admissionDate: "2026-01-15", status: "Active" },
  { id: "s2", name: "Priya Patel", studentId: "STU002", className: "Class 9", parentName: "Mrs. Patel", parentContact: "+91 98765 43211", admissionDate: "2026-01-20", status: "Active" },
  { id: "s3", name: "Amit Singh", studentId: "STU003", className: "Class 10", parentName: "Mr. Singh", parentContact: "+91 98765 43212", admissionDate: "2026-02-01", status: "Active" },
  { id: "s4", name: "Sneha Reddy", studentId: "STU004", className: "Class 10", parentName: "Mrs. Reddy", parentContact: "+91 98765 43213", admissionDate: "2026-02-10", status: "Active" },
  { id: "s5", name: "Vikram Joshi", studentId: "STU005", className: "Class 8", parentName: "Mr. Joshi", parentContact: "+91 98765 43214", admissionDate: "2026-03-01", status: "Inactive" },
  { id: "s6", name: "Rahul Verma", studentId: "STU006", className: "Class 9", parentName: "Mr. Verma", parentContact: "+91 98765 00001", admissionDate: "2026-01-10", status: "Active" },
  { id: "s7", name: "Ananya Singh", studentId: "STU007", className: "Class 9", parentName: "Mr. Singh", parentContact: "+91 98765 00002", admissionDate: "2026-01-12", status: "Active" },
];

const defaultFees: FeeRecord[] = [
  { studentId: "s1", totalFee: 2500, payments: [{ id: "p1", studentId: "s1", amount: 2500, date: "2026-12-15", mode: "Cash", note: "Full payment" }] },
  { studentId: "s2", totalFee: 2500, payments: [] },
  { studentId: "s3", totalFee: 3000, payments: [{ id: "p2", studentId: "s3", amount: 3000, date: "2026-12-15", mode: "UPI", note: "Full payment" }] },
  { studentId: "s4", totalFee: 3000, payments: [] },
  { studentId: "s5", totalFee: 2000, payments: [] },
  { studentId: "s6", totalFee: 2000, payments: [] },
  { studentId: "s7", totalFee: 1500, payments: [] },
];

export function generateStudentId(students: Student[]): string {
  const maxNum = students.reduce((max, s) => {
    const num = parseInt(s.studentId.replace("STU", ""), 10);
    return isNaN(num) ? max : Math.max(max, num);
  }, 0);
  return `STU${String(maxNum + 1).padStart(3, "0")}`;
}

// Class name normalization
// Canonical format: "Class N" (e.g., "Class 9")
// Accepts: "9", "Class 9", "class 9", "CLASS 9", "Class 9 "
export function normalizeClassName(value: string): string {
  const trimmed = value.trim();
  if (/^Class\s+\d+$/i.test(trimmed)) {
    return `Class ${trimmed.replace(/^Class\s*/i, "").trim()}`;
  }
  const numMatch = trimmed.match(/^(\d+)$/);
  if (numMatch) {
    return `Class ${numMatch[1]}`;
  }
  const classNumMatch = trimmed.match(/^class\s+(\d+)$/i);
  if (classNumMatch) {
    return `Class ${classNumMatch[1]}`;
  }
  return trimmed;
}

export function normalizeStudent(student: Student): Student {
  return {
    ...student,
    className: normalizeClassName(student.className),
  };
}

export function getFeeRecord(fees: FeeRecord[], studentId: string): FeeRecord | undefined {
  return fees.find((f) => f.studentId === studentId);
}

export function getPendingBalance(fee: FeeRecord | undefined): number {
  if (!fee) return 0;
  const paid = fee.payments.reduce((sum: number, p) => sum + p.amount, 0);
  return Math.max(0, fee.totalFee - paid);
}

export function getAttendanceSummary(attendance: AttendanceRecord[], studentId: string) {
  const records = attendance.filter((a) => a.studentId === studentId);
  const total = records.length;
  const present = records.filter((a) => a.status === "Present").length;
  const absent = total - present;
  const percentage = total > 0 ? Math.round((present / total) * 100) : 0;
  return { total, present, absent, percentage, records };
}

// Homework
export function loadHomework(): HomeworkItem[] {
  return safeLoad<HomeworkItem[]>(KEYS.homework, []);
}

export function saveHomework(items: HomeworkItem[]): void {
  safeSave(KEYS.homework, items);
}