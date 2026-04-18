import { format, formatDistanceToNow, isValid, parseISO } from 'date-fns';
import { vi } from 'date-fns/locale';

export function formatDate(date) {
    if (!date) return '—';
    const d = typeof date === 'string' ? parseISO(date) : date;
    if (!isValid(d)) return '—';
    return format(d, 'dd/MM/yyyy');
}

export function formatDateTime(date) {
    if (!date) return '—';
    const d = typeof date === 'string' ? parseISO(date) : date;
    if (!isValid(d)) return '—';
    return format(d, 'dd/MM/yyyy HH:mm');
}

export function timeAgo(date) {
    if (!date) return '—';
    const d = typeof date === 'string' ? parseISO(date) : date;
    if (!isValid(d)) return '—';
    return formatDistanceToNow(d, { addSuffix: true, locale: vi });
}

export const STATUS_CONFIG = {
    // Project statuses
    Planning: { label: 'Lên kế hoạch', color: 'bg-slate-700 text-slate-300 border border-slate-600' },
    Active: { label: 'Đang thực hiện', color: 'bg-primary-900/60 text-primary-300 border border-primary-700' },
    'On Hold': { label: 'Tạm dừng', color: 'bg-yellow-900/60 text-yellow-300 border border-yellow-700' },
    Cancelled: { label: 'Đã hủy', color: 'bg-red-900/60 text-red-400 border border-red-700' },
    // Task statuses
    Backlog: { label: 'Tồn đọng', color: 'bg-slate-700 text-slate-300 border border-slate-600' },
    'To Do': { label: 'Cần làm', color: 'bg-blue-900/60 text-blue-300 border border-blue-700' },
    'In Progress': { label: 'Đang làm', color: 'bg-primary-900/60 text-primary-300 border border-primary-700' },
    'In Review': { label: 'Đang review', color: 'bg-purple-900/60 text-purple-300 border border-purple-700' },
    Testing: { label: 'Đang test', color: 'bg-cyan-900/60 text-cyan-300 border border-cyan-700' },
    Blocked: { label: 'Bị chặn', color: 'bg-red-900/60 text-red-300 border border-red-700' },
    Completed: { label: 'Hoàn thành', color: 'bg-green-900/60 text-green-300 border border-green-700' },
};

export const PRIORITY_CONFIG = {
    Low: { label: 'Thấp', color: 'bg-slate-700 text-slate-300 border border-slate-600', dot: 'bg-slate-400' },
    Medium: { label: 'Trung bình', color: 'bg-yellow-900/60 text-yellow-300 border border-yellow-700', dot: 'bg-yellow-400' },
    High: { label: 'Cao', color: 'bg-orange-900/60 text-orange-300 border border-orange-700', dot: 'bg-orange-400' },
    Critical: { label: 'Khẩn cấp', color: 'bg-red-900/60 text-red-400 border border-red-700', dot: 'bg-red-500' },
    // Alias for legacy data that might still have 'Urgent'
    Urgent: { label: 'Khẩn cấp', color: 'bg-red-900/60 text-red-400 border border-red-700', dot: 'bg-red-500' },
};

export function getInitials(name) {
    if (!name) return '?';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
}

export function classNames(...classes) {
    return classes.filter(Boolean).join(' ');
}
