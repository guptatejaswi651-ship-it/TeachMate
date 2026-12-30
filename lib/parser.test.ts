import { test } from "node:test";
import assert from "node:assert";
import { parseInstruction, matchStudent, validateAction, revalidateAction, parseAIResponse, type Interpretation } from "./parser.ts";

function assertAction(result: Interpretation, expectedType: Interpretation["proposedActions"][0]["type"]) {
  assert.ok(result.proposedActions.length > 0, `Expected at least one proposed action, got: ${result.understood}`);
  assert.strictEqual(
    result.proposedActions[0].type,
    expectedType,
    `Expected first action type ${expectedType}, got ${result.proposedActions[0].type}`
  );
}

function assertAmbiguous(result: Interpretation) {
  assert.ok(result.ambiguous.length > 0, `Expected ambiguous result, got: ${result.understood}`);
}

// ============ add-student ============

test("add-student: label-based English", () => {
  const result = parseInstruction(
    "Student Name: Aarav Sharma. Class: 9. Parent Name: Rajesh Sharma. Parent Contact: 9876543210. Monthly Fee: 2000. Admission Date: 2026-01-15. Status: Active"
  );
  assertAction(result, "add-student");
  const data = result.proposedActions[0].data as { name: string; className: string };
  assert.strictEqual(data.name, "Aarav Sharma");
  assert.strictEqual(data.className, "Class 9");
});

test("add-student: Hinglish admission", () => {
  const result = parseInstruction(
    "Aarav Sharma ka Class 9 mein admission hua hai. Parent Rajesh Sharma hain. Contact 9876543210 hai. Monthly fee ₹2000 hai."
  );
  assertAction(result, "add-student");
  const data = result.proposedActions[0].data as { name: string; className: string };
  assert.strictEqual(data.name, "Aarav Sharma");
  assert.strictEqual(data.className, "Class 9");
});

test("add-student: guardian name label", () => {
  const result = parseInstruction("Student Name: Aarav Mehta. Class: 8. Guardian name: Rajesh Mehta. Contact number: 9876543210. Monthly Fee: 1500.");
  assertAction(result, "add-student");
  const data = result.proposedActions[0].data as { parentName: string };
  assert.strictEqual(data.parentName, "Rajesh Mehta");
});

test("add-student: parent/guardian name label", () => {
  const result = parseInstruction("Student Name: Aarav Mehta. Class: 8. Parent/Guardian name: Rajesh Mehta. Contact number: 9876543210. Monthly Fee: 1500.");
  assertAction(result, "add-student");
  const data = result.proposedActions[0].data as { parentName: string };
  assert.strictEqual(data.parentName, "Rajesh Mehta");
});

test("add-student: parent contact number label", () => {
  const result = parseInstruction("Student Name: Aarav Mehta. Class: 8. Parent Name: Rajesh Mehta. Contact number: 9876543210. Monthly Fee: 1500.");
  assertAction(result, "add-student");
  const data = result.proposedActions[0].data as { parentContact: string };
  assert.strictEqual(data.parentContact, "9876543210");
});
test("add-student: missing name is ambiguous", () => {
  const result = parseInstruction("Class: 9, Parent Name: Mr. Sharma, Parent Contact: 9876543210");
  assertAmbiguous(result);
});

// ============ mark-attendance ============

test("attendance: Absent Students label", () => {
  const result = parseInstruction("Absent Students: Rahul, Priya. Class: 9");
  assertAction(result, "mark-attendance");
  const data = result.proposedActions[0].data as { absent: string[]; className: string | null };
  assert.ok(data.absent.includes("Rahul"));
  assert.ok(data.absent.includes("Priya"));
  assert.strictEqual(data.className, "Class 9");
});

test("attendance: Absent label singular", () => {
  const result = parseInstruction("Absent: Rahul Verma. Class: 8");
  assertAction(result, "mark-attendance");
  const data = result.proposedActions[0].data as { absent: string[] };
  assert.ok(data.absent.includes("Rahul Verma"));
});

