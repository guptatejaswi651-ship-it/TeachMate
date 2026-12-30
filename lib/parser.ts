import type { Student } from "./storage";

export type Interpretation = {
  understood: string;
  className: string | null;
  subject: string | null;
  chapter: string | null;
  activity: string | null;
  deadline: string | null;
  actions: string[];
  ambiguous: string[];
  proposedActions: ProposedAction[];
};

export type ProposedAction = {
  id: string;
  type: "add-student" | "mark-attendance" | "record-payment" | "add-homework" | "add-test";
  description: string;
  data: Record<string, unknown>;
  status: "ready" | "needs-clarification" | "uncertain";
  clarification: string | null;
};

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function getLabel(text: string, label: string): string | null {
  const re = new RegExp(`${escapeRegExp(label)}\\s*:\\s*([^.;\\n]+)`, "i");
  const m = text.match(re);
  return m ? m[1].trim() : null;
}

function normalizeLabelClassName(value: string | null): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (/^\d+$/.test(trimmed)) return `Class ${trimmed}`;
  if (/^Class\s+\d+$/i.test(trimmed)) return trimmed.replace(/^Class\s*/i, "Class ");
  return trimmed;
}

function extractAmount(s: string | null): number | null {
  if (!s) return null;
  const m = s.match(/₹?\s*([\d,]+)/);
  return m ? parseInt(m[1].replace(/,/g, ""), 10) : null;
}

function extractNameHinglish(text: string): string | null {
  const cleaned = text.replace(/^(Aaj\s*,?\s*|Today\s*,?\s*)/i, "");
  const m = cleaned.match(/([A-Z][a-z]+(?:\s+[A-Z][a-z]+)+)\s+ka\s+Class\s+\d+\s+mein\s+admission/i);
  return m ? m[1].trim() : null;
}

function extractStudentNameNatural(text: string): string | null {
  let m = text.match(/Add student\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)\s+to\b/i);
  if (m) return m[1].trim();
  m = text.match(/new student\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)\s+to\b/i);
  if (m) return m[1].trim();
  return null;
}

function extractParentNameHinglish(text: string): string | null {
  const m = text.match(/Parent\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)\s+hain/i);
  return m ? m[1].trim() : null;
}

function extractContactHinglish(text: string): string | null {
  const m = text.match(/contact(?:\s+number)?\s*:?\s*(\d{10})/i);
  return m ? m[1] : null;
}

function extractFeeHinglish(text: string): number | null {
  const m = text.match(/Monthly fee\s*₹?\s*([\d,]+)/i);
  return m ? parseInt(m[1].replace(/,/g, ""), 10) : null;
}

function extractPaymentHinglish(text: string): { name: string; amount: number } | null {
  const m = text.match(/([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)\s+ki\s+₹?\s*([\d,]+)\s+fee\s+receive/i);
  if (m) return { name: m[1].trim(), amount: parseInt(m[2].replace(/,/g, ""), 10) };
  return null;
}

function extractPaymentNatural(text: string): { name: string | null; amount: number | null; mode: string | null } {
  let name: string | null = null;
  let amount: number | null = null;
  let mode: string | null = null;

  let m = text.match(/([A-Z][a-z]+(?:\s+[A-Z][a-z]+)+)\s+paid\s+(\d[\d,]*)\s+rupees/i);
  if (m) { name = m[1].trim(); amount = parseInt(m[2].replace(/,/g, ""), 10); }

  m = text.match(/fee payment of\s+(\d[\d,]*)\s+for student\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)+)/i);
  if (m) { amount = amount ?? parseInt(m[1].replace(/,/g, ""), 10); name = name ?? m[2].trim(); }

  if (!amount) {
    m = text.match(/(\d[\d,]*)\s+rupees/i);
    if (m) amount = parseInt(m[1].replace(/,/g, ""), 10);
  }
  if (!name) {
    m = text.match(/for student\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)+)/i);
    if (m) name = m[1].trim();
  }

  m = text.match(/through\s+(UPI|Cash|Bank\s*Transfer)/i) || text.match(/Payment mode:\s*(UPI|Cash|Bank\s*Transfer)/i);
  if (m) mode = m[1].replace(/\s+/g, " ").trim();

  return { name, amount, mode };
}

