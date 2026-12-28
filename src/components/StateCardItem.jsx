function StateCardItem({ label, val, icon }) {
  const displayValue =
    val === undefined || val === null || val === "" ? "—" : val;

  return (
    <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100 min-w-0">
      <div className="flex items-center gap-2 text-slate-400 mb-1.5">
        {icon && <span className="text-blue-900 shrink-0">{icon}</span>}
        <span className="text-[10px] font-bold uppercase tracking-wider truncate">
          {label}
        </span>
      </div>
      <p
        title={String(displayValue)}
        className="text-sm font-black text-blue-950 truncate tabular-nums"
      >
        {displayValue}
      </p>
    </div>
  );
}

export default StateCardItem;