test("attendance: Hinglish absent hain", () => {
  const result = parseInstruction("Class 9 mein Rahul aur Priya absent hain");
  assertAction(result, "mark-attendance");
  const data = result.proposedActions[0].data as { absent: string[]; className: string | null };
  assert.ok(data.absent.includes("Rahul"));
  assert.ok(data.absent.includes("Priya"));
  assert.strictEqual(data.className, "Class 9");
});

test("attendance: Hinglish absent hai singular", () => {
  const result = parseInstruction("Class 8 mein Rahul absent hai");
  assertAction(result, "mark-attendance");
  const data = result.proposedActions[0].data as { absent: string[] };
  assert.ok(data.absent.includes("Rahul"));
});

test("attendance: all students present English", () => {
  const result = parseInstruction("All students present in Class 9");
  assertAction(result, "mark-attendance");
  const data = result.proposedActions[0].data as { present: string; className: string | null };
  assert.strictEqual(data.present, "all");
  assert.strictEqual(data.className, "Class 9");
});

test("attendance: all other students present", () => {
  const result = parseInstruction("All other students present in Class 10");
  assertAction(result, "mark-attendance");
  const data = result.proposedActions[0].data as { present: string };
  assert.strictEqual(data.present, "all");
});

test("attendance: Hinglish sab present", () => {
  const result = parseInstruction("Class 9 mein sab present hain");
  assertAction(result, "mark-attendance");
  const data = result.proposedActions[0].data as { present: string };
  assert.strictEqual(data.present, "all");
});

test("attendance: missing class is ambiguous", () => {
  const result = parseInstruction("Absent: Rahul");
  assertAmbiguous(result);
});

test("attendance: no absent students is ambiguous", () => {
  const result = parseInstruction("Class 9 attendance");
  assertAmbiguous(result);
});

// ============ record-payment ============

test("payment: label-based English", () => {
  const result = parseInstruction("Student: Rahul Sharma. Amount: ₹500. Mode: UPI");
  assertAction(result, "record-payment");
  const data = result.proposedActions[0].data as { studentName: string; amount: number; mode: string };
  assert.strictEqual(data.studentName, "Rahul Sharma");
  assert.strictEqual(data.amount, 500);
  assert.strictEqual(data.mode, "UPI");
});

test("payment: Hinglish fee receive", () => {
  const result = parseInstruction("Rahul ki ₹500 fee receive hui hai through UPI");
  assertAction(result, "record-payment");
  const data = result.proposedActions[0].data as { studentName: string; amount: number };
  assert.strictEqual(data.studentName, "Rahul");
  assert.strictEqual(data.amount, 500);
});

test("payment: natural language Sneha Reddy UPI", () => {
  const result = parseInstruction("Sneha Reddy paid 1200 rupees today through UPI.\n\nRecord a fee payment of 1200 for student Sneha Reddy in Class 10.\n\nPayment mode: UPI.\nPayment date: Today.");
  assertAction(result, "record-payment");
  const data = result.proposedActions[0].data as { studentName: string; amount: number; mode: string };
  assert.strictEqual(data.studentName, "Sneha Reddy");
  assert.strictEqual(data.amount, 1200);
  assert.strictEqual(data.mode, "UPI");
});
test("payment: missing amount is ambiguous", () => {
  const result = parseInstruction("Student: Rahul Sharma, Mode: Cash");
  assertAmbiguous(result);
});

// ============ add-homework ============

test("homework: label-based English", () => {
  const result = parseInstruction(
    "Class: 9. Subject: Maths. Chapter: 3. Task: Complete exercises 1-10. Deadline: Friday"
  );
  assertAction(result, "add-homework");
  const data = result.proposedActions[0].data as { className: string; subject: string; task: string };
  assert.strictEqual(data.className, "Class 9");
  assert.strictEqual(data.subject, "Maths");
  assert.strictEqual(data.task, "Complete exercises 1-10");
});

