"use client";

import { useState } from "react";
import {
  type Student,
  generateStudentId,
  normalizeClassName,
  getFeeRecord,
  getPendingBalance,
  getAttendanceSummary,
  type AttendanceRecord,
  type FeeRecord,
} from "@/lib/storage";

const CLASSES = ["Class 7", "Class 8", "Class 9", "Class 10"];

type StudentsViewProps = {
  students: Student[];
  setStudents: (s: Student[]) => void;
  attendance: AttendanceRecord[];
  fees: FeeRecord[];
};

export default function StudentsView({ students, setStudents, attendance, fees }: StudentsViewProps) {
  const [search, setSearch] = useState("");
  const [classFilter, setClassFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [viewingStudent, setViewingStudent] = useState<Student | null>(null);

  const saveAndSet = (updated: Student[]) => {
    setStudents(updated);
  };

  const filtered = students.filter((s) => {
    const matchesSearch =
      search === "" ||
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.studentId.toLowerCase().includes(search.toLowerCase());
    const matchesClass = classFilter === "All" || s.className === classFilter;
    const matchesStatus = statusFilter === "All" || s.status === statusFilter;
    return matchesSearch && matchesClass && matchesStatus;
  });

  const activeCount = students.filter((s) => s.status === "Active").length;
  const inactiveCount = students.filter((s) => s.status === "Inactive").length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-teach-navy">Students</h1>
          <p className="text-sm text-teach-navy/60 mt-1">
            Student records — demo data stored in this browser.
          </p>
        </div>
        <button
          onClick={() => setShowAddForm(true)}
          className="px-5 py-2.5 bg-teach-navy text-white rounded-xl font-medium hover:bg-teach-bright-blue transition-colors"
        >
          + Add Student
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white/90 backdrop-blur-sm border border-teach-soft-blue/60 rounded-2xl p-5 shadow-sm">
          <p className="text-xs font-semibold text-teach-navy/50 uppercase tracking-wider mb-1">Total Students</p>
          <p className="text-2xl font-bold text-teach-navy">{students.length}</p>
        </div>
        <div className="bg-white/90 backdrop-blur-sm border border-teach-soft-blue/60 rounded-2xl p-5 shadow-sm">
          <p className="text-xs font-semibold text-teach-navy/50 uppercase tracking-wider mb-1">Active</p>
          <p className="text-2xl font-bold text-teach-bright-blue">{activeCount}</p>
        </div>
        <div className="bg-white/90 backdrop-blur-sm border border-teach-soft-blue/60 rounded-2xl p-5 shadow-sm">
          <p className="text-xs font-semibold text-teach-navy/50 uppercase tracking-wider mb-1">Inactive</p>
          <p className="text-2xl font-bold text-teach-navy/60">{inactiveCount}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          placeholder="Search by name or student ID..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 rounded-xl border border-teach-soft-blue bg-white px-4 py-2.5 text-teach-navy placeholder-teach-navy/40 focus:ring-2 focus:ring-teach-bright-blue focus:border-transparent outline-none transition-colors"
        />
        <select
          value={classFilter}
          onChange={(e) => setClassFilter(e.target.value)}
          className="rounded-xl border border-teach-soft-blue bg-white px-4 py-2.5 text-teach-navy focus:ring-2 focus:ring-teach-bright-blue focus:border-transparent outline-none transition-colors"
        >
          <option value="All">All Classes</option>
          {CLASSES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-teach-soft-blue bg-white px-4 py-2.5 text-teach-navy focus:ring-2 focus:ring-teach-bright-blue focus:border-transparent outline-none transition-colors"
        >
          <option value="All">All Status</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
        </select>
      </div>

      {/* Student table */}
      <div className="bg-white/90 backdrop-blur-sm border border-teach-soft-blue/60 rounded-2xl shadow-sm overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-teach-soft-blue/50 border-b border-teach-soft-blue/30">
              <th className="px-6 py-3 text-xs font-semibold text-teach-navy/50 uppercase tracking-wider">Name</th>
              <th className="px-6 py-3 text-xs font-semibold text-teach-navy/50 uppercase tracking-wider">Student ID</th>
              <th className="px-6 py-3 text-xs font-semibold text-teach-navy/50 uppercase tracking-wider">Class</th>
              <th className="px-6 py-3 text-xs font-semibold text-teach-navy/50 uppercase tracking-wider">Contact</th>
              <th className="px-6 py-3 text-xs font-semibold text-teach-navy/50 uppercase tracking-wider">Attendance</th>
              <th className="px-6 py-3 text-xs font-semibold text-teach-navy/50 uppercase tracking-wider">Fee Status</th>
              <th className="px-6 py-3 text-xs font-semibold text-teach-navy/50 uppercase tracking-wider">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-teach-soft-blue/30">
            {filtered.map((student) => {
              const att = getAttendanceSummary(attendance, student.id);
              const fee = getFeeRecord(fees, student.id);
              const pending = getPendingBalance(fee);
              return (
                <tr
                  key={student.id}
                  className="hover:bg-teach-soft-blue/20 transition-colors cursor-pointer"
                  onClick={() => setViewingStudent(student)}
                >
                  <td className="px-6 py-4 text-sm font-medium text-teach-navy">{student.name}</td>
                  <td className="px-6 py-4 text-sm text-teach-navy/70">{student.studentId}</td>
                  <td className="px-6 py-4 text-sm text-teach-navy/70">{student.className}</td>
                  <td className="px-6 py-4 text-sm text-teach-navy/70">{student.parentContact || "—"}</td>
                  <td className="px-6 py-4 text-sm text-teach-navy/70">
                    {att.total > 0 ? `${att.percentage}%` : "—"}
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                        pending > 0 ? "bg-amber-100 text-amber-700" : "bg-teach-soft-blue text-teach-navy"
                      }`}
                    >
                      {pending > 0 ? "Pending" : "Paid"}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                        student.status === "Active"
                          ? "bg-teach-soft-blue text-teach-navy"
                          : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {student.status}
                    </span>
                  </td>
                </tr>
              );
            })}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={7} className="px-6 py-8 text-center text-sm text-teach-navy/50">
                  No students found matching your filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <p className="text-xs text-teach-navy/50">
        Demo data only — click a student row to view their profile.
      </p>

      {/* Add Student Modal */}
      {showAddForm && (
        <StudentForm
          title="Add Student"
          student={null}
          students={students}
          onSave={(s) => {
            saveAndSet([...students, s]);
            setShowAddForm(false);
          }}
          onCancel={() => setShowAddForm(false)}
        />
      )}

      {/* Edit Student Modal */}
      {editingStudent && (
        <StudentForm
          title="Edit Student"
          student={editingStudent}
          students={students}
          onSave={(s) => {
            saveAndSet(students.map((st) => (st.id === s.id ? s : st)));
            setEditingStudent(null);
          }}
          onCancel={() => setEditingStudent(null)}
        />
      )}

      {/* Student Profile Modal */}
      {viewingStudent && (
        <StudentProfile
          student={viewingStudent}
          students={students}
          attendance={attendance}
          fees={fees}
          onClose={() => setViewingStudent(null)}
          onEdit={() => {
            setEditingStudent(viewingStudent);
            setViewingStudent(null);
          }}
        />
      )}
    </div>
  );
}

/* ---------- Student Form ---------- */

type StudentFormProps = {
  title: string;
  student: Student | null;
  students: Student[];
  onSave: (s: Student) => void;
  onCancel: () => void;
};

function StudentForm({ title, student, students, onSave, onCancel }: StudentFormProps) {
  const [name, setName] = useState(student?.name || "");
  const [className, setClassName] = useState(student?.className || "Class 9");
  const [parentName, setParentName] = useState(student?.parentName || "");
  const [parentContact, setParentContact] = useState(student?.parentContact || "");
  const [admissionDate, setAdmissionDate] = useState(student?.admissionDate || "");
  const [status, setStatus] = useState<"Active" | "Inactive">(student?.status || "Active");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!name.trim()) errs.name = "Student name is required.";
    if (!parentName.trim()) errs.parentName = "Parent/guardian name is required.";
    if (!admissionDate) errs.admissionDate = "Admission date is required.";
    // Duplicate student ID check (only for new students)
    if (!student) {
      const newId = generateStudentId(students);
      if (students.some((s) => s.studentId === newId)) {
        errs.studentId = "Duplicate student ID generated. Please try again.";
      }
    }
    return errs;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    const newStudent: Student = {
      id: student?.id || `s${Date.now()}`,
      name: name.trim(),
      studentId: student?.studentId || generateStudentId(students),
      className: normalizeClassName(className),
      parentName: parentName.trim(),
      parentContact: parentContact.trim(),
      admissionDate,
      status,
    };

    onSave(newStudent);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto">
        <h2 className="text-xl font-bold text-teach-navy mb-4">{title}</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-teach-navy mb-1">Student Name *</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-teach-soft-blue bg-teach-soft-blue/30 px-4 py-2.5 text-teach-navy focus:ring-2 focus:ring-teach-bright-blue focus:border-transparent outline-none transition-colors"
            />
            {errors.name && <p className="text-xs text-red-600 mt-1">{errors.name}</p>}
          </div>

          {student && (
            <div>
              <label className="block text-sm font-medium text-teach-navy mb-1">Student ID</label>
              <input
                type="text"
                value={student.studentId}
                disabled
                className="w-full rounded-xl border border-teach-soft-blue bg-gray-100 px-4 py-2.5 text-teach-navy/60 cursor-not-allowed"
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-teach-navy mb-1">Class/Batch *</label>
            <select
              value={className}
              onChange={(e) => setClassName(e.target.value)}
              className="w-full rounded-xl border border-teach-soft-blue bg-teach-soft-blue/30 px-4 py-2.5 text-teach-navy focus:ring-2 focus:ring-teach-bright-blue focus:border-transparent outline-none transition-colors"
            >
              {CLASSES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-teach-navy mb-1">Parent/Guardian Name *</label>
            <input
              type="text"
              value={parentName}
              onChange={(e) => setParentName(e.target.value)}
              className="w-full rounded-xl border border-teach-soft-blue bg-teach-soft-blue/30 px-4 py-2.5 text-teach-navy focus:ring-2 focus:ring-teach-bright-blue focus:border-transparent outline-none transition-colors"
            />
            {errors.parentName && <p className="text-xs text-red-600 mt-1">{errors.parentName}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-teach-navy mb-1">Parent Contact (optional)</label>
            <input
              type="text"
              value={parentContact}
              onChange={(e) => setParentContact(e.target.value)}
              className="w-full rounded-xl border border-teach-soft-blue bg-teach-soft-blue/30 px-4 py-2.5 text-teach-navy focus:ring-2 focus:ring-teach-bright-blue focus:border-transparent outline-none transition-colors"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-teach-navy mb-1">Admission Date *</label>
            <input
              type="date"
              value={admissionDate}
              onChange={(e) => setAdmissionDate(e.target.value)}
              className="w-full rounded-xl border border-teach-soft-blue bg-teach-soft-blue/30 px-4 py-2.5 text-teach-navy focus:ring-2 focus:ring-teach-bright-blue focus:border-transparent outline-none transition-colors"
            />
            {errors.admissionDate && <p className="text-xs text-red-600 mt-1">{errors.admissionDate}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-teach-navy mb-1">Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as "Active" | "Inactive")}
              className="w-full rounded-xl border border-teach-soft-blue bg-teach-soft-blue/30 px-4 py-2.5 text-teach-navy focus:ring-2 focus:ring-teach-bright-blue focus:border-transparent outline-none transition-colors"
            >
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              className="flex-1 px-6 py-2.5 bg-teach-navy text-white rounded-xl font-medium hover:bg-teach-bright-blue transition-colors"
            >
              Save
            </button>
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 px-6 py-2.5 border border-teach-navy rounded-xl font-medium text-teach-navy hover:bg-teach-navy hover:text-white transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ---------- Student Profile ---------- */

type StudentProfileProps = {
  student: Student;
  students: Student[];
  attendance: AttendanceRecord[];
  fees: FeeRecord[];
  onClose: () => void;
  onEdit: () => void;
};

function StudentProfile({ student, attendance, fees, onClose, onEdit }: StudentProfileProps) {
  const att = getAttendanceSummary(attendance, student.id);
  const fee = getFeeRecord(fees, student.id);
  const pending = getPendingBalance(fee);
   const paid = fee ? fee.payments.reduce((sum: number, p) => sum + p.amount, 0) : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold text-teach-navy">{student.name}</h2>
            <p className="text-sm text-teach-navy/60">{student.studentId} · {student.className}</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-teach-navy/60 hover:text-teach-navy hover:bg-teach-soft-blue rounded-lg transition-colors"
            aria-label="Close profile"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>

        {/* Basic Info */}
        <div className="mb-6">
          <h3 className="text-sm font-bold text-teach-navy mb-3">Basic Information</h3>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            <div>
              <dt className="text-xs font-semibold text-teach-navy/50 uppercase tracking-wider mb-1">Name</dt>
              <dd className="text-teach-navy">{student.name}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-teach-navy/50 uppercase tracking-wider mb-1">Student ID</dt>
              <dd className="text-teach-navy">{student.studentId}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-teach-navy/50 uppercase tracking-wider mb-1">Class/Batch</dt>
              <dd className="text-teach-navy">{student.className}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-teach-navy/50 uppercase tracking-wider mb-1">Parent/Guardian</dt>
              <dd className="text-teach-navy">{student.parentName}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-teach-navy/50 uppercase tracking-wider mb-1">Contact</dt>
              <dd className="text-teach-navy">{student.parentContact || "Not provided"}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-teach-navy/50 uppercase tracking-wider mb-1">Admission Date</dt>
              <dd className="text-teach-navy">{student.admissionDate}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-teach-navy/50 uppercase tracking-wider mb-1">Status</dt>
              <dd className="text-teach-navy">{student.status}</dd>
            </div>
          </dl>
        </div>

        {/* Attendance */}
        <div className="mb-6">
          <h3 className="text-sm font-bold text-teach-navy mb-3">Attendance (Demo Data)</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-3">
            <div className="bg-teach-soft-blue/40 rounded-xl p-3 text-center">
              <p className="text-xs text-teach-navy/50 mb-1">Total</p>
              <p className="text-lg font-bold text-teach-navy">{att.total}</p>
            </div>
            <div className="bg-teach-soft-blue/40 rounded-xl p-3 text-center">
              <p className="text-xs text-teach-navy/50 mb-1">Present</p>
              <p className="text-lg font-bold text-teach-bright-blue">{att.present}</p>
            </div>
            <div className="bg-teach-soft-blue/40 rounded-xl p-3 text-center">
              <p className="text-xs text-teach-navy/50 mb-1">Absent</p>
              <p className="text-lg font-bold text-amber-600">{att.absent}</p>
            </div>
            <div className="bg-teach-soft-blue/40 rounded-xl p-3 text-center">
              <p className="text-xs text-teach-navy/50 mb-1">Percentage</p>
              <p className="text-lg font-bold text-teach-navy">{att.percentage}%</p>
            </div>
          </div>
          {att.records.length > 0 && (
            <div className="border border-teach-soft-blue/30 rounded-xl overflow-hidden">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-teach-soft-blue/30">
                    <th className="px-4 py-2 text-xs font-semibold text-teach-navy/50">Date</th>
                    <th className="px-4 py-2 text-xs font-semibold text-teach-navy/50">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-teach-soft-blue/30">
                  {att.records.slice(0, 5).map((r) => (
                    <tr key={r.id}>
                      <td className="px-4 py-2 text-teach-navy/70">{r.date}</td>
                      <td className="px-4 py-2">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${r.status === "Present" ? "bg-teach-soft-blue text-teach-navy" : "bg-amber-100 text-amber-700"}`}>
                          {r.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Fees */}
        <div className="mb-6">
          <h3 className="text-sm font-bold text-teach-navy mb-3">Fees (Demo Data)</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-3">
            <div className="bg-teach-soft-blue/40 rounded-xl p-3 text-center">
              <p className="text-xs text-teach-navy/50 mb-1">Total Fee</p>
              <p className="text-lg font-bold text-teach-navy">₹{fee?.totalFee || 0}</p>
            </div>
            <div className="bg-teach-soft-blue/40 rounded-xl p-3 text-center">
              <p className="text-xs text-teach-navy/50 mb-1">Paid</p>
              <p className="text-lg font-bold text-teach-bright-blue">₹{paid}</p>
            </div>
            <div className="bg-teach-soft-blue/40 rounded-xl p-3 text-center">
              <p className="text-xs text-teach-navy/50 mb-1">Pending</p>
              <p className="text-lg font-bold text-amber-600">₹{pending}</p>
            </div>
          </div>
          {fee && fee.payments.length > 0 && (
            <div className="border border-teach-soft-blue/30 rounded-xl overflow-hidden">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-teach-soft-blue/30">
                    <th className="px-4 py-2 text-xs font-semibold text-teach-navy/50">Date</th>
                    <th className="px-4 py-2 text-xs font-semibold text-teach-navy/50">Amount</th>
                    <th className="px-4 py-2 text-xs font-semibold text-teach-navy/50">Mode</th>
                    <th className="px-4 py-2 text-xs font-semibold text-teach-navy/50">Note</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-teach-soft-blue/30">
                  {fee.payments.map((p) => (
                    <tr key={p.id}>
                      <td className="px-4 py-2 text-teach-navy/70">{p.date}</td>
                      <td className="px-4 py-2 text-teach-navy font-medium">₹{p.amount}</td>
                      <td className="px-4 py-2 text-teach-navy/70">{p.mode}</td>
                      <td className="px-4 py-2 text-teach-navy/70">{p.note || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="flex justify-end">
          <button
            onClick={onEdit}
            className="px-5 py-2.5 border border-teach-navy rounded-xl font-medium text-teach-navy hover:bg-teach-navy hover:text-white transition-colors"
          >
            Edit Student
          </button>
        </div>
      </div>
    </div>
  );
}
