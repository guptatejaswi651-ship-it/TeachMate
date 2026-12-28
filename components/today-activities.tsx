"use client";

const activities = [
  { className: "Class 9 Mathematics", subject: "Mathematics", status: "Completed", time: "9:00 AM" },
  { className: "Class 10 Science", subject: "Science", status: "Upcoming", time: "11:00 AM" },
  { className: "Class 8 English", subject: "English", status: "Completed", time: "2:00 PM" },
];

function statusBadge(status: string) {
  const variants: Record<string, string> = {
    Completed: "bg-teach-soft-blue text-teach-navy",
    Upcoming: "bg-teach-navy/10 text-teach-navy",
    Pending: "bg-amber-100 text-amber-700",
  };
  return `inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${variants[status] || variants.Pending}`;
}

export default function TodayActivities() {
  return (
    <section className="bg-white/90 backdrop-blur-sm border border-teach-soft-blue/60 rounded-2xl p-6 shadow-sm mb-10">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-bold text-teach-navy">Today&apos;s Activities</h2>
        <span className="text-xs font-semibold text-teach-navy/60 uppercase tracking-wider">Sample data</span>
      </div>
      <div className="space-y-3">
        {activities.map((activity, i) => (
          <div key={activity.className} className="flex items-center justify-between px-4 py-3 rounded-xl bg-teach-soft-blue/40 border border-teach-soft-blue/50">
            <div className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-lg bg-teach-navy flex items-center justify-center text-white text-xs font-bold">
                {String.fromCharCode(65 + i)}
              </span>
              <div>
                <p className="text-sm font-medium text-teach-navy">{activity.className}</p>
                <p className="text-xs text-teach-navy/60">{activity.subject}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className={statusBadge(activity.status)}>{activity.status}</span>
              <p className="text-xs text-teach-navy/60">{activity.time}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
