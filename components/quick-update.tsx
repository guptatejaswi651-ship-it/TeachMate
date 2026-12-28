"use client";

import { useEffect, useState } from "react";
import type {
  Student,
  AttendanceRecord,
  FeeRecord,
  HomeworkItem,
} from "@/lib/storage";
import {
  generateStudentId,
  normalizeClassName,
} from "@/lib/storage";
import type {
  Interpretation,
  ProposedAction,
} from "@/lib/parser";
import { revalidateAction, validateAction } from "@/lib/parser";
import { mockParseInstruction } from "@/lib/mock-ai";

type QuickUpdateProps = {
  initialText?: string | null;
  onUpdateConfirmed?: (instruction: string, interpretation: Interpretation) => void;
  students: Student[];
  setStudents: (s: Student[]) => void;
  attendance: AttendanceRecord[];
  setAttendance: (a: AttendanceRecord[]) => void;
  fees: FeeRecord[];
  setFees: (f: FeeRecord[]) => void;
  homework: HomeworkItem[];
  setHomework: (h: HomeworkItem[]) => void;
};

const examplePrompts = [
  "Class 9 Maths mein aaj Chapter 3 ka homework diya hai. Friday ko submit karna hai.",
  "Class 10 Science test was completed today.",
  "Mark Rahul and Priya absent in Class 8 English.",
  "Class 7 History Chapter 2 revision assigned, due Monday.",
];


export type ApplyResult = {
  actionId: string;
  success: boolean;
  reason?: string;
};