function extractClassHinglish(text: string): string | null {
  const m = text.match(/Class\s+(\d+)/i);
  return m ? `Class ${m[1]}` : null;
}

export type StudentMatch = {
  id: string;
  name: string;
  studentId: string;
  className: string;
};

export type MatchResult = {
  match: StudentMatch | null;
  ambiguous: boolean;
  matches: StudentMatch[];
};

export function matchStudent(name: string, students: Student[]): MatchResult {
  if (!name || !students.length) return { match: null, ambiguous: false, matches: [] };
  const lower = name.toLowerCase().trim();
  const exactMatches = students.filter(s => s.name.toLowerCase() === lower);
  if (exactMatches.length === 1) return { match: exactMatches[0], ambiguous: false, matches: exactMatches };
  if (exactMatches.length > 1) return { match: null, ambiguous: true, matches: exactMatches };
  const partialMatches = students.filter(s => {
    const sLower = s.name.toLowerCase();
    const parts = sLower.split(/\s+/);
    return sLower.startsWith(lower) || parts.some(p => p === lower);
  });
  if (partialMatches.length === 1) return { match: partialMatches[0], ambiguous: false, matches: partialMatches };
  if (partialMatches.length > 1) return { match: null, ambiguous: true, matches: partialMatches };
  return { match: null, ambiguous: false, matches: [] };
}

export type ValidationResult = {
  valid: boolean;
  errors: string[];
};

