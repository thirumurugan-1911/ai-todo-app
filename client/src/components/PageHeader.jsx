export default function PageHeader({ icon, title, subtitle, action }) {
  return (
    <div className="mb-8 flex flex-wrap items-center justify-between gap-3 animate-fade-in">
      <div>
        <h1 className="flex items-center gap-2.5 text-2xl font-extrabold tracking-tight text-[var(--color-text-primary)]">
          <span className="grid h-10 w-10 place-items-center rounded-2xl bg-[var(--color-bg-card)] ring-1 ring-[var(--color-border)] text-lg shadow-[var(--color-shadow-xl)]">
            {icon}
          </span>
          {title}
        </h1>
        {subtitle && <p className="mt-1.5 text-sm text-[var(--color-text-secondary)]">{subtitle}</p>}
      </div>
      {action}
    </div>
  )
}