function applyActions(
  actions: ProposedAction[],
  students: Student[],
  setStudents: (s: Student[]) => void,
  attendance: AttendanceRecord[],
  setAttendance: (a: AttendanceRecord[]) => void,
  fees: FeeRecord[],
  setFees: (f: FeeRecord[]) => void,
  homework: HomeworkItem[],
  setHomework: (h: HomeworkItem[]) => void
): ApplyResult[] {
  let updatedStudents = [...students];
  let updatedAttendance = [...attendance];
  let updatedFees = [...fees];
  let updatedHomework = [...homework];

  const today = new Date().toISOString().split("T")[0];
  const results: ApplyResult[] = [];

  for (const action of actions) {
    switch (action.type) {
      case "add-student": {
        const { name, className: rawClassName, parentName, parentContact, totalFee } = action.data as {
          name: string; className: string; parentName: string; parentContact: string; totalFee: number;
        };
        const className = normalizeClassName(rawClassName);
        const exists = updatedStudents.some(
          (s) => s.name.toLowerCase() === name.toLowerCase() && s.className === className
        );
        if (!exists) {
          const newId = `s${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
          const studentId = generateStudentId(updatedStudents);
          const newStudent: Student = {
            id: newId,
            name,
            studentId,
            className,
            parentName,
            parentContact,
            admissionDate: today,
            status: "Active",
          };
          updatedStudents = [...updatedStudents, newStudent];
          updatedFees = [...updatedFees, { studentId: newId, totalFee: totalFee || 0, payments: [] }];
        }
        results.push({ actionId: action.id, success: true });
        break;
      }
      case "mark-attendance": {
        const { className: rawClassName, absent } = action.data as {
          className: string; absent: string[];
        };
        const className = normalizeClassName(rawClassName);
        const classStudents = updatedStudents.filter((s) => s.className === className && s.status === "Active");
        if (classStudents.length === 0) {
          results.push({ actionId: action.id, success: false, reason: `No active students found in ${className}.` });
          break;
        }
        updatedAttendance = updatedAttendance.filter(
          (a) => !(a.className === className && a.date === today)
        );
        for (const s of classStudents) {
          const isAbsent = (absent as string[]).some(
            (n) => n.toLowerCase() === s.name.toLowerCase()
          );
          updatedAttendance.push({
            id: `att-${s.id}-${today}`,
            studentId: s.id,
            className,
            date: today,
            status: isAbsent ? "Absent" : "Present",
          });
        }
        results.push({ actionId: action.id, success: true });
        break;
      }
      case "record-payment": {
        const { studentName, amount, mode, studentId } = action.data as {
          studentName: string; amount: number; mode: string; studentId?: string;
        };
        // Prefer stable student ID; fall back to name match
        let student: Student | undefined;
        if (studentId) {
          student = updatedStudents.find((s) => s.id === studentId);
        }
        if (!student) {
          // Name-based lookup: fail if multiple students share the exact name
          const nameMatches = updatedStudents.filter(
            (s) => s.name.toLowerCase() === String(studentName).toLowerCase()
          );
          if (nameMatches.length > 1) {
            results.push({ actionId: action.id, success: false, reason: `Ambiguous student: multiple students named "${studentName}".` });
            break;
          }
          student = nameMatches[0];
        }
        if (!student) {
          results.push({ actionId: action.id, success: false, reason: `Student "${studentName}" not found.` });
          break;
        }
        const fee = updatedFees.find((f) => f.studentId === student!.id);
        if (!fee) {
          results.push({ actionId: action.id, success: false, reason: `No fee record for ${studentName}.` });
          break;
        }
        const pending = fee.totalFee - fee.payments.reduce((sum: number, p) => sum + p.amount, 0);
        if (amount <= 0) {
          results.push({ actionId: action.id, success: false, reason: `Amount must be greater than zero.` });
          break;
        }
        if (amount > pending) {
          results.push({ actionId: action.id, success: false, reason: `Amount ₹${amount} exceeds pending balance ₹${pending}.` });
          break;
        }
        const alreadyPaid = fee.payments.some(
          (p) => p.amount === amount && p.date === today
        );
        if (alreadyPaid) {
          results.push({ actionId: action.id, success: false, reason: `Duplicate payment: ₹${amount} already recorded today for ${studentName}.` });
          break;
        }
        const newPayment = {
          id: `pay-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          studentId: student.id,
          amount,
          date: today,
          mode: mode as "Cash" | "UPI" | "Bank Transfer",
          note: "Recorded via AI Assistant",
        };
        updatedFees = updatedFees.map((f) =>
          f.studentId === student!.id
            ? { ...f, payments: [...f.payments, newPayment] }
            : f
        );
        results.push({ actionId: action.id, success: true });
        break;
      }
      case "add-homework": {
        const { className, subject, chapter, task, deadline } = action.data as {
          className: string; subject: string; chapter: string; task: string; deadline: string;
        };
        updatedHomework = [
          ...updatedHomework,
          {
            id: `hw-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
            className,
            subject,
            chapter,
            task,
            deadline,
            type: "homework",
          },
        ];
        results.push({ actionId: action.id, success: true });
        break;
      }
      case "add-test": {
        const { className, subject, chapter, date, reminder } = action.data as {
          className: string; subject: string; chapter: string; date: string; reminder: string;
        };
        updatedHomework = [
          ...updatedHomework,
          {
            id: `test-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
            className,
            subject,
            chapter,
            task: `Test: ${subject} Chapter ${chapter} — ${reminder}`,
            deadline: date,
            type: "test",
          },
        ];
        results.push({ actionId: action.id, success: true });
        break;
      }
      default:
        results.push({ actionId: action.id, success: false, reason: "Unknown action type." });
    }
  }

  setStudents(updatedStudents);
  setAttendance(updatedAttendance);
  setFees(updatedFees);
  setHomework(updatedHomework);

  return results;
}

