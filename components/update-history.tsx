"use client";

import { useState } from "react";

export type HistoryEntry = {
  id: string;
  instruction: string;
  timestamp: string;
  activity: string | null;
  className: string | null;
  subject: string | null;
  chapter: string | null;
  deadline: string | null;
  revisionOf: string | null;
};

const STORAGE_KEY = "teachmate-update-history";

function loadHistory(): HistoryEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed as HistoryEntry[];
  } catch {
    return [];
  }
}

function saveHistory(entries: HistoryEntry[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // Ignore storage errors (e.g. quota exceeded)
  }
}

type UpdateHistoryProps = {
  history: HistoryEntry[];
  onEdit: (instruction: string, originalId: string) => void;
};

export default function UpdateHistory({ history, onEdit }: UpdateHistoryProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const selected = history.find((h) => h.id === selectedId) || null;

  if (history.length === 0) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-teach-navy">Update History</h1>
          <p className="text-sm text-teach-navy/60 mt-1">
            Demo data stored in this browser only.
          </p>
        </div>
        <div className="bg-white/90 backdrop-blur-sm border border-teach-soft-blue/60 rounded-2xl p-8 text-center shadow-sm">
          <p className="text-sm text-teach-navy/60">
            No confirmed updates yet. Confirm an update from the AI Assistant to
            see it here.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-teach-navy">Update History</h1>
        <p className="text-sm text-teach-navy/60 mt-1">
          Demo data stored in this browser only.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* List */}
        <div className="bg-white/90 backdrop-blur-sm border border-teach-soft-blue/60 rounded-2xl shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-teach-soft-blue/30 bg-teach-soft-blue/30">
            <h2 className="text-sm font-bold text-teach-navy">
              All confirmed updates ({history.length})
            </h2>
          </div>
          <ul className="divide-y divide-teach-soft-blue/30 max-h-[480px] overflow-y-auto">
            {history.map((entry) => (
              <li key={entry.id}>
                <button
                  onClick={() => setSelectedId(entry.id)}
                  className={`w-full text-left px-6 py-4 transition-colors hover:bg-teach-soft-blue/20 ${
                    selectedId === entry.id ? "bg-teach-soft-blue/40" : ""
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-sm font-medium text-teach-navy truncate max-w-[60%]">
                      {entry.instruction}
                    </p>
                    <span className="text-xs text-teach-navy/50">{entry.timestamp}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-teach-navy/60">
                    {entry.activity && (
                      <span className="px-2 py-0.5 rounded-full bg-teach-soft-blue text-teach-navy">
                        {entry.activity}
                      </span>
                    )}
                    {entry.className && <span>Class {entry.className}</span>}
                    {entry.revisionOf && (
                      <span className="text-teach-bright-blue font-medium">
                        (revision)
                      </span>
                    )}
                  </div>
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Details */}
        <div className="bg-white/90 backdrop-blur-sm border border-teach-soft-blue/60 rounded-2xl shadow-sm p-6">
          {selected ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-teach-navy">Update details</h2>
                <span className="text-xs font-semibold text-teach-navy/60 uppercase tracking-wider">
                  Confirmed
                </span>
              </div>

              <dl className="space-y-3 text-sm">
                <div>
                  <dt className="text-xs font-semibold text-teach-navy/50 uppercase tracking-wider mb-1">
                    Original instruction
                  </dt>
                  <dd className="text-teach-navy">{selected.instruction}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold text-teach-navy/50 uppercase tracking-wider mb-1">
                    Date and time
                  </dt>
                  <dd className="text-teach-navy">{selected.timestamp}</dd>
                </div>
                {selected.activity && (
                  <div>
                    <dt className="text-xs font-semibold text-teach-navy/50 uppercase tracking-wider mb-1">
                      Recognised activity
                    </dt>
                    <dd className="text-teach-navy">{selected.activity}</dd>
                  </div>
                )}
                {selected.className && (
                  <div>
                    <dt className="text-xs font-semibold text-teach-navy/50 uppercase tracking-wider mb-1">
                      Class
                    </dt>
                    <dd className="text-teach-navy">{selected.className}</dd>
                  </div>
                )}
                {selected.subject && (
                  <div>
                    <dt className="text-xs font-semibold text-teach-navy/50 uppercase tracking-wider mb-1">
                      Subject
                    </dt>
                    <dd className="text-teach-navy">{selected.subject}</dd>
                  </div>
                )}
                {selected.chapter && (
                  <div>
                    <dt className="text-xs font-semibold text-teach-navy/50 uppercase tracking-wider mb-1">
                      Chapter
                    </dt>
                    <dd className="text-teach-navy">{selected.chapter}</dd>
                  </div>
                )}
                <div>
                  <dt className="text-xs font-semibold text-teach-navy/50 uppercase tracking-wider mb-1">
                    Deadline
                  </dt>
                  <dd className="text-teach-navy">{selected.deadline || "Not specified"}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold text-teach-navy/50 uppercase tracking-wider mb-1">
                    Confirmation status
                  </dt>
                  <dd className="text-teach-navy">Confirmed</dd>
                </div>
                {selected.revisionOf && (
                  <div>
                    <dt className="text-xs font-semibold text-teach-navy/50 uppercase tracking-wider mb-1">
                      Revision of
                    </dt>
                    <dd className="text-teach-bright-blue">
                      {history.find((h) => h.id === selected.revisionOf)?.instruction || "Original entry"}
                    </dd>
                  </div>
                )}
              </dl>

              <div className="pt-4 border-t border-teach-soft-blue/30">
                <button
                  type="button"
                  onClick={() => onEdit(selected.instruction, selected.id)}
                  className="inline-flex items-center gap-1 px-4 py-2 border border-teach-navy rounded-lg text-teach-navy font-medium hover:bg-teach-navy hover:text-white transition-colors"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                  </svg>
                  Edit this update
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center h-48">
              <p className="text-sm text-teach-navy/50">
                Select an update to view its details.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export { loadHistory, saveHistory };
