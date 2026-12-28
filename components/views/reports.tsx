"use client";

const reportStats = [
  { label: "Classes Held This Week", value: "12", delta: "+2 vs last week" },
  { label: "Students Reached", value: "86", delta: "+4 vs last week" },
  { label: "Homework Assigned", value: "18", delta: "+3 vs last week" },
  { label: "Fee Collection Rate", value: "42%", delta: "+5% vs last week" },
];

const weeklyActivity = [
  { day: "Mon", classes: 3, students: 24 },
  { day: "Tue", classes: 4, students: 30 },
  { day: "Wed", classes: 3, students: 26 },
  { day: "Thu", classes: 2, students: 20 },
  { day: "Fri", classes: 4, students: 28 },
];

export default function ReportsView() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-teach-navy">Reports</h1>
        <p className="text-sm text-teach-navy/60 mt-1">
          Sample summary information — demo data only.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {reportStats.map((stat) => (
          <div
            key={stat.label}
            className="bg-white/90 backdrop-blur-sm border border-teach-soft-blue/60 rounded-2xl p-6 shadow-sm"
          >
            <p className="text-xs font-semibold text-teach-navy/50 uppercase tracking-wider mb-1">
              {stat.label}
            </p>
            <div className="flex items-baseline gap-1">
              <p className="text-2xl font-bold text-teach-navy">{stat.value}</p>
              <p className="text-xs text-teach-bright-blue font-medium">{stat.delta}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white/90 backdrop-blur-sm border border-teach-soft-blue/60 rounded-2xl shadow-sm overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-teach-soft-blue/50 border-b border-teach-soft-blue/30">
              <th className="px-6 py-3 text-xs font-semibold text-teach-navy/50 uppercase tracking-wider">Day</th>
              <th className="px-6 py-3 text-xs font-semibold text-teach-navy/50 uppercase tracking-wider text-right">Classes</th>
              <th className="px-6 py-3 text-xs font-semibold text-teach-navy/50 uppercase tracking-wider text-right">Students</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-teach-soft-blue/30">
            {weeklyActivity.map((row) => (
              <tr key={row.day} className="hover:bg-teach-soft-blue/20 transition-colors">
                <td className="px-6 py-4 text-sm font-medium text-teach-navy">{row.day}</td>
                <td className="px-6 py-4 text-sm text-teach-navy/70 text-right">{row.classes}</td>
                <td className="px-6 py-4 text-sm text-teach-navy/70 text-right">{row.students}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="text-xs text-teach-navy/50">
        Sample data only — real reports will be generated separately.
      </p>
    </div>
  );
}