test("homework: Hinglish ke questions", () => {
  const result = parseInstruction(
    "Class 9 Maths Chapter 3 ke questions 1-15 homework Friday tak submit karna hai."
  );
  assertAction(result, "add-homework");
  const data = result.proposedActions[0].data as { className: string; subject: string };
  assert.strictEqual(data.className, "Class 9");
  assert.strictEqual(data.subject, "Maths");
});

test("homework: Hinglish aaj chapter", () => {
  const result = parseInstruction("Class 9 Maths mein aaj Chapter 3 ka homework diya hai. Friday ko submit karna hai.");
  assertAction(result, "add-homework");
  const data = result.proposedActions[0].data as { className: string; subject: string; chapter: string };
  assert.strictEqual(data.className, "Class 9");
  assert.strictEqual(data.subject, "Maths");
  assert.strictEqual(data.chapter, "3");
});

test("admission: natural add student", () => {
  const result = parseInstruction("Add student Aarav Mehta to Class 8. Parent Name: Rajesh Mehta. Parent Contact: 9876543210. Monthly Fee: 1500.");
  assertAction(result, "add-student");
  const data = result.proposedActions[0].data as { name: string; className: string; parentName: string };
  assert.strictEqual(data.name, "Aarav Mehta");
  assert.strictEqual(data.className, "Class 8");
  assert.strictEqual(data.parentName, "Rajesh Mehta");
});

test("homework: missing subject is ambiguous", () => {
  const result = parseInstruction("Class: 9, Task: Read chapter");
  assertAmbiguous(result);
});

// ============ add-test ============

test("test: label-based English", () => {
  const result = parseInstruction("Class: 10. Subject: Science. Chapter: 3. Date: Monday");
  assertAction(result, "add-test");
  const data = result.proposedActions[0].data as { className: string; subject: string; chapter: string };
  assert.strictEqual(data.className, "Class 10");
  assert.strictEqual(data.subject, "Science");
  assert.strictEqual(data.chapter, "3");
});

test("test: Hinglish ka test", () => {
  const result = parseInstruction("Class 10 Science Chapter 3 ka test next Monday hai.");
  assertAction(result, "add-test");
  const data = result.proposedActions[0].data as { className: string; subject: string };
  assert.strictEqual(data.className, "Class 10");
  assert.strictEqual(data.subject, "Science");
});

test("test: natural language Science test", () => {
  const result = parseInstruction("Create a Science test for Class 10.\nTopic: Chapter 4 — Materials.\nTest date: 3 January 2027.\nMaximum marks: 25.\nSave this test in Class 10 test records.");
  assertAction(result, "add-test");
  const data = result.proposedActions[0].data as { className: string; subject: string; chapter: string; date: string };
  assert.strictEqual(data.className, "Class 10");
  assert.strictEqual(data.subject, "Science");
  assert.strictEqual(data.chapter, "Chapter 4 — Materials");
  assert.strictEqual(data.date, "3 January 2027");
});

// ============ student matching ============

const sampleStudents = [
  { id: "s1", name: "Rahul Sharma", studentId: "STU001", className: "Class 9", parentName: "Mr. Sharma", parentContact: "9876543210", admissionDate: "2026-01-15", status: "Active" as const },
  { id: "s2", name: "Rahul Verma", studentId: "STU006", className: "Class 9", parentName: "Mr. Verma", parentContact: "9876543211", admissionDate: "2026-01-10", status: "Active" as const },
  { id: "s3", name: "Priya Patel", studentId: "STU002", className: "Class 9", parentName: "Mrs. Patel", parentContact: "9876543212", admissionDate: "2026-01-20", status: "Active" as const },
];

test("matchStudent: exact unique match", () => {
  const result = matchStudent("Rahul Sharma", sampleStudents);
  assert.ok(result.match);
  assert.strictEqual(result.match.name, "Rahul Sharma");
  assert.strictEqual(result.ambiguous, false);
});

test("matchStudent: partial name matches multiple students", () => {
  const result = matchStudent("Rahul", sampleStudents);
  assert.strictEqual(result.match, null);
  assert.strictEqual(result.ambiguous, true);
  assert.strictEqual(result.matches.length, 2);
});

