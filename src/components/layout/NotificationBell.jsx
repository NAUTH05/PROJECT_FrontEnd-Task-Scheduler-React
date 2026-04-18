import { Bell, Check, CheckCircle2, FolderOpen, Trash2, X, XCircle } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { notificationAPI } from '../../services/api';
import { timeAgo } from '../../utils/helpers';

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unread, setUnread] = useState(0);
  const [responding, setResponding] = useState(null); // notificationId being acted on
  const ref = useRef(null);

  const fetchNotifications = async () => {
    try {
      const [notifRes, countRes] = await Promise.all([
        notificationAPI.getAll(),
        notificationAPI.getUnreadCount(),
      ]);
      setNotifications(notifRes.data.data || []);
      setUnread(countRes.data.unreadCount || 0);
    } catch (_) {}
  };

  useEffect(() => { fetchNotifications(); }, []);

  // Poll every 30s
  useEffect(() => {
    const id = setInterval(fetchNotifications, 30000);
    return () => clearInterval(id);
  }, []);

  // Close on outside click
  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleMarkAllRead = async () => {
    await notificationAPI.markAllAsRead();
    fetchNotifications();
  };

  const handleMarkRead = async (id) => {
    await notificationAPI.markAsRead(id);
    fetchNotifications();
  };

  const handleDelete = async (id) => {
    await notificationAPI.delete(id);
    fetchNotifications();
  };

  const handleRespond = async (notifId, action) => {
    setResponding(notifId);
    try {
      await notificationAPI.respond(notifId, action);
      toast.success(action === 'accept' ? '✅ Đã chấp nhận lời mời' : '❌ Đã từ chối lời mời');
      fetchNotifications();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Thao tác thất bại');
    } finally {
      setResponding(null);
    }
  };

  const getNotifIcon = (type) => {
    switch (type) {
      case 'PROJECT_SHARED': return <FolderOpen className="w-3.5 h-3.5 text-primary-400" />;
      case 'TASK_ASSIGNED': return <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />;
      default: return null;
    }
  };

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className="relative p-2 rounded-xl text-slate-400 hover:text-white hover:bg-dark-500 transition-colors"
      >
        <Bell className="w-5 h-5" />
        {unread > 0 && (
          <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center animate-pulse">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-12 w-96 bg-dark-700 border border-dark-400 rounded-2xl shadow-2xl z-50 animate-slide-up overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-dark-400">
            <div className="flex items-center gap-2">
              <h4 className="font-semibold text-white">Thông báo</h4>
              {unread > 0 && (
                <span className="text-xs bg-red-500 text-white px-1.5 py-0.5 rounded-full font-medium">{unread}</span>
              )}
            </div>
            {unread > 0 && (
              <button
                onClick={handleMarkAllRead}
                className="text-xs text-primary-400 hover:text-primary-300 flex items-center gap-1"
              >
                <Check className="w-3 h-3" /> Đọc tất cả
              </button>
            )}
          </div>

          {/* List */}
          <div className="max-h-[420px] overflow-y-auto divide-y divide-dark-500">
            {notifications.length === 0 ? (
              <div className="py-10 text-center">
                <Bell className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                <p className="text-slate-500 text-sm">Không có thông báo</p>
              </div>
            ) : (
              notifications.map((n) => {
                const isProjectInvite = n.Type === 'PROJECT_SHARED' && n.ActionRequired && n.Status === 'pending';
                const isResponding = responding === n.NotificationID;
                return (
                  <div
                    key={n.NotificationID}
                    className={`px-4 py-3 hover:bg-dark-600 transition-colors ${!n.IsRead ? 'bg-primary-900/10' : ''}`}
                  >
                    <div className="flex items-start gap-3">
                      {/* Unread dot */}
                      <div className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${!n.IsRead ? 'bg-primary-400' : 'bg-transparent'}`} />

                      <div className="flex-1 min-w-0">
                        {/* Icon + Title */}
                        <div className="flex items-center gap-1.5 mb-0.5">
                          {getNotifIcon(n.Type)}
                          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">{n.Title}</p>
                        </div>
                        {/* Message */}
                        <p className="text-sm text-slate-200 leading-snug">{n.Message}</p>
                        <p className="text-xs text-slate-500 mt-1">{timeAgo(n.CreatedAt)}</p>

                        {/* Accept / Decline buttons for project invites */}
                        {isProjectInvite && (
                          <div className="flex gap-2 mt-2.5">
                            <button
                              onClick={() => handleRespond(n.NotificationID, 'accept')}
                              disabled={isResponding}
                              className="flex items-center gap-1.5 px-3 py-1.5 bg-primary-600 hover:bg-primary-500 text-white text-xs font-medium rounded-lg transition-colors disabled:opacity-50"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              {isResponding ? '...' : 'Chấp nhận'}
                            </button>
                            <button
                              onClick={() => handleRespond(n.NotificationID, 'decline')}
                              disabled={isResponding}
                              className="flex items-center gap-1.5 px-3 py-1.5 bg-dark-500 hover:bg-red-900/50 hover:text-red-400 text-slate-300 text-xs font-medium rounded-lg border border-dark-400 hover:border-red-700 transition-colors disabled:opacity-50"
                            >
                              <XCircle className="w-3.5 h-3.5" />
                              {isResponding ? '...' : 'Từ chối'}
                            </button>
                          </div>
                        )}

                        {/* Responded status */}
                        {n.Type === 'PROJECT_SHARED' && n.Status === 'accepted' && (
                          <p className="text-xs text-emerald-400 mt-1.5 flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" /> Đã chấp nhận
                          </p>
                        )}
                        {n.Type === 'PROJECT_SHARED' && n.Status === 'declined' && (
                          <p className="text-xs text-red-400 mt-1.5 flex items-center gap-1">
                            <X className="w-3 h-3" /> Đã từ chối
                          </p>
                        )}
                      </div>

                      {/* Actions */}
                      <div className="flex gap-1 flex-shrink-0">
                        {!n.IsRead && (
                          <button onClick={() => handleMarkRead(n.NotificationID)} className="p-1 text-slate-500 hover:text-primary-400" title="Đánh dấu đã đọc">
                            <Check className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button onClick={() => handleDelete(n.NotificationID)} className="p-1 text-slate-500 hover:text-red-400" title="Xóa">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
