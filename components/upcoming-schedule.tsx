"use client";

const schedule = [
  { batch: "Grade 3 Math", time: "8:00 AM – 9:00 AM", room: "Room A" },
  { batch: "Grade 8 English", time: "9:30 AM – 10:30 AM", room: "Room B" },
  { batch: "Grade 9 Maths", time: "11:00 AM – 12:00 PM", room: "Room A" },
  { batch: "Grade 10 Science", time: "1:00 PM – 2:00 PM", room: "Room C" },
  { batch: "Grade 7 History", time: "2:30 PM – 3:30 PM", room: "Room B" },
];

export default function UpcomingSchedule() {
  return (
    <section className="bg-white/90 backdrop-blur-sm border border-teach-soft-blue/60 rounded-2xl p-6 shadow-sm mb-10">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-bold text-teach-navy">Upcoming Schedule</h2>
        <span className="text-xs font-semibold text-teach-navy/60 uppercase tracking-wider">Sample data</span>
      </div>
      <div className="overflow-x-auto border-b border-teach-soft-blue/50 pb-4">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="text-xs text-teach-navy/50 uppercase tracking-wider border-b border-teach-soft-blue/30">
              <th className="pb-3 font-medium text-teach-navy">Batch</th>
              <th className="pb-3 font-medium text-teach-navy">Time</th>
              <th className="pb-3 font-medium text-teach-navy">Room</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-teach-soft-blue/30">
            {schedule.map((row) => (
              <tr key={row.batch} className="text-sm">
                <td className="py-3 text-teach-navy font-medium">{row.batch}</td>
                <td className="py-3 text-teach-navy/70">{row.time}</td>
                <td className="py-3 text-teach-navy/60">{row.room}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-xs text-teach-navy/50">
        Sample schedule only — real schedule data will be connected separately.
      </p>
    </section>
  );
}
