function Statcard({
  title,
  value,
  icon: Icon,
  color = 'bg-[#F4DCE3] text-[#A84F6B]',
  subtitle,
}) {
  return (
    <div className="rounded-2xl border border-[#EADCE2] bg-white p-5 transition-colors hover:border-[#C96A88]/50">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6E5F66]">
            {title}
          </p>
          <p className="mt-2 font-serif text-3xl font-bold tabular-nums text-[#2A2226]">
            {value}
          </p>
          {subtitle && (
            <p className="mt-1 text-xs text-[#8E7A82]">{subtitle}</p>
          )}
        </div>

        {Icon && (
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${color}`}
          >
            <Icon size={20} strokeWidth={1.9} />
          </div>
        )}
      </div>
    </div>
  )
}

export default Statcard