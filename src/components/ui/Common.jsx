import { Loader2 } from 'lucide-react';

export function Spinner({ size = 'md', className = '' }) {
  const sizes = { sm: 'w-4 h-4', md: 'w-8 h-8', lg: 'w-12 h-12' };
  return <Loader2 className={`animate-spin text-primary-400 ${sizes[size]} ${className}`} />;
}

export function LoadingPage() {
  return (
    <div className="flex items-center justify-center min-h-screen animate-fade-in">
      <div className="flex flex-col items-center gap-4">
        <div className="relative">
          <Spinner size="lg" />
          <div className="absolute inset-0 w-12 h-12 rounded-full bg-primary-500/10 animate-pulse-soft" />
        </div>
        <p className="text-slate-400 text-sm animate-pulse-soft">Đang tải...</p>
      </div>
    </div>
  );
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center animate-fade-in-up">
      {Icon && (
        <div className="w-16 h-16 rounded-full bg-dark-500 flex items-center justify-center mb-4 animate-bounce-subtle">
          <Icon className="w-8 h-8 text-slate-500" />
        </div>
      )}
      <h3 className="text-slate-300 font-medium mb-1">{title}</h3>
      {description && <p className="text-slate-500 text-sm mb-4">{description}</p>}
      {action}
    </div>
  );
}

export function Avatar({ name, size = 'md', className = '' }) {
  const sizes = { xs: 'w-6 h-6 text-xs', sm: 'w-8 h-8 text-xs', md: 'w-10 h-10 text-sm', lg: 'w-12 h-12 text-base' };
  const initials = name ? name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) : '?';
  return (
    <div className={`${sizes[size]} rounded-full bg-gradient-to-br from-primary-600 to-cyan-600 flex items-center justify-center font-semibold text-white flex-shrink-0 transition-transform duration-150 hover:scale-105 ${className}`}>
      {initials}
    </div>
  );
}

export function ConfirmDialog({ isOpen, onClose, onConfirm, title, message, confirmText = 'Xóa', loading }) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="backdrop-notion" onClick={onClose} />
      <div className="relative w-full max-w-md bg-dark-700 border border-dark-400 rounded-2xl shadow-notion-lg modal-notion">
        <div className="px-6 py-5">
          <h3 className="text-lg font-semibold text-white mb-2">{title}</h3>
          <p className="text-slate-400 text-sm mb-6">{message}</p>
          <div className="flex gap-3 justify-end">
            <button onClick={onClose} className="btn-secondary text-sm">Hủy</button>
            <button
              onClick={onConfirm}
              disabled={loading}
              className="btn-danger text-sm flex items-center gap-2"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {confirmText}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
