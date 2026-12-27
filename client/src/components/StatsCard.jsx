export default function StatsCard({ icon, label, value, color = 'indigo' }) {
  const gradients = {
    indigo:   'from-[#8B5CF6] to-[#6366F1] shadow-[#8B5CF6]/25',
    amber:    'from-[#F59E0B] to-[#EF4444] shadow-[#F59E0B]/25',
    emerald:  'from-[#10B981] to-[#059669] shadow-[#10B981]/25',
    red:      'from-[#EF4444] to-[#F97316] shadow-[#EF4444]/25',
    violet:   'from-[#A855F7] to-[#8B5CF6] shadow-[#A855F7]/25',
  }
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-[var(--color-border)] p-4 transition-all duration-300 hover:-translate-y-1 glass sm:gap-4 sm:p-5 hover:shadow-[var(--color-shadow-glow)]">
      <div
        className={`grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br text-xl text-white shadow-[var(--color-shadow-glow)] sm:h-12 sm:w-12 ${gradients[color]}`}
      >
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-xl font-extrabold leading-none tracking-tight text-[var(--color-text-primary)] sm:text-2xl">{value}</p>
        <p className="mt-1.5 truncate text-[13px] font-medium text-[var(--color-text-secondary)]">{label}</p>
      </div>
    </div>
  )
}
