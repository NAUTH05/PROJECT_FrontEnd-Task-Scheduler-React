import clsx from 'clsx';

export function Badge({ status, config }) {
  const cfg = config?.[status];
  if (!cfg) return <span className="badge-status bg-slate-700 text-slate-300">{status}</span>;
  return (
    <span className={clsx('badge-status hover:scale-105 transition-transform duration-150', cfg.color)}>
      {cfg.label}
    </span>
  );
}

export function PriorityDot({ priority, config }) {
  const cfg = config?.[priority];
  return (
    <span className="flex items-center gap-1.5">
      <span className={clsx('w-2 h-2 rounded-full transition-transform duration-150', cfg?.dot || 'bg-slate-400')} />
      <span className="text-sm text-slate-300">{cfg?.label || priority}</span>
    </span>
  );
}