export function validateAction(action: ProposedAction, students: Student[]): ValidationResult {
  const errors: string[] = [];
  const data = action.data;

  switch (action.type) {
    case "add-student": {
      if (!data.name || String(data.name).trim() === "") errors.push("Student name is required.");
      if (!data.className || String(data.className).trim() === "") errors.push("Class is required.");
      const fee = Number(data.totalFee);
      if (isNaN(fee) || fee < 0) errors.push("Monthly fee must be a non-negative number.");
      break;
    }
    case "mark-attendance": {
      const className = data.className ? String(data.className).trim() : "";
      if (!className) errors.push("Class is required.");
      const absent = Array.isArray(data.absent) ? data.absent : [];
      if (students.length > 0) {
        for (const name of absent) {
          const result = matchStudent(String(name), students);
          if (result.ambiguous) errors.push(`Ambiguous student: ${name} matches ${result.matches.map(m => m.name).join(", ")}.`);
          if (!result.match && !result.ambiguous) errors.push(`Student not found: ${name}.`);
          // Check class membership
          if (result.match && className && result.match.className !== className) {
            errors.push(`Student ${result.match.name} does not belong to ${className}.`);
          }
        }
      }
      if (data.present !== "all" && absent.length === 0) errors.push("No absent students specified.");
      break;
    }
    case "record-payment": {
      const studentName = data.studentName ? String(data.studentName).trim() : "";
      if (!studentName) errors.push("Student name is required.");
      const amount = Number(data.amount);
      if (isNaN(amount) || amount <= 0) errors.push("Amount must be a number greater than zero.");
      const mode = String(data.mode || "").trim();
      if (!["Cash", "UPI", "Bank Transfer"].includes(mode)) errors.push("Payment mode must be Cash, UPI, or Bank Transfer.");
      if (students.length > 0 && studentName) {
        const result = matchStudent(studentName, students);
        if (result.ambiguous) errors.push(`Ambiguous student: ${studentName} matches ${result.matches.map(m => m.name).join(", ")}.`);
        if (!result.match && !result.ambiguous) errors.push(`Student not found: ${studentName}.`);
        // Check payment balance
        if (result.match) {
          // Balance check would require fee data; skip here, checked in handleConfirm
        }
      }
      break;
    }
    case "add-homework": {
      if (!data.className || String(data.className).trim() === "") errors.push("Class is required.");
      if (!data.task || String(data.task).trim() === "") errors.push("Task is required.");
      break;
    }
    case "add-test": {
      if (!data.className || String(data.className).trim() === "") errors.push("Class is required.");
      if (!data.subject || String(data.subject).trim() === "") errors.push("Subject is required.");
      break;
    }
  }

  return { valid: errors.length === 0, errors };
}
export function revalidateAction(action: ProposedAction, students: Student[]): ProposedAction {
  const data = { ...action.data };
  let status: "ready" | "needs-clarification" | "uncertain" = action.status;
  let clarification: string | null = action.clarification;

  if (action.type === "mark-attendance" && Array.isArray(data.absent)) {
    const ambiguousNames: string[] = [];
    const unknownNames: string[] = [];
    for (const name of data.absent as string[]) {
      const result = matchStudent(String(name), students);
      if (result.ambiguous) ambiguousNames.push(String(name));
      if (!result.match && !result.ambiguous) unknownNames.push(String(name));
    }
    if (ambiguousNames.length > 0) {
      status = "needs-clarification";
      clarification = `Multiple students match: ${ambiguousNames.join(", ")}. Please select the correct student.`;
    } else if (unknownNames.length > 0) {
      status = "needs-clarification";
      clarification = `Student not found: ${unknownNames.join(", ")}. Please correct the name.`;
    } else {
      status = "ready";
      clarification = null;
    }
  }

  if (action.type === "record-payment" && data.studentName) {
    const result = matchStudent(String(data.studentName), students);
    if (result.ambiguous) {
      status = "needs-clarification";
      clarification = `Multiple students match "${data.studentName}": ${result.matches.map(m => m.name).join(", ")}. Please select the correct student.`;
      delete data.studentId;
    } else if (!result.match) {
      status = "needs-clarification";
      clarification = `Student "${data.studentName}" not found. Please correct the name.`;
      delete data.studentId;
    } else {
      status = "ready";
      clarification = null;
      data.studentId = result.match.id;
    }
  }

  const validation = validateAction({ ...action, data, status, clarification }, students);
  if (!validation.valid) {
    status = "needs-clarification";
    clarification = validation.errors.join(" ");
  }

  return { ...action, data, status, clarification };
}

export type AIResponse = {
  understood: string;
  actions: Array<{
    type: "add-student" | "mark-attendance" | "record-payment" | "add-homework" | "add-test";
    description: string;
    data: Record<string, unknown>;
  }>;
  ambiguous: string[];
};

const VALID_ACTION_TYPES = new Set(["add-student", "mark-attendance", "record-payment", "add-homework", "add-test"]);