test("matchStudent: unknown student returns no match", () => {
  const result = matchStudent("Unknown Student", sampleStudents);
  assert.strictEqual(result.match, null);
  assert.strictEqual(result.ambiguous, false);
  assert.strictEqual(result.matches.length, 0);
});

test("matchStudent: payment with ambiguous student is needs-clarification", () => {
  const result = parseInstruction("Student: Rahul. Amount: 500. Mode: Cash", sampleStudents);
  assertAction(result, "record-payment");
  assert.strictEqual(result.proposedActions[0].status, "needs-clarification");
  assert.ok(result.proposedActions[0].clarification);
});

test("matchStudent: payment with unique student is ready", () => {
  const result = parseInstruction("Student: Priya Patel. Amount: 500. Mode: Cash", sampleStudents);
  assertAction(result, "record-payment");
  assert.strictEqual(result.proposedActions[0].status, "ready");
});

test("matchStudent: attendance with ambiguous absent student is needs-clarification", () => {
  const result = parseInstruction("Absent Students: Rahul. Class: 9", sampleStudents);
  assertAction(result, "mark-attendance");
  assert.strictEqual(result.proposedActions[0].status, "needs-clarification");
});

test("matchStudent: valid action preserved alongside ambiguous one", () => {
  const result = parseInstruction(
    "Student: Priya Patel. Amount: 500. Mode: Cash. Absent Students: Rahul. Class: 9",
    sampleStudents
  );
  // Should have both payment (ready) and attendance (needs-clarification)
  assert.ok(result.proposedActions.length >= 1);
  const payment = result.proposedActions.find((a) => a.type === "record-payment");
  const attendance = result.proposedActions.find((a) => a.type === "mark-attendance");
  if (payment) assert.strictEqual(payment.status, "ready");
  if (attendance) assert.strictEqual(attendance.status, "needs-clarification");
});

test("empty input is ambiguous", () => {
  const result = parseInstruction("");
  assertAmbiguous(result);
});

test("unclear input is ambiguous", () => {
  const result = parseInstruction("blah blah blah nothing useful");
  assertAmbiguous(result);
});

test("Class N: prefix format for attendance", () => {
  const result = parseInstruction("Class 9: Rahul and Priya absent.");
  assertAction(result, "mark-attendance");
  const data = result.proposedActions[0].data as { absent: string[]; className: string | null };
  assert.ok(data.absent.includes("Rahul"));
  assert.ok(data.absent.includes("Priya"));
  assert.strictEqual(data.className, "Class 9");
});

// ============ validateAction tests ============

test("validateAction: payment with amount 0 is invalid", () => {
  const action = { id: "p1", type: "record-payment" as const, description: "test", data: { studentName: "Priya Patel", amount: 0, mode: "Cash" }, status: "ready" as const, clarification: null };
  const result = validateAction(action, sampleStudents);
  assert.strictEqual(result.valid, false);
  assert.ok(result.errors.some((e) => e.includes("greater than zero")));
});

test("validateAction: payment with non-numeric amount is invalid", () => {
  const action = { id: "p2", type: "record-payment" as const, description: "test", data: { studentName: "Priya Patel", amount: "abc", mode: "Cash" }, status: "ready" as const, clarification: null };
  const result = validateAction(action, sampleStudents);
  assert.strictEqual(result.valid, false);
});

test("validateAction: payment with negative amount is invalid", () => {
  const action = { id: "p3", type: "record-payment" as const, description: "test", data: { studentName: "Priya Patel", amount: -5, mode: "Cash" }, status: "ready" as const, clarification: null };
  const result = validateAction(action, sampleStudents);
  assert.strictEqual(result.valid, false);
});

test("validateAction: payment with unknown student is invalid", () => {
  const action = { id: "p4", type: "record-payment" as const, description: "test", data: { studentName: "Unknown Person", amount: 100, mode: "Cash" }, status: "ready" as const, clarification: null };
  const result = validateAction(action, sampleStudents);
  assert.strictEqual(result.valid, false);
  assert.ok(result.errors.some((e) => e.includes("not found")));
});

