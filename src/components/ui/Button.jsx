import clsx from 'clsx';
import { Loader2 } from 'lucide-react';

export function Button({ children, variant = 'primary', size = 'md', loading, className, ...props }) {
  const base = 'inline-flex items-center justify-center gap-2 font-medium rounded-lg transition-all duration-200 ease-notion focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-dark-800 disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.97]';

  const variants = {
    primary: 'bg-gradient-to-r from-primary-600 to-cyan-600 text-white hover:from-primary-500 hover:to-cyan-500 shadow-glow hover:shadow-glow-lg hover:-translate-y-[1px] focus:ring-primary-400',
    secondary: 'bg-dark-500 border border-primary-700 text-primary-300 hover:bg-dark-400 hover:border-primary-500 focus:ring-primary-400',
    danger: 'bg-red-900/40 border border-red-700 text-red-400 hover:bg-red-800/50 hover:border-red-500 focus:ring-red-400',
    ghost: 'text-slate-400 hover:text-white hover:bg-dark-500 focus:ring-primary-400',
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2',
    lg: 'px-6 py-3 text-lg',
  };

  return (
    <button
      className={clsx(base, variants[variant], sizes[size], className)}
      disabled={loading || props.disabled}
      {...props}
    >
      {loading && <Loader2 className="w-4 h-4 animate-spin" />}
      {children}
    </button>
  );
}
