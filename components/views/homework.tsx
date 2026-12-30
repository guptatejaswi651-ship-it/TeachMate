"use client";

import { useState } from "react";
import { type HomeworkItem } from "@/lib/storage";

type HomeworkViewProps = {
  homework: HomeworkItem[];
  setHomework?: (h: HomeworkItem[]) => void;
};

const CLASSES = ["Class 7", "Class 8", "Class 9", "Class 10"];
const TYPES: HomeworkItem["type"][] = ["homework", "test", "reminder"];

export default function HomeworkView({ homework, setHomework }: HomeworkViewProps) {
  const [showForm, setShowForm] = useState(false);
  const [errors, setErrors] = useState<Record<string,string>>({});
  const [success, setSuccess] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({
    className: "Class 9",
    subject: "",
    chapter: "",
    task: "",
    deadline: new Date().toISOString().split("T")[0],
    type: "homework" as HomeworkItem["type"],
  });

  const resetForm = () => {
    setForm({ className: "Class 9", subject: "", chapter: "", task: "", deadline: new Date().toISOString().split("T")[0], type: "homework" });
    setEditingId(null);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!setHomework) return;
    const nextErrors: Record<string,string> = {};
    if (!form.subject.trim()) nextErrors.subject = "Subject is required.";
    if (!form.task.trim()) nextErrors.task = "Title / task is required.";
    if (!form.deadline) nextErrors.deadline = "Deadline is required.";
    if (Object.keys(nextErrors).length > 0) { setErrors(nextErrors); return; }
    setErrors({});
    const item: HomeworkItem = {
      id: editingId || `hw-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      className: form.className,
      subject: form.subject,
      chapter: form.chapter,
      task: form.task,
      deadline: form.deadline,
      type: form.type,
    };
    if (editingId) {
      setHomework(homework.map((h) => (h.id === editingId ? item : h)));
    } else {
      setHomework([...homework, item]);
    }
    setShowForm(false);
    resetForm();
    setSuccess(editingId ? "Homework updated." : "Homework saved.");
    setTimeout(() => setSuccess(""), 3000);
  };

  const handleEdit = (item: HomeworkItem) => {
    setForm({
      className: item.className,
      subject: item.subject,
      chapter: item.chapter,
      task: item.task,
      deadline: item.deadline,
      type: item.type,
    });
    setEditingId(item.id);
    setShowForm(true);
  };

  const handleDelete = (id: string) => {
    if (!setHomework) return;
    setHomework(homework.filter((h) => h.id !== id));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-teach-navy">Homework & Tests</h1>
          <p className="text-sm text-teach-navy/60 mt-1">
            Assignments and tests — demo data stored in this browser.
          </p>
        </div>
        <button
          onClick={() => { resetForm(); setShowForm(true); }}
          className="px-5 py-2.5 bg-teach-navy text-white rounded-xl font-medium hover:bg-teach-bright-blue transition-colors"
        >
          + Add Homework/Test
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSave} className="bg-white/90 backdrop-blur-sm border border-teach-soft-blue/60 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <select value={form.className} onChange={(e) => setForm({ ...form, className: e.target.value })} className="rounded-xl border border-teach-soft-blue bg-white px-4 py-2.5 text-teach-navy focus:ring-2 focus:ring-teach-bright-blue focus:border-transparent outline-none">
              {CLASSES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as HomeworkItem["type"] })} className="rounded-xl border border-teach-soft-blue bg-white px-4 py-2.5 text-teach-navy focus:ring-2 focus:ring-teach-bright-blue focus:border-transparent outline-none">
              {TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
            <input type="text" placeholder="Subject" value={form.subject} onChange={(e) => { setForm({ ...form, subject: e.target.value }); setErrors((p)=>({...p,subject:""})); }} required className="rounded-xl border border-teach-soft-blue bg-white px-4 py-2.5 text-teach-navy focus:ring-2 focus:ring-teach-bright-blue focus:border-transparent outline-none" />
            <input type="text" placeholder="Chapter" value={form.chapter} onChange={(e) => setForm({ ...form, chapter: e.target.value })} className="rounded-xl border border-teach-soft-blue bg-white px-4 py-2.5 text-teach-navy focus:ring-2 focus:ring-teach-bright-blue focus:border-transparent outline-none" />
            <input type="text" placeholder="Title / Task" value={form.task} onChange={(e) => { setForm({ ...form, task: e.target.value }); setErrors((p)=>({...p,task:""})); }} required className="sm:col-span-2 rounded-xl border border-teach-soft-blue bg-white px-4 py-2.5 text-teach-navy focus:ring-2 focus:ring-teach-bright-blue focus:border-transparent outline-none" />
            <input type="date" value={form.deadline} onChange={(e) => { setForm({ ...form, deadline: e.target.value }); setErrors((p)=>({...p,deadline:""})); }} className="rounded-xl border border-teach-soft-blue bg-white px-4 py-2.5 text-teach-navy focus:ring-2 focus:ring-teach-bright-blue focus:border-transparent outline-none" />
          </div>
          {Object.keys(errors).length > 0 && (
            <div className="text-sm text-red-600 space-y-1">{Object.values(errors).map((e,i)=><p key={i}>{e}</p>)}</div>
          )}
          {success && <p className="text-sm text-teach-bright-blue">{success}</p>}
          <div className="flex gap-3">
            <button type="submit" className="px-5 py-2.5 bg-teach-navy text-white rounded-xl font-medium hover:bg-teach-bright-blue transition-colors">Save</button>
            <button type="button" onClick={() => { setShowForm(false); resetForm(); }} className="px-5 py-2.5 border border-teach-soft-blue text-teach-navy rounded-xl font-medium hover:bg-teach-soft-blue transition-colors">Cancel</button>
          </div>
        </form>
      )}

      {homework.length === 0 && !showForm && (
        <div className="bg-white/90 backdrop-blur-sm border border-teach-soft-blue/60 rounded-2xl p-8 text-center shadow-sm">
          <p className="text-sm text-teach-navy/60">
            No homework or tests recorded yet. Add one manually or use Quick Update.
          </p>
        </div>
      )}

      <div className="space-y-4">
        {homework.map((item) => (
          <div key={item.id} className="bg-white/90 backdrop-blur-sm border border-teach-soft-blue/60 rounded-2xl p-6 shadow-sm">
            <div className="flex items-start justify-between mb-3">
              <div>
                <h3 className="text-lg font-bold text-teach-navy">{item.task}</h3>
                <p className="text-sm text-teach-navy/60">
                  {item.className} · {item.subject} · Chapter {item.chapter}
                </p>
              </div>
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${item.type === "homework" ? "bg-teach-soft-blue text-teach-navy" : item.type === "test" ? "bg-amber-100 text-amber-700" : "bg-teach-navy/10 text-teach-navy"}`}>
                {item.type === "homework" ? "Homework" : item.type === "test" ? "Test" : "Reminder"}
              </span>
            </div>
            <p className="text-sm text-teach-navy/70"><span className="font-medium">Deadline:</span> {item.deadline}</p>
            <div className="mt-3 flex gap-2">
              <button onClick={() => handleEdit(item)} className="px-3 py-1.5 text-xs text-teach-bright-blue hover:bg-teach-bright-blue/10 rounded-lg transition-colors">Edit</button>
              <button onClick={() => handleDelete(item.id)} className="px-3 py-1.5 text-xs text-red-600 hover:bg-red-50 rounded-lg transition-colors">Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}