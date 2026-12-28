"use client";

type StatCard = {
  label: string;
  value: string | number;
  delta: string;
  positive: boolean;
  color: string;
};

const cards: StatCard[] = [
  {
    label: "Total Students",
    value: "86",
    delta: "+4 this week",
    positive: true,
    color: "teach-bright-blue",
  },
  {
    label: "Present Today",
    value: "78",
    delta: "8 absent",
    positive: false,
    color: "teach-navy",
  },
  {
    label: "Pending Fees",
    value: "12",
    delta: "₹18,400 outstanding",
    positive: false,
    color: "teach-warm-yellow",
  },
  {
    label: "Active Batches",
    value: "6",
    delta: "2 new this month",
    positive: true,
    color: "teach-navy",
  },
];

export default function OverviewCards() {
  return (
    <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
      {cards.map((card) => (
        <div
          key={card.label}
          className="bg-white/90 backdrop-blur-sm border border-teach-soft-blue/60 rounded-2xl p-6 shadow-sm"
        >
          <div className="flex items-center justify-between mb-4">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center ${card.color === "teach-bright-blue" ? "bg-teach-soft-blue text-teach-bright-blue" : card.color === "teach-warm-yellow" ? "bg-orange-100 text-amber-600" : "bg-teach-navy/10 text-teach-navy"}`}
            >
              {card.label === "Total Students" ? (
                "👨‍🎓"
              ) : card.label === "Present Today" ? (
                "✅"
              ) : card.label === "Pending Fees" ? (
                "💰"
              ) : (
                "📚"
              )}
            </div>
            <span className={`text-xs font-semibold text-teach-navy ${card.positive ? "text-teach-bright-blue" : "text-teach-navy/70"}`}>
              {card.delta}
            </span>
          </div>
          <p className="text-sm text-teach-navy/60 mb-2">{card.label}</p>
          <p className="text-2xl font-bold text-teach-navy">{card.value}</p>
        </div>
      ))}
    </section>
  );
}
