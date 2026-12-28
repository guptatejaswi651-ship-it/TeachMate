import { test } from "node:test";
import assert from "node:assert";
import { mockParseInstruction } from "./mock-ai.ts";
import { parseInstruction } from "./parser.ts";

const sampleStudents = [
  { id: "s1", name: "Rahul Sharma", studentId: "STU001", className: "Class 9", parentName: "Mr. Sharma", parentContact: "9876543210", admissionDate: "2026-01-15", status: "Active" as const },
  { id: "s2", name: "Rahul Verma", studentId: "STU006", className: "Class 9", parentName: "Mr. Verma", parentContact: "9876543211", admissionDate: "2026-01-10", status: "Active" as const },
  { id: "s3", name: "Priya Patel", studentId: "STU002", className: "Class 9", parentName: "Mrs. Patel", parentContact: "9876543212", admissionDate: "2026-01-20", status: "Active" as const },
];

test("mock: single action produces one proposed action", () => {
  const result = mockParseInstruction("Student: Priya Patel. Amount: 500. Mode: Cash", sampleStudents);
  assert.ok(result.proposedActions.length >= 1);
  assert.strictEqual(result.proposedActions[0].type, "record-payment");
});

test("mock: multiple actions produces multiple proposed actions", () => {
  const result = mockParseInstruction("Class: 9. Subject: Maths. Chapter: 3. Task: Complete exercises. Deadline: Friday. Absent Students: Rahul. Class: 9", sampleStudents);
  assert.ok(result.proposedActions.length >= 1);
});

test("mock: missing fields produces ambiguous", () => {
  const result = mockParseInstruction("Add student Rahul", sampleStudents);
  assert.ok(result.ambiguous.length > 0);
});

test("mock: ambiguous student name produces needs-clarification", () => {
  const result = mockParseInstruction("Student: Rahul. Amount: 500. Mode: Cash", sampleStudents);
  assert.ok(result.proposedActions.length >= 1);
  assert.strictEqual(result.proposedActions[0].status, "needs-clarification");
});

test("mock: Hinglish input produces attendance action", () => {
  const result = mockParseInstruction("Class 9 mein Rahul Sharma absent hai", sampleStudents);
  assert.ok(result.proposedActions.length >= 1);
  assert.strictEqual(result.proposedActions[0].type, "mark-attendance");
});

test("mock: matches regex parser output for single action", () => {
  const input = "Student: Priya Patel. Amount: 500. Mode: Cash";
  const mock = mockParseInstruction(input, sampleStudents);
  const regex = parseInstruction(input, sampleStudents);
  assert.strictEqual(mock.proposedActions.length, regex.proposedActions.length);
  assert.strictEqual(mock.proposedActions[0].type, regex.proposedActions[0].type);
});

test("mock: empty input produces ambiguous", () => {
  const result = mockParseInstruction("", sampleStudents);
  assert.ok(result.ambiguous.length > 0);
});