"use client";

export default function SettingsView() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-teach-navy">Settings</h1>
        <p className="text-sm text-teach-navy/60 mt-1">
          Basic demo preferences — sample data only.
        </p>
      </div>

      <div className="bg-white/90 backdrop-blur-sm border border-teach-soft-blue/60 rounded-2xl shadow-sm p-6 space-y-6">
        <div>
          <label className="block text-sm font-medium text-teach-navy mb-2">
            Centre Name
          </label>
          <input
            type="text"
            defaultValue="EduMinds Tuition Centre"
            className="w-full max-w-md rounded-xl border border-teach-soft-blue bg-teach-soft-blue/30 px-4 py-2.5 text-teach-navy focus:ring-2 focus:ring-teach-bright-blue focus:border-transparent outline-none transition-colors"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-teach-navy mb-2">
            Default Class
          </label>
          <select
            defaultValue="Class 9"
            className="w-full max-w-md rounded-xl border border-teach-soft-blue bg-teach-soft-blue/30 px-4 py-2.5 text-teach-navy focus:ring-2 focus:ring-teach-bright-blue focus:border-transparent outline-none transition-colors"
          >
            <option>Class 8</option>
            <option>Class 9</option>
            <option>Class 10</option>
            <option>Class 7</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-teach-navy mb-2">
            Notification Preferences
          </label>
          <div className="space-y-2">
            <label className="flex items-center gap-3 text-sm text-teach-navy/70">
              <input type="checkbox" defaultChecked className="rounded border-teach-soft-blue" />
              Fee reminders
            </label>
            <label className="flex items-center gap-3 text-sm text-teach-navy/70">
              <input type="checkbox" defaultChecked className="rounded border-teach-soft-blue" />
              Homework notifications
            </label>
            <label className="flex items-center gap-3 text-sm text-teach-navy/70">
              <input type="checkbox" defaultChecked className="rounded border-teach-soft-blue" />
              Attendance alerts
            </label>
          </div>
        </div>

        <div className="pt-4 border-t border-teach-soft-blue/30">
          <button
            type="button"
            className="px-6 py-2.5 bg-teach-navy text-white rounded-xl font-medium hover:bg-teach-bright-blue transition-colors"
          >
            Save Preferences
          </button>
        </div>
      </div>

      <p className="text-xs text-teach-navy/50">
        Demo preferences only — no data is saved to a backend.
      </p>
    </div>
  );
}