export default function AIAssistant({
  initialText,
  onUpdateConfirmed,
  students,
  setStudents,
  attendance,
  setAttendance,
  fees,
  setFees,
  homework,
  setHomework,
}: QuickUpdateProps) {
  const [text, setText] = useState(initialText || "");
  const [step, setStep] = useState<"input" | "result" | "confirmed">("input");
  const [interpretation, setInterpretation] = useState<Interpretation | null>(null);
  const [error, setError] = useState<"empty" | "ambiguous" | null>(null);
  const [removedIds, setRemovedIds] = useState<Set<string>>(new Set());
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editedData, setEditedData] = useState<Record<string, Record<string, unknown>>>({});

  useEffect(() => {
    if (initialText) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setText(initialText);
      setStep("input");
      setError(null);
      setInterpretation(null);
      setRemovedIds(new Set());
      setEditingId(null);
      setEditedData({});
    }
  }, [initialText]);

  const fillExample = (prompt: string) => {
    setText(prompt);
    setError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) {
      setError("empty");
      return;
    }

    const interp = mockParseInstruction(text, students);
    setInterpretation(interp);
    setRemovedIds(new Set());
    setEditingId(null);
    setEditedData({});

    if (interp.ambiguous.length > 0) {
      setError("ambiguous");
    } else {
      setError(null);
      setStep("result");
    }
  };

  const handleEdit = () => {
    setStep("input");
    setError(null);
  };

  const handleNewUpdate = () => {
    setText("");
    setInterpretation(null);
    setError(null);
    setStep("input");
    setRemovedIds(new Set());
    setEditingId(null);
    setEditedData({});
  };

  const handleConfirm = () => {
    if (interpretation) {
      const remaining = interpretation.proposedActions.filter(
        (a) => !removedIds.has(a.id)
      );
      // Revalidate all remaining actions against current students
      const validated = remaining.map((a) => {
        const merged = {
          ...a,
          data: { ...a.data, ...(editedData[a.id] || {}) },
        };
        return revalidateAction(merged, students);
      });
      // Only apply ready actions
      const toApply = validated.filter((a) => a.status === "ready");
      // Check validation errors
      const hasErrors = validated.some((a) => {
        const v = validateAction(a, students);
        return !v.valid;
      });
      if (hasErrors) {
        // Update interpretation with revalidated statuses but don't apply
        setInterpretation((prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            proposedActions: prev.proposedActions.map((a) => {
              const rv = validated.find((v) => v.id === a.id);
              return rv || a;
            }),
          };
        });
        setError("ambiguous");
        return;
      }
      const results = applyActions(
        toApply,
        students,
        setStudents,
        attendance,
        setAttendance,
        fees,
        setFees,
        homework,
        setHomework
      );
      const appliedIds = new Set(results.filter((r) => r.success).map((r) => r.actionId));
      const failedResults = results.filter((r) => !r.success);
      // Build history interpretation with only successfully applied actions
      const appliedActions = toApply.filter((a) => appliedIds.has(a.id));
      const appliedInterpretation: Interpretation = {
        ...interpretation,
        proposedActions: appliedActions,
        actions: appliedActions.map((a) => a.description),
        ambiguous: failedResults.map((r) => r.reason || "Unknown failure"),
      };
      if (onUpdateConfirmed && appliedActions.length > 0) {
        onUpdateConfirmed(text, appliedInterpretation);
      }
      // Show failure info if some actions failed
      if (failedResults.length > 0) {
        setInterpretation((prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            proposedActions: prev.proposedActions.map((a) => {
              const r = results.find((res) => res.actionId === a.id);
              if (r && !r.success) {
                return { ...a, status: "needs-clarification" as const, clarification: r.reason || "Failed" };
              }
              return a;
            }),
          };
        });
        setError("ambiguous");
      }
    }
    setStep("confirmed");
  };

  const isDisabled = !text.trim();

  return (
    <section className="max-w-4xl mx-auto mb-10 px-4 sm:px-6 lg:px-8">
      <div className="bg-white border border-teach-soft-blue rounded-2xl p-8 shadow-sm">
        <div className="flex items-start justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold text-teach-navy mb-1">
              Tell TeachMate what happened today
            </h2>
            <p className="text-sm text-teach-navy/60">
              Type a classroom update. TeachMate will prepare organised
              administrative actions for your confirmation.
            </p>
          </div>
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-teach-soft-blue text-teach-navy text-xs font-medium">
            Simulated AI response — demo only
          </span>
        </div>

        {step === "input" && (
          <>
            {error === "empty" && (
              <div className="mb-6 p-4 rounded-xl bg-amber-50 border border-amber-100">
                <p className="text-sm text-amber-800 font-medium">
                  Please type a classroom update before preparing updates.
                </p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="relative">
                <textarea
                  id="ai-instruction"
                  rows={5}
                  className="w-full min-h-[160px] rounded-xl border border-teach-soft-blue bg-teach-soft-blue/30 px-4 py-3 text-teach-navy placeholder-teach-navy/40 focus:ring-2 focus:ring-teach-bright-blue focus:border-transparent outline-none transition-colors resize-none"
                  placeholder="Class 9 Maths mein aaj Chapter 3 ka homework diya hai. Friday ko submit karna hai."
                  value={text}
                  onChange={(e) => {
                    setText(e.target.value);
                    setError(null);
                  }}
                />
              </div>

              <p className="text-xs text-teach-navy/40 mb-3">
                Example prompts — click to fill:
              </p>
              <div className="flex flex-wrap gap-2 mb-6">
                {examplePrompts.map((prompt, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => fillExample(prompt)}
                    className="px-3 py-2 rounded-lg border border-teach-soft-blue bg-white text-sm text-teach-navy/70 text-left hover:bg-teach-soft-blue hover:text-teach-bright-blue transition-colors"
                  >
                    {prompt}
                  </button>
                ))}
              </div>

              <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
                <button
                  type="submit"
                  disabled={isDisabled}
                  className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-teach-navy text-white rounded-xl font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:bg-teach-bright-blue transition-colors"
                >
                  Prepare Updates
                </button>
                <button
                  type="button"
                  disabled
                  className="flex items-center justify-center gap-2 px-4 py-3 bg-teach-soft-blue text-teach-navy/60 rounded-xl font-medium disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
                  title="Voice input is not implemented yet"
                  aria-label="Voice input (not implemented)"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3"></path>
                    <path d="M19 10v2a7 7 0 0 1-14 0v-2"></path>
                    <line x1="12" y1="19" x2="12" y2="23"></line>
                    <line x1="8" y1="23" x2="16" y2="23"></line>
                  </svg>
                  <span>Voice coming soon</span>
                </button>
              </div>
            </form>
          </>
        )}

        {step === "input" && error === "ambiguous" && interpretation && (
          <div className="mt-6 p-4 rounded-xl border border-teach-soft-blue bg-teach-soft-blue/40">
            <h3 className="text-sm font-bold text-teach-navy mb-2">
              TeachMate needs clarification
            </h3>
            <ul className="text-sm text-teach-navy/70 list-disc pl-5 mb-3 space-y-1">
              {interpretation.ambiguous.map((a, i) => (
                <li key={i}>{a}</li>
              ))}
            </ul>
            <p className="text-xs text-teach-navy/50">
              Edit your instruction to include the missing details, then try
              again.
            </p>
            <button
              type="button"
              onClick={handleEdit}
              className="mt-3 inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-teach-bright-blue font-medium hover:bg-teach-bright-blue/10 transition-colors"
            >
              Edit instruction
            </button>
          </div>
        )}

        {step === "result" && interpretation && (
          <>
            <div className="mb-6 p-4 rounded-xl border border-teach-bright-blue/20 bg-teach-soft-blue/30">
              <h3 className="text-sm font-bold text-teach-bright-blue mb-2 flex items-center gap-1">
                <span>✨</span> Simulated AI response — demo only
              </h3>
              <p className="text-sm text-teach-navy/70 mb-3">
                <strong>TeachMate understood:</strong>{" "}
                {interpretation.understood}
              </p>
            </div>

            <div className="mb-6">
              <h3 className="text-sm font-bold text-teach-navy mb-3">
                Proposed administrative actions
              </h3>
              <div className="space-y-2">
                {interpretation.proposedActions
                  .filter((a) => !removedIds.has(a.id))
                  .map((action, i) => {
                    const data = { ...action.data, ...(editedData[action.id] || {}) };
                    const isEditing = editingId === action.id;
                    return (
                      <div
                        key={action.id}
                        className={`p-3 rounded-xl border ${
                          action.status === "needs-clarification"
                            ? "border-amber-300 bg-amber-50"
                            : "border-teach-soft-blue bg-teach-soft-blue/30"
                        }`}
                      >
                        {isEditing ? (
                          <div className="space-y-2">
                            <p className="text-xs font-bold text-teach-navy mb-1">
                              Edit: {action.type}
                            </p>
                            {Object.entries(data).map(([key, val]) => (
                              <div key={key} className="flex items-center gap-2">
                                <label className="text-xs text-teach-navy/60 w-24 flex-shrink-0">
                                  {key}
                                </label>
                                <input
                                  type="text"
                                  className="flex-1 px-2 py-1 text-sm border border-teach-soft-blue rounded-lg"
                                  value={String(val ?? "")}
                                  onChange={(e) => {
                                    setEditedData((prev) => ({
                                      ...prev,
                                      [action.id]: {
                                        ...data,
                                        [key]: e.target.value,
                                      },
                                    }));
                                  }}
                                />
                              </div>
                            ))}
                            <div className="flex gap-2 mt-2">
                              <button
                                type="button"
                                onClick={() => {
                                  if (editingId) {
                                    const action = interpretation?.proposedActions.find(
                                      (a) => a.id === editingId
                                    );
                                    if (action) {
                                      const merged = {
                                        ...action,
                                        data: { ...action.data, ...(editedData[editingId] || {}) },
                                      };
                                      const revalidated = revalidateAction(merged, students);
                                      setInterpretation((prev) => {
                                        if (!prev) return prev;
                                        return {
                                          ...prev,
                                          proposedActions: prev.proposedActions.map((a) =>
                                            a.id === editingId ? revalidated : a
                                          ),
                                        };
                                      });
                                    }
                                  }
                                  setEditingId(null);
                                }}
                                className="px-3 py-1 text-xs bg-teach-navy text-white rounded-lg"
                              >
                                Save
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditedData((prev) => {
                                    const next = { ...prev };
                                    delete next[action.id];
                                    return next;
                                  });
                                  setEditingId(null);
                                }}
                                className="px-3 py-1 text-xs border border-teach-navy rounded-lg"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        ) : (
                          <>
                            <div className="flex items-start gap-3">
                              <span className="flex-shrink-0 mt-1 text-teach-bright-blue font-bold">
                                {i + 1}.
                              </span>
                              <div className="flex-1">
                                <p className="text-sm text-teach-navy/80">
                                  {action.description}
                                </p>
                                {action.clarification && (
                                  <p className="text-xs text-amber-700 mt-1">
                                    ⚠ {action.clarification}
                                  </p>
                                )}
                              </div>
                              <div className="flex gap-1 flex-shrink-0">
                                <button
                                  type="button"
                                  onClick={() => setEditingId(action.id)}
                                  className="px-2 py-1 text-xs text-teach-bright-blue hover:bg-teach-bright-blue/10 rounded"
                                  title="Edit this action"
                                >
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setRemovedIds((prev) => new Set([...prev, action.id]))
                                  }
                                  className="px-2 py-1 text-xs text-red-600 hover:bg-red-50 rounded"
                                  title="Remove this action"
                                >
                                  Remove
                                </button>
                              </div>
                            </div>
                          </>
                        )}
                      </div>
                    );
                  })}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={handleConfirm}
              disabled={
                interpretation.proposedActions.filter(
                  (a) => !removedIds.has(a.id) && a.status === "ready"
                ).length === 0 || editingId !== null
              }
              className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-teach-navy text-white rounded-xl font-medium hover:bg-teach-bright-blue transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Confirm Updates
            </button>
              <button
                type="button"
                onClick={handleEdit}
                className="flex-1 flex items-center justify-center gap-2 px-6 py-3 border border-teach-navy rounded-xl font-medium text-teach-navy hover:bg-teach-navy hover:text-white transition-colors"
              >
                Edit Instruction
              </button>
            </div>
          </>
        )}

        {step === "confirmed" && (
          <div className="text-center py-12">
            <div className="w-16 h-16 rounded-full bg-teach-bright-blue/10 flex items-center justify-center mx-auto mb-4">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={3}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="text-teach-bright-blue"
              >
                <polyline points="20 6 9 17 4 12"></polyline>
              </svg>
            </div>
            <h3 className="text-lg font-bold text-teach-navy mb-2">
              Updates confirmed in this demo.
            </h3>
            <p className="text-sm text-teach-navy/60 max-w-xs mx-auto">
              Changes have been applied to the shared data store.
            </p>
            <button
              type="button"
              onClick={handleNewUpdate}
              className="mt-6 inline-flex items-center gap-1 px-4 py-2 rounded-lg text-teach-bright-blue font-medium hover:bg-teach-bright-blue/10 transition-colors"
            >
              Enter another update
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
