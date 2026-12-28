"use client";

const items = [
  {
    label: "Pending fee payments",
    count: "12",
    detail: "₹18,400 outstanding",
    icon: "💰",
  },
  {
    label: "Homework submissions awaiting review",
    count: "3",
    detail: "Class 9 &amp; Class 10",
    icon: "📝",
  },
  {
    label: "Students requiring attendance follow-up",
    count: "2",
    detail: "Rahul, Priya",
    icon: "⚠️",
  },
];

export default function NeedsAttention() {
  return (
    <section className="bg-white/90 backdrop-blur-sm border border-teach-soft-blue/60 rounded-2xl p-6 shadow-sm mb-10">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-bold text-teach-navy">Needs Attention</h2>
        <span className="text-xs font-semibold text-teach-navy/60 uppercase tracking-wider">Sample data</span>
      </div>
      <div className="space-y-3">
        {items.map((item) => (
          <div key={item.label} className="flex items-center justify-between px-4 py-3 rounded-xl border border-teach-soft-blue/50 bg-teach-soft-blue/30">
            <div className="flex items-center gap-3">
              <span className="text-xl">{item.icon}</span>
              <div>
                <p className="text-sm font-medium text-teach-navy">{item.label}</p>
                <p className="text-xs text-teach-navy/60">{item.detail}</p>
              </div>
            </div>
            <span className="text-xl font-bold text-teach-navy">{item.count}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
