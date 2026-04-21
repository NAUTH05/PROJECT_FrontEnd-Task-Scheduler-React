import {
  CheckCircle2,
  Clock,
  Edit,
  MessageSquare,
  RefreshCw,
  Trash2,
  UserCheck,
  UserMinus,
  UserPlus,
  UserX,
  Zap,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useSocket } from '../../context/SocketContext';
import { activityLogAPI } from '../../services/api';
import { timeAgo } from '../../utils/helpers';
import { Avatar, Spinner } from '../ui/Common';

/** Format to full datetime in GMT+7 Ho Chi Minh: "20/04/2026, 13:05:30" */
function formatLogTime(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return d.toLocaleString('vi-VN', {
    timeZone: 'Asia/Ho_Chi_Minh',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
}

const ACTION_CONFIG = {
  TASK_CREATED:        { icon: Zap,           color: 'text-emerald-400', label: 'đã tạo task' },
  TASK_UPDATED:        { icon: Edit,          color: 'text-blue-400',    label: 'đã cập nhật task' },
  TASK_DELETED:        { icon: Trash2,        color: 'text-red-400',     label: 'đã xóa task' },
  TASK_STATUS_CHANGED: { icon: CheckCircle2,  color: 'text-amber-400',   label: 'đã thay đổi trạng thái task' },
  TASK_ASSIGNED:       { icon: UserPlus,      color: 'text-cyan-400',    label: 'đã giao task' },
  TASK_UNASSIGNED:     { icon: UserMinus,     color: 'text-orange-400',  label: 'đã hủy giao task' },
  COMMENT_ADDED:       { icon: MessageSquare, color: 'text-purple-400',  label: 'đã bình luận' },
  COMMENT_DELETED:     { icon: Trash2,        color: 'text-rose-400',    label: 'đã xóa bình luận' },
  MEMBER_ADDED:        { icon: UserPlus,      color: 'text-green-400',   label: 'đã thêm thành viên' },
  MEMBER_REMOVED:      { icon: UserMinus,     color: 'text-red-400',     label: 'đã xóa thành viên' },
  MEMBER_ACCEPTED:     { icon: UserCheck,     color: 'text-emerald-400', label: 'đã chấp nhận lời mời' },
  MEMBER_DECLINED:     { icon: UserX,         color: 'text-red-400',     label: 'đã từ chối lời mời' },
  PROJECT_UPDATED:     { icon: Edit,          color: 'text-blue-400',    label: 'đã cập nhật dự án' },
};

export default function ActivityLogTab({ projectId }) {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const socket = useSocket();

  const fetchLogs = useCallback(async () => {
    try {
      const res = await activityLogAPI.getByProject(projectId);
      setLogs(res.data.data || []);
    } catch (_) {
      setLogs([]);
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => { fetchLogs(); }, [fetchLogs]);

  // Real-time: new activity log pushed via socket
  useEffect(() => {
    if (!socket?.subscribe) return;
    const unsub = socket.subscribe('activity_log', (data) => {
      if (data.ProjectID === projectId) {
        setLogs(prev => [data, ...prev]);
      }
    });
    return unsub;
  }, [socket, projectId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Spinner size="md" />
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium text-slate-400 uppercase tracking-wide">Nhật ký hoạt động</h3>
        <button
          onClick={fetchLogs}
          className="text-xs text-slate-500 hover:text-white flex items-center gap-1 transition-colors"
        >
          <RefreshCw className="w-3 h-3" /> Làm mới
        </button>
      </div>

      {logs.length === 0 ? (
        <div className="text-center py-12 text-slate-500">
          <Zap className="w-8 h-8 mx-auto mb-2 opacity-25" />
          <p className="text-sm">Chưa có hoạt động nào</p>
        </div>
      ) : (
        <div className="relative">
          {/* Timeline line */}
          <div className="absolute left-5 top-0 bottom-0 w-px bg-dark-400" />

          <div className="space-y-0">
            {logs.map((log, i) => {
              const cfg = ACTION_CONFIG[log.Action] || { icon: Zap, color: 'text-slate-400', label: log.Action };
              const Icon = cfg.icon;
              return (
                <div key={log.LogID || i} className="relative flex items-start gap-3 py-3 pl-2 group">
                  {/* Timeline dot */}
                  <div className={`relative z-10 w-7 h-7 rounded-full bg-dark-700 border-2 border-dark-400 flex items-center justify-center flex-shrink-0 group-hover:border-primary-600 transition-colors`}>
                    <Icon className={`w-3.5 h-3.5 ${cfg.color}`} />
                  </div>
                  {/* Content */}
                  <div className="flex-1 min-w-0 pt-0.5">
                    <p className="text-sm text-slate-200 leading-snug">
                      <span className="font-semibold text-white">{log.UserName || 'Unknown'}</span>
                      {' '}
                      <span className={cfg.color}>{cfg.label}</span>
                    </p>
                    {log.Details && (
                      <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">{log.Details}</p>
                    )}
                    <div className="flex items-center gap-2 mt-1">
                      <Clock className="w-3 h-3 text-slate-600" />
                      <span className="text-xs text-slate-500 font-mono">{formatLogTime(log.CreatedAt)}</span>
                      <span className="text-xs text-slate-600">({timeAgo(log.CreatedAt)})</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