test("validateAction: payment with valid data is valid", () => {
  const action = { id: "p5", type: "record-payment" as const, description: "test", data: { studentName: "Priya Patel", amount: 100, mode: "Cash" }, status: "ready" as const, clarification: null };
  const result = validateAction(action, sampleStudents);
  assert.strictEqual(result.valid, true);
});

test("validateAction: attendance with missing class is invalid", () => {
  const action = { id: "a1", type: "mark-attendance" as const, description: "test", data: { className: "", absent: [], present: "rest" }, status: "ready" as const, clarification: null };
  const result = validateAction(action, sampleStudents);
  assert.strictEqual(result.valid, false);
  assert.ok(result.errors.some((e) => e.includes("Class is required")));
});

test("validateAction: homework with missing task is invalid", () => {
  const action = { id: "h1", type: "add-homework" as const, description: "test", data: { className: "Class 9", subject: "Maths", chapter: "3", task: "", deadline: "Friday" }, status: "ready" as const, clarification: null };
  const result = validateAction(action, sampleStudents);
  assert.strictEqual(result.valid, false);
  assert.ok(result.errors.some((e) => e.includes("Task is required")));
});

test("validateAction: test with missing subject is invalid", () => {
  const action = { id: "t1", type: "add-test" as const, description: "test", data: { className: "Class 10", subject: "", chapter: "3", date: "Monday" }, status: "ready" as const, clarification: null };
  const result = validateAction(action, sampleStudents);
  assert.strictEqual(result.valid, false);
  assert.ok(result.errors.some((e) => e.includes("Subject is required")));
});

test("validateAction: add-student with missing name is invalid", () => {
  const action = { id: "s1", type: "add-student" as const, description: "test", data: { name: "", className: "Class 9", parentName: "X", parentContact: "123", totalFee: 100 }, status: "ready" as const, clarification: null };
  const result = validateAction(action, sampleStudents);
  assert.strictEqual(result.valid, false);
  assert.ok(result.errors.some((e) => e.includes("Student name is required")));
});

// ============ revalidateAction tests ============

test("revalidateAction: ambiguous name stays needs-clarification", () => {
  const action = { id: "p1", type: "record-payment" as const, description: "test", data: { studentName: "Rahul", amount: 100, mode: "Cash" }, status: "ready" as const, clarification: null };
  const result = revalidateAction(action, sampleStudents);
  assert.strictEqual(result.status, "needs-clarification");
  assert.ok(result.clarification);
});

test("revalidateAction: unique name becomes ready", () => {
  const action = { id: "p2", type: "record-payment" as const, description: "test", data: { studentName: "Priya Patel", amount: 100, mode: "Cash" }, status: "needs-clarification" as const, clarification: "old" };
  const result = revalidateAction(action, sampleStudents);
  assert.strictEqual(result.status, "ready");
  assert.strictEqual(result.clarification, null);
});

test("revalidateAction: duplicate exact-name students stored as ambiguous studentId", () => {
  const dupStudents = [
    { id: "d1", name: "Rahul Sharma", studentId: "STU010", className: "Class 9", parentName: "A", parentContact: "1", admissionDate: "2026-01-01", status: "Active" as const },
    { id: "d2", name: "Rahul Sharma", studentId: "STU011", className: "Class 9", parentName: "B", parentContact: "2", admissionDate: "2026-01-02", status: "Active" as const },
  ];
  const action = { id: "p1", type: "record-payment" as const, description: "test", data: { studentName: "Rahul Sharma", amount: 100, mode: "Cash" }, status: "ready" as const, clarification: null };
  const result = revalidateAction(action, dupStudents);
  assert.strictEqual(result.status, "needs-clarification");
  assert.ok(result.clarification?.includes("Ambiguous student") || result.clarification?.includes("Multiple students match"));
  assert.strictEqual(result.data.studentId, undefined);
});

