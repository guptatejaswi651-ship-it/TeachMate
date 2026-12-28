"use client";

import { useState, useEffect } from "react";
import {
  type Student,
  type FeeRecord,
  getPendingBalance,
} from "@/lib/storage";

type FeesViewProps = {
  students: Student[];
  fees: FeeRecord[];
  setFees: (f: FeeRecord[]) => void;
};

export default function FeesView({ students, fees, setFees }: FeesViewProps) {
  const [loaded, setLoaded] = useState(false);
  const [showPaymentForm, setShowPaymentForm] = useState(false);
  const [selectedStudentId, setSelectedStudentId] = useState("");
  const [amount, setAmount] = useState("");
  const [paymentDate, setPaymentDate] = useState(new Date().toISOString().split("T")[0]);
  const [paymentMode, setPaymentMode] = useState<"Cash" | "UPI" | "Bank Transfer">("Cash");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) {
      // persistence handled by parent
    }
  }, [fees, loaded]);

  const totalExpected = fees.reduce((sum: number, f) => sum + f.totalFee, 0);
  const totalCollected = fees.reduce((sum: number, f) => sum + f.payments.reduce((s: number, p) => s + p.amount, 0), 0);
  const totalPending = totalExpected - totalCollected;

  const handleRecordPayment = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!selectedStudentId) {
      setError("Please select a student.");
      return;
    }

    const amt = parseFloat(amount);
    if (isNaN(amt) || amt <= 0) {
      setError("Please enter a valid amount greater than zero.");
      return;
    }

    const fee = fees.find((f) => f.studentId === selectedStudentId);
    if (!fee) {
      setError("No fee record found for this student.");
      return;
    }

    const pending = getPendingBalance(fee);
    if (amt > pending) {
      setError(`Amount exceeds pending balance of ₹${pending}.`);
      return;
    }

    const newPayment = {
      id: `pay-${Date.now()}`,
      studentId: selectedStudentId,
      amount: amt,
      date: paymentDate,
      mode: paymentMode,
      note: note.trim(),
    };

    const updatedFees = fees.map((f) =>
      f.studentId === selectedStudentId
        ? { ...f, payments: [...f.payments, newPayment] }
        : f
    );

    setFees(updatedFees);
    setSuccess(`Payment of ₹${amt} recorded successfully (demo).`);
    setAmount("");
    setNote("");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-teach-navy">Fees</h1>
          <p className="text-sm text-teach-navy/60 mt-1">
            Fee records and payments — demo data stored in this browser.
          </p>
        </div>
        <button
          onClick={() => setShowPaymentForm(true)}
          className="px-5 py-2.5 bg-teach-navy text-white rounded-xl font-medium hover:bg-teach-bright-blue transition-colors"
        >
          + Record Payment
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white/90 backdrop-blur-sm border border-teach-soft-blue/60 rounded-2xl p-5 shadow-sm">
          <p className="text-xs font-semibold text-teach-navy/50 uppercase tracking-wider mb-1">Total Expected</p>
          <p className="text-2xl font-bold text-teach-navy">₹{totalExpected}</p>
        </div>
        <div className="bg-white/90 backdrop-blur-sm border border-teach-soft-blue/60 rounded-2xl p-5 shadow-sm">
          <p className="text-xs font-semibold text-teach-navy/50 uppercase tracking-wider mb-1">Total Collected</p>
          <p className="text-2xl font-bold text-teach-bright-blue">₹{totalCollected}</p>
        </div>
        <div className="bg-white/90 backdrop-blur-sm border border-teach-soft-blue/60 rounded-2xl p-5 shadow-sm">
          <p className="text-xs font-semibold text-teach-navy/50 uppercase tracking-wider mb-1">Total Pending</p>
          <p className="text-2xl font-bold text-amber-600">₹{totalPending}</p>
        </div>
      </div>

      {/* Student-wise fee table */}
      <div className="bg-white/90 backdrop-blur-sm border border-teach-soft-blue/60 rounded-2xl shadow-sm overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-teach-soft-blue/50 border-b border-teach-soft-blue/30">
              <th className="px-6 py-3 text-xs font-semibold text-teach-navy/50 uppercase tracking-wider">Student</th>
              <th className="px-6 py-3 text-xs font-semibold text-teach-navy/50 uppercase tracking-wider">Class</th>
              <th className="px-6 py-3 text-xs font-semibold text-teach-navy/50 uppercase tracking-wider text-right">Total</th>
              <th className="px-6 py-3 text-xs font-semibold text-teach-navy/50 uppercase tracking-wider text-right">Paid</th>
              <th className="px-6 py-3 text-xs font-semibold text-teach-navy/50 uppercase tracking-wider text-right">Pending</th>
              <th className="px-6 py-3 text-xs font-semibold text-teach-navy/50 uppercase tracking-wider">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-teach-soft-blue/30">
            {students.map((student) => {
              const fee = fees.find((f) => f.studentId === student.id);
               const paid = fee ? fee.payments.reduce((s: number, p) => s + p.amount, 0) : 0;
              const pending = fee ? Math.max(0, fee.totalFee - paid) : 0;
              return (
                <tr key={student.id} className="hover:bg-teach-soft-blue/20 transition-colors">
                  <td className="px-6 py-4 text-sm font-medium text-teach-navy">{student.name}</td>
                  <td className="px-6 py-4 text-sm text-teach-navy/70">{student.className}</td>
                  <td className="px-6 py-4 text-sm text-teach-navy/70 text-right">₹{fee?.totalFee || 0}</td>
                  <td className="px-6 py-4 text-sm text-teach-navy/70 text-right">₹{paid}</td>
                  <td className="px-6 py-4 text-sm text-teach-navy/70 text-right">₹{pending}</td>
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                        pending > 0 ? "bg-amber-100 text-amber-700" : "bg-teach-soft-blue text-teach-navy"
                      }`}
                    >
                      {pending > 0 ? "Pending" : "Paid"}
                    </span>
                  </td>
                </tr>
              );
            })}
            {students.length === 0 && (
              <tr>
                <td colSpan={6} className="px-6 py-8 text-center text-sm text-teach-navy/50">
                  No students found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Payment History */}
      <div className="bg-white/90 backdrop-blur-sm border border-teach-soft-blue/60 rounded-2xl shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-teach-soft-blue/30 bg-teach-soft-blue/30">
          <h2 className="text-sm font-bold text-teach-navy">Payment History</h2>
        </div>
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-teach-soft-blue/30">
              <th className="px-6 py-3 text-xs font-semibold text-teach-navy/50 uppercase tracking-wider">Student</th>
              <th className="px-6 py-3 text-xs font-semibold text-teach-navy/50 uppercase tracking-wider text-right">Amount</th>
              <th className="px-6 py-3 text-xs font-semibold text-teach-navy/50 uppercase tracking-wider">Date</th>
              <th className="px-6 py-3 text-xs font-semibold text-teach-navy/50 uppercase tracking-wider">Mode</th>
              <th className="px-6 py-3 text-xs font-semibold text-teach-navy/50 uppercase tracking-wider">Note</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-teach-soft-blue/30">
            {fees.flatMap((f: FeeRecord) => {
              const student = students.find((s: Student) => s.id === f.studentId);
              return f.payments.map((p) => (
                <tr key={p.id} className="hover:bg-teach-soft-blue/20 transition-colors">
                  <td className="px-6 py-4 text-sm font-medium text-teach-navy">{student?.name || "Unknown"}</td>
                  <td className="px-6 py-4 text-sm text-teach-navy font-medium text-right">₹{p.amount}</td>
                  <td className="px-6 py-4 text-sm text-teach-navy/70">{p.date}</td>
                  <td className="px-6 py-4 text-sm text-teach-navy/70">{p.mode}</td>
                  <td className="px-6 py-4 text-sm text-teach-navy/70">{p.note || "—"}</td>
                </tr>
              ));
            })}
            {fees.every((f) => f.payments.length === 0) && (
              <tr>
                <td colSpan={5} className="px-6 py-8 text-center text-sm text-teach-navy/50">
                  No payments recorded yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Record Payment Modal */}
      {showPaymentForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-6">
            <h2 className="text-xl font-bold text-teach-navy mb-4">Record Demo Payment</h2>
            <form onSubmit={handleRecordPayment} className="space-y-4">
              {error && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-100">
                  <p className="text-sm text-red-700">{error}</p>
                </div>
              )}
              {success && (
                <div className="p-3 rounded-xl bg-teach-soft-blue border border-teach-bright-blue/20">
                  <p className="text-sm text-teach-navy">{success}</p>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-teach-navy mb-1">Student *</label>
                <select
                  value={selectedStudentId}
                  onChange={(e) => setSelectedStudentId(e.target.value)}
                  className="w-full rounded-xl border border-teach-soft-blue bg-teach-soft-blue/30 px-4 py-2.5 text-teach-navy focus:ring-2 focus:ring-teach-bright-blue focus:border-transparent outline-none transition-colors"
                >
                  <option value="">Select a student</option>
                  {students.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.studentId})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-teach-navy mb-1">Amount (₹) *</label>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  min="1"
                  step="1"
                  className="w-full rounded-xl border border-teach-soft-blue bg-teach-soft-blue/30 px-4 py-2.5 text-teach-navy focus:ring-2 focus:ring-teach-bright-blue focus:border-transparent outline-none transition-colors"
                />
                {selectedStudentId && (
                  <p className="text-xs text-teach-navy/50 mt-1">
                    Pending balance: ₹{getPendingBalance(fees.find((f) => f.studentId === selectedStudentId))}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-teach-navy mb-1">Payment Date *</label>
                <input
                  type="date"
                  value={paymentDate}
                  onChange={(e) => setPaymentDate(e.target.value)}
                  className="w-full rounded-xl border border-teach-soft-blue bg-teach-soft-blue/30 px-4 py-2.5 text-teach-navy focus:ring-2 focus:ring-teach-bright-blue focus:border-transparent outline-none transition-colors"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-teach-navy mb-1">Payment Mode *</label>
                <select
                  value={paymentMode}
                  onChange={(e) => setPaymentMode(e.target.value as "Cash" | "UPI" | "Bank Transfer")}
                  className="w-full rounded-xl border border-teach-soft-blue bg-teach-soft-blue/30 px-4 py-2.5 text-teach-navy focus:ring-2 focus:ring-teach-bright-blue focus:border-transparent outline-none transition-colors"
                >
                  <option value="Cash">Cash</option>
                  <option value="UPI">UPI</option>
                  <option value="Bank Transfer">Bank Transfer</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-teach-navy mb-1">Note (optional)</label>
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="e.g. Full payment, partial payment"
                  className="w-full rounded-xl border border-teach-soft-blue bg-teach-soft-blue/30 px-4 py-2.5 text-teach-navy focus:ring-2 focus:ring-teach-bright-blue focus:border-transparent outline-none transition-colors"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  className="flex-1 px-6 py-2.5 bg-teach-navy text-white rounded-xl font-medium hover:bg-teach-bright-blue transition-colors"
                >
                  Record Payment
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowPaymentForm(false);
                    setError("");
                    setSuccess("");
                  }}
                  className="flex-1 px-6 py-2.5 border border-teach-navy rounded-xl font-medium text-teach-navy hover:bg-teach-navy hover:text-white transition-colors"
                >
                  Close
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <p className="text-xs text-teach-navy/50">
        Demo data only — no real payment processing. Records stored in this browser.
      </p>
    </div>
  );
}