export function parseAIResponse(response: unknown, students: Student[] = []): Interpretation {
  // Validate top-level structure
  if (!response || typeof response !== "object") {
    throw new Error("AI response must be an object");
  }
  const r = response as Record<string, unknown>;
  if (typeof r.understood !== "string") {
    throw new Error("AI response missing 'understood' string");
  }
  if (!Array.isArray(r.actions)) {
    throw new Error("AI response missing 'actions' array");
  }
  if (!Array.isArray(r.ambiguous)) {
    throw new Error("AI response missing 'ambiguous' array");
  }

  const ambiguous = r.ambiguous.map((a) => String(a));
  const proposedActions: ProposedAction[] = [];
  const actions: string[] = [];

  for (const raw of r.actions) {
    if (!raw || typeof raw !== "object") continue;
    const a = raw as Record<string, unknown>;
    if (typeof a.type !== "string" || !VALID_ACTION_TYPES.has(a.type)) continue;
    if (typeof a.description !== "string") continue;
    if (!a.data || typeof a.data !== "object" || Array.isArray(a.data)) continue;

    const type = a.type as ProposedAction["type"];
    const description = a.description;
    const data = a.data as Record<string, unknown>;

    // Run student matching for relevant action types
    let status: "ready" | "needs-clarification" | "uncertain" = "ready";
    let clarification: string | null = null;

    if (type === "record-payment" && data.studentName) {
      const result = matchStudent(String(data.studentName), students);
      if (result.ambiguous) {
        status = "needs-clarification";
        clarification = `Multiple students match "${data.studentName}": ${result.matches.map(m => m.name).join(", ")}. Please select the correct student.`;
      } else if (!result.match) {
        status = "needs-clarification";
        clarification = `Student "${data.studentName}" not found. Please correct the name.`;
      } else {
        data.studentId = result.match.id;
      }
    }

    if (type === "mark-attendance" && Array.isArray(data.absent)) {
      const ambiguousNames: string[] = [];
      const unknownNames: string[] = [];
      for (const name of data.absent as unknown[]) {
        const result = matchStudent(String(name), students);
        if (result.ambiguous) ambiguousNames.push(String(name));
        if (!result.match && !result.ambiguous) unknownNames.push(String(name));
      }
      if (ambiguousNames.length > 0) {
        status = "needs-clarification";
        clarification = `Multiple students match: ${ambiguousNames.join(", ")}. Please select the correct student.`;
      } else if (unknownNames.length > 0) {
        status = "needs-clarification";
        clarification = `Student not found: ${unknownNames.join(", ")}. Please correct the name.`;
      }
    }

    // Validate fields
    const validation = validateAction({ id: "", type, description, data, status, clarification }, students);
    if (!validation.valid) {
      status = "needs-clarification";
      clarification = validation.errors.join(" ");
    }

    const id = `${type}-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
    proposedActions.push({ id, type, description, data, status, clarification });
    actions.push(description);
  }

  if (proposedActions.length === 0 && ambiguous.length === 0) {
    ambiguous.push("Could not parse any actionable instructions. Please rephrase.");
  }

  return {
    understood: r.understood,
    className: null,
    subject: null,
    chapter: null,
    activity: null,
    deadline: null,
    actions,
    ambiguous,
    proposedActions,
  };
}

export function parseInstruction(text: string, students: Student[] = []): Interpretation {
  const actions: string[] = [];
  const ambiguous: string[] = [];
  const proposedActions: ProposedAction[] = [];
  const today = new Date().toISOString().split("T")[0];

  // ---- Detect category ----
  const isAdmission =
    /\b(add student|new student|admission)\b/i.test(text) ||
    /Student Name:/i.test(text) ||
    /admission\s+hua/i.test(text);
  const isAttendance =
    /\b(mark attendance|attendance)\b/i.test(text) ||
    /Absent\s*:?\s*/i.test(text) ||
    /absent\s+hain/i.test(text) ||
    /students\s+present/i.test(text) ||
    /all\s+students\s+present/i.test(text) ||
    /all\s+other\s+students\s+present/i.test(text) ||
    /sabhi\s+students\s+present/i.test(text) ||
    /sab\s+present/i.test(text);
  const isPayment =
    /\b(record payment|fee payment)\b/i.test(text) ||
    /Amount Paid:/i.test(text) ||
    /fee\s+receive/i.test(text) ||
    /paid\s+\d+\s+rupees/i.test(text) ||
    /fee payment of/i.test(text) ||
    (getLabel(text, "Student") && getLabel(text, "Amount")) ||
    (getLabel(text, "Student Name") && getLabel(text, "Amount Paid"));
  const isHomework =
    /\b(add homework|homework)\b/i.test(text) ||
    (getLabel(text, "Task") && getLabel(text, "Deadline")) ||
    (getLabel(text, "Subject") && getLabel(text, "Task")) ||
    (getLabel(text, "Chapter") && getLabel(text, "Task"));
  const isTest =
    /\b(add test|test)\b/i.test(text) ||
    (getLabel(text, "Date") && getLabel(text, "Subject")) ||
    (getLabel(text, "Date") && getLabel(text, "Chapter"));

  // ============ ADMISSION ============
  if (isAdmission) {
    const name = getLabel(text, "Student Name") || extractNameHinglish(text) || extractStudentNameNatural(text);
    const className = normalizeLabelClassName(getLabel(text, "Class")) || extractClassHinglish(text);
    const parentName =
      getLabel(text, "Parent/Guardian Name") ||
      getLabel(text, "Parent/Guardian name") ||
      getLabel(text, "Guardian Name") ||
      getLabel(text, "Parent's Name") ||
      getLabel(text, "Parent Name") ||
      extractParentNameHinglish(text);
    const parentContact =
      getLabel(text, "Parent Contact") ||
      getLabel(text, "Contact Number") ||
      getLabel(text, "Contact") ||
      extractContactHinglish(text);
    const admissionDate = getLabel(text, "Admission Date");
    const status = getLabel(text, "Status") || "Active";
    const labelFee =
      extractAmount(getLabel(text, "Monthly Fee")) ??
      extractAmount(getLabel(text, "Fee")) ??
      null;
    const totalFee = labelFee ?? extractFeeHinglish(text) ?? 0;

    if (!name) ambiguous.push("Student name is not clearly mentioned.");
    if (!className) ambiguous.push("Class is not clearly mentioned.");
    if (parentName === null)
      ambiguous.push("Parent/guardian name is not clearly mentioned.");
    if (parentContact === null)
      ambiguous.push("Parent contact is not clearly mentioned.");
    if (totalFee === 0 && labelFee === null && extractFeeHinglish(text) === null)
      ambiguous.push("Monthly fee is not clearly mentioned.");

    if (name && className) {
    actions.push(`Add ${name} as a new active ${className} student.`);
    proposedActions.push({
      id: `add-student-${name}`,
      type: "add-student",
      description: `Add ${name} to ${className} with parent ${parentName || "not specified"}, contact ${parentContact || "not specified"}, fee ₹${totalFee}, admitted ${admissionDate || today}.`,
      data: {
        name,
        className,
        parentName: parentName || "",
        parentContact: parentContact || "",
        totalFee,
        admissionDate: admissionDate || today,
        status,
      },
      status: "ready",
      clarification: null,
    });
    }
  }

  // ============ ATTENDANCE ============
  if (isAttendance) {
    const classMatches: string[] = [];
    const classRe = /Class\s*:?\s*(\d+)/gi;
    let cm;
    while ((cm = classRe.exec(text)) !== null) {
      const c = `Class ${cm[1]}`;
      if (!classMatches.includes(c)) classMatches.push(c);
    }

    const absentLabel =
      getLabel(text, "Absent Students") ||
      getLabel(text, "Absent Student") ||
      getLabel(text, "Present Students") ||
      getLabel(text, "Absent");
    let absentNames: string[] = [];
    if (absentLabel) {
      absentNames = absentLabel
        .split(/\s+and\s+|\s+aur\s+|,\s*/)
        .map((n) => n.trim())
        .filter(Boolean);
    } else {
      // Hinglish: "Class 9 mein X aur Y absent hain" / "absent hai" (try before free-text)
      const hm = text.match(/Class\s+\d+\s+mein\s+(.+?)\s+absent\s+hain/i);
      const hm2 = text.match(/Class\s+\d+\s+mein\s+(.+?)\s+absent\s+hai/i);
      // Free-text: "Absent students Rahul Verma and Ananya Singh." (no colon)
      const fs1 = text.match(/Absent\s+students?\s+(.+?)(?:\.|$)/i);
      // Free-text: "Class 9: Rahul Verma and Ananya Singh absent." (strip class prefix first)
      const textWithoutClass = text.replace(/Class\s*:?\s*\d+\s*:?/gi, "");
      const fs2 = textWithoutClass.match(/^([^.]+?)\s+absent\b/i);

      if (hm) {
        absentNames = hm[1]
          .split(/\s+and\s+|\s+aur\s+|,\s*/)
          .map((n) => n.trim())
          .filter(Boolean);
      } else if (hm2) {
        absentNames = hm2[1]
          .split(/\s+and\s+|\s+aur\s+|,\s*/)
          .map((n) => n.trim())
          .filter(Boolean);
      } else if (fs1) {
        absentNames = fs1[1]
          .split(/\s+and\s+|\s+aur\s+|,\s*/)
          .map((n) => n.trim())
          .filter(Boolean);
      } else if (fs2) {
        absentNames = fs2[1]
          .split(/\s+and\s+|\s+aur\s+|,\s*/)
          .map((n) => n.trim())
          .filter(Boolean);
      }
    }

    // Student matching: check absent names against student records
    let attendanceStatus: "ready" | "needs-clarification" | "uncertain" = "ready";
    let attendanceClarification: string | null = null;
    if (students.length > 0 && absentNames.length > 0) {
      const ambiguousNames: string[] = [];
      const unknownNames: string[] = [];
      for (const name of absentNames) {
        const result = matchStudent(name, students);
        if (result.ambiguous) ambiguousNames.push(name);
        if (!result.match && !result.ambiguous) unknownNames.push(name);
      }
      if (ambiguousNames.length > 0) {
        attendanceStatus = "needs-clarification";
        attendanceClarification = `Multiple students match: ${ambiguousNames.join(", ")}. Please select the correct student.`;
      } else if (unknownNames.length > 0) {
        attendanceStatus = "needs-clarification";
        attendanceClarification = `Student not found: ${unknownNames.join(", ")}. Please correct the name.`;
      }
    }
    const allPresent =
      /all\s+students\s+present/i.test(text) ||
      /all\s+existing\s+students\s+present/i.test(text) ||
      /all\s+other\s+students\s+present/i.test(text) ||
      /sabhi\s+existing\s+students\s+present/i.test(text) ||
      /sabhi\s+students\s+present/i.test(text) ||
      /sab\s+present/i.test(text);

    const attendanceClasses = classMatches.length > 0 ? classMatches : [null];

    for (const cls of attendanceClasses) {
      const classAbsent = absentNames;
      const classAllPresent = allPresent;

      if (!cls && !classAllPresent) {
        ambiguous.push("Class is not clearly mentioned for attendance.");
        continue;
      }
      if (!classAllPresent && classAbsent.length === 0) {
        ambiguous.push("No absent students mentioned for attendance.");
        continue;
      }

      actions.push(
        classAllPresent
          ? cls
            ? `Mark all existing ${cls} students as Present.`
            : `Mark all existing students as Present.`
          : `Mark ${classAbsent.join(", ")} as Absent${cls ? ` in ${cls}` : ""}; others as Present.`
      );
      proposedActions.push({
        id: `attendance-${cls || "all"}`,
        type: "mark-attendance",
        description: `In ${cls || "all classes"}: ${classAllPresent ? "all → Present" : classAbsent.join(", ") + " → Absent; others → Present"}.`,
        data: { className: cls || null, absent: classAbsent, present: classAllPresent ? "all" : "rest" },
        status: attendanceStatus,
        clarification: attendanceClarification,
      });
  }
  }

  // ============ FEE PAYMENT ============
  if (isPayment) {
    const labelStudent = getLabel(text, "Student") || getLabel(text, "Student Name");
    const hinglishPayment = extractPaymentHinglish(text);
    const naturalPayment = extractPaymentNatural(text);
    const studentName = labelStudent || (hinglishPayment ? hinglishPayment.name : null) || (naturalPayment ? naturalPayment.name : null);
    const labelAmount =
      extractAmount(getLabel(text, "Amount")) ||
      extractAmount(getLabel(text, "Amount Paid")) ||
      null;
    const amount = labelAmount ?? (hinglishPayment ? hinglishPayment.amount : null) ?? (naturalPayment ? naturalPayment.amount : null) ?? 0;
    const mode = (getLabel(text, "Mode") || (naturalPayment ? naturalPayment.mode : null) || "Cash").trim();
    const normalizedMode =
      mode.toLowerCase() === "upi" ? "UPI" : mode.toLowerCase() === "bank transfer" ? "Bank Transfer" : "Cash";

    if (!studentName) ambiguous.push("Student name is not clearly mentioned for the fee payment.");
    if (amount === 0) ambiguous.push("Fee amount is not clearly mentioned.");

    // Student matching
    let paymentStatus: "ready" | "needs-clarification" | "uncertain" = "ready";
    let paymentClarification: string | null = null;
    if (students.length > 0 && studentName) {
      const result = matchStudent(studentName, students);
      if (result.ambiguous) {
        paymentStatus = "needs-clarification";
        paymentClarification = `Multiple students match "${studentName}": ${result.matches.map(m => m.name).join(", ")}. Please select the correct student.`;
      } else if (!result.match) {
        paymentStatus = "needs-clarification";
        paymentClarification = `Student "${studentName}" not found. Please correct the name.`;
      }
    }

    if (studentName && amount > 0) {
      actions.push(`Record ₹${amount} ${normalizedMode} payment for ${studentName}.`);
      proposedActions.push({
        id: `payment-${studentName}`,
        type: "record-payment",
        description: `Record ₹${amount} payment (${normalizedMode}) for ${studentName}.`,
        data: { studentName, amount, mode: normalizedMode },
        status: paymentStatus,
        clarification: paymentClarification,
      });
    }
  }

  // ============ HOMEWORK ============
  if (isHomework && !isTest) {
    const className = normalizeLabelClassName(getLabel(text, "Class")) || extractClassHinglish(text);
    const subject = getLabel(text, "Subject") || (text.match(/Class\s+\d+\s+(\w+)\s+mein/i)?.[1] ?? null);
    const chapter = getLabel(text, "Chapter");
    const task = getLabel(text, "Task");
    const deadline = getLabel(text, "Deadline") || (text.match(/(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)/i)?.[1] ?? null);

    // Try Hinglish homework pattern when label-based extraction is incomplete
    const hm = text.match(/Class\s+(\d+)\s+(\w+)\s+Chapter\s+(\d+)\s+ke\s+questions\s+([\d–\-]+)\s+homework/i);
    const hm2 = text.match(/Class\s+(\d+)\s+(\w+)\s+mein\s+aaj\s+Chapter\s+(\d+)\s+ka\s+homework/i);
    if (hm2 && (!className || !subject || !task)) {
      const dl = text.match(/(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)/i)?.[1] || "Not specified";
      actions.push(`Add homework for Class ${hm2[1]} ${hm2[2]}: Chapter ${hm2[3]} homework, due ${dl}.`);
      proposedActions.push({
        id: `homework-Class${hm2[1]}-${hm2[2]}`,
        type: "add-homework",
        description: `Homework for Class ${hm2[1]} ${hm2[2]}: Chapter ${hm2[3]} homework. Deadline: ${dl}.`,
        data: { className: `Class ${hm2[1]}`, subject: hm2[2], chapter: hm2[3], task: `Chapter ${hm2[3]} homework`, deadline: dl },
        status: "ready",
        clarification: null,
      });
    } else if (hm && (!className || !subject || !task)) {
      actions.push(`Add homework for Class ${hm[1]} ${hm[2]}: Complete questions ${hm[4]} from Chapter ${hm[3]}, due Friday.`);
      proposedActions.push({
        id: `homework-Class${hm[1]}-${hm[2]}`,
        type: "add-homework",
        description: `Homework for Class ${hm[1]} ${hm[2]}: Complete questions ${hm[4]} from Chapter ${hm[3]}. Deadline: Friday.`,
        data: {
          className: `Class ${hm[1]}`,
          subject: hm[2],
          chapter: hm[3],
          task: `Complete questions ${hm[4]} from Chapter ${hm[3]}`,
          deadline: "Friday",
        },
        status: "ready",
      clarification: null,
    });
    } else {
      if (!className) ambiguous.push("Class is not clearly mentioned for homework.");
      if (!subject) ambiguous.push("Subject is not clearly mentioned for homework.");
      if (!task) ambiguous.push("Homework task is not clearly mentioned.");

      if (className && subject && task) {
        actions.push(`Add homework for ${className} ${subject}: ${task}, due ${deadline || "Not specified"}.`);
        proposedActions.push({
          id: `homework-${className}-${subject}`,
          type: "add-homework",
          description: `Homework for ${className} ${subject}: ${task}. Deadline: ${deadline || "Not specified"}.`,
        data: { className, subject, chapter: chapter || "", task, deadline: deadline || "" },
        status: "ready",
        clarification: null,
      });
    }
    }
  }

  // ============ TEST ============
  if (isTest) {
    const className = normalizeLabelClassName(getLabel(text, "Class")) || extractClassHinglish(text);
    const subject =
      getLabel(text, "Subject") ||
      (text.match(/Create a\s+(\w+)\s+test/i)?.[1] ?? null) ||
      (text.match(/(\w+)\s+test for/i)?.[1] ?? null);
    const chapter =
      getLabel(text, "Topic") ||
      getLabel(text, "Chapter") ||
      null;
    const date =
      getLabel(text, "Test date") ||
      getLabel(text, "Test Date") ||
      getLabel(text, "Date") ||
      null;

    // Try Hinglish test pattern when label-based extraction is incomplete
    const tm = text.match(/Class\s+(\d+)\s+(\w+)\s+Chapter\s+(\d+)\s+ka\s+test/i);
    if (tm && (!className || !subject)) {
      actions.push(`Schedule ${tm[2]} test for Class ${tm[1]} (Chapter ${tm[3]}).`);
      proposedActions.push({
        id: `test-Class${tm[1]}-${tm[2]}`,
        type: "add-test",
        description: `Test for Class ${tm[1]} ${tm[2]}, Chapter ${tm[3]}.`,
        data: { className: `Class ${tm[1]}`, subject: tm[2], chapter: tm[3], date: "" },
        status: "ready",
      clarification: null,
    });
    } else {
      if (!className) ambiguous.push("Class is not clearly mentioned for the test.");
      if (!subject) ambiguous.push("Subject is not clearly mentioned for the test.");

      if (className && subject) {
        actions.push(`Schedule ${subject} test for ${className} (Chapter ${chapter || "Not specified"}) on ${date || "Not specified"}.`);
        proposedActions.push({
          id: `test-${className}-${subject}`,
          type: "add-test",
          description: `Test for ${className} ${subject}, Chapter ${chapter || "Not specified"}. Date: ${date || "Not specified"}.`,
        data: { className, subject, chapter: chapter || "", date: date || "" },
        status: "ready",
        clarification: null,
      });
    }
    }
  }

  const parts: string[] = [];
  if (isAdmission) parts.push("new student admission");
  if (isAttendance) parts.push("attendance update");
  if (isPayment) parts.push("fee payment");
  if (isHomework) parts.push("homework");
  if (isTest) parts.push("test scheduling");
  const understood = parts.length > 0 ? parts.join(", ") : "No clear classroom activity detected.";

  if (proposedActions.length === 0) {
    ambiguous.push("Could not parse any actionable instructions. Please rephrase.");
  }

  return { understood, className: null, subject: null, chapter: null, activity: null, deadline: null, actions, ambiguous, proposedActions };
}