test("revalidateAction: unique name stores studentId", () => {
  const action = { id: "p1", type: "record-payment" as const, description: "test", data: { studentName: "Priya Patel", amount: 100, mode: "Cash" }, status: "ready" as const, clarification: null };
  const result = revalidateAction(action, sampleStudents);
  assert.strictEqual(result.status, "ready");
  assert.strictEqual(result.data.studentId, "s3");
});
test("revalidateAction: attendance with unknown student becomes needs-clarification", () => {
  const action = { id: "a1", type: "mark-attendance" as const, description: "test", data: { className: "Class 9", absent: ["Unknown Person"], present: "rest" }, status: "ready" as const, clarification: null };
  const result = revalidateAction(action, sampleStudents);
  assert.strictEqual(result.status, "needs-clarification");
  assert.ok(result.clarification?.includes("not found"));
});

// ============ parseAIResponse tests ============

test("parseAIResponse: valid response produces Interpretation", () => {
  const response = {
    understood: "fee payment",
    actions: [{ type: "record-payment", description: "Record payment", data: { studentName: "Priya Patel", amount: 500, mode: "Cash" } }],
    ambiguous: [],
  };
  const result = parseAIResponse(response, sampleStudents);
  assert.strictEqual(result.proposedActions.length, 1);
  assert.strictEqual(result.proposedActions[0].type, "record-payment");
  assert.strictEqual(result.proposedActions[0].status, "ready");
});

test("parseAIResponse: malformed response throws", () => {
  assert.throws(() => parseAIResponse("not an object", sampleStudents));
  assert.throws(() => parseAIResponse(null, sampleStudents));
  assert.throws(() => parseAIResponse(42, sampleStudents));
});

test("parseAIResponse: missing understood throws", () => {
  const response = { actions: [], ambiguous: [] };
  assert.throws(() => parseAIResponse(response, sampleStudents));
});

test("parseAIResponse: missing actions throws", () => {
  const response = { understood: "test", ambiguous: [] };
  assert.throws(() => parseAIResponse(response, sampleStudents));
});

test("parseAIResponse: invalid action type skipped", () => {
  const response = {
    understood: "test",
    actions: [{ type: "invalid-type", description: "test", data: {} }],
    ambiguous: [],
  };
  const result = parseAIResponse(response, sampleStudents);
  assert.strictEqual(result.proposedActions.length, 0);
});

test("parseAIResponse: ambiguous student produces needs-clarification", () => {
  const response = {
    understood: "fee payment",
    actions: [{ type: "record-payment", description: "Record payment", data: { studentName: "Rahul", amount: 500, mode: "Cash" } }],
    ambiguous: [],
  };
  const result = parseAIResponse(response, sampleStudents);
  assert.strictEqual(result.proposedActions[0].status, "needs-clarification");
});

test("parseAIResponse: multiple actions preserved", () => {
  const response = {
    understood: "homework, attendance",
    actions: [
      { type: "add-homework", description: "HW", data: { className: "Class 9", subject: "Maths", chapter: "3", task: "Exercises", deadline: "Friday" } },
      { type: "mark-attendance", description: "Att", data: { className: "Class 9", absent: ["Rahul Sharma"], present: "rest" } },
    ],
    ambiguous: [],
  };
  const result = parseAIResponse(response, sampleStudents);
  assert.strictEqual(result.proposedActions.length, 2);
});

test("parseAIResponse: non-object action skipped", () => {
  const response = {
    understood: "test",
    actions: [null, 42, "string", { type: "add-test", description: "Test", data: { className: "Class 10", subject: "Science", chapter: "3", date: "Monday" } }],
    ambiguous: [],
  };
  const result = parseAIResponse(response, sampleStudents);
  assert.strictEqual(result.proposedActions.length, 1);
});

test("parseAIResponse: actions without data skipped", () => {
  const response = {
    understood: "test",
    actions: [{ type: "add-test", description: "Test" }],
    ambiguous: [],
  };
  const result = parseAIResponse(response, sampleStudents);
  assert.strictEqual(result.proposedActions.length, 0);
});
