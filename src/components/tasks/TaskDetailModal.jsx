import {
  Calendar,
  CheckCircle2,
  Clock,
  Flag,
  MessageSquare,
  UserMinus,
  UserPlus,
  X
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { commentAPI, memberAPI, taskAPI } from '../../services/api';
import { PRIORITY_CONFIG, STATUS_CONFIG, formatDate, timeAgo } from '../../utils/helpers';
import { Avatar, Spinner } from '../ui/Common';

const STATUSES = ['Backlog', 'In Progress', 'In Review', 'Completed'];

const STATUS_LABELS = {
  Backlog: 'Tồn đọng',
  'In Progress': 'Đang làm',
  'In Review': 'Đang review',
  Completed: 'Hoàn thành',
};

export default function TaskDetailModal({ taskId, projectId, isOwner, onClose, onRefresh }) {
  const { user } = useAuth();
  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [members, setMembers] = useState([]);
  const [comments, setComments] = useState([]);
  const [commentsForbidden, setCommentsForbidden] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [assignUserId, setAssignUserId] = useState('');
  const [assigning, setAssigning] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [activeTab, setActiveTab] = useState('detail');

  const fetchAll = async () => {
    try {
      const taskRes = await taskAPI.getById(taskId);
      setTask(taskRes.data.data);
    } catch (_) {
      toast.error('Kh\u00f4ng th\u1ec3 t\u1ea3i th\u00f4ng tin task');
      setLoading(false);
      return;
    }

    const [commentRes, memberRes] = await Promise.allSettled([
      commentAPI.getTaskComments(taskId),
      memberAPI.getMembers(projectId),
    ]);

    if (commentRes.status === 'fulfilled') {
      setComments(commentRes.value.data.data || []);
    } else if (commentRes.reason?.response?.status === 403) {
      setCommentsForbidden(true);
    }
    if (memberRes.status === 'fulfilled') {
      const allMembers = memberRes.value.data.members || [];
      const owner = memberRes.value.data.owner;
      setMembers(owner ? [{ UserID: owner.UserID, UserName: owner.UserName, Role: 'owner' }, ...allMembers] : allMembers);
    }

    setLoading(false);
  };

  useEffect(() => { fetchAll(); }, [taskId]);

  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  const handleStatusChange = async (newStatus) => {
    setUpdatingStatus(true);
    try {
      await taskAPI.update(taskId, { Status: newStatus });
      setTask(prev => ({ ...prev, Status: newStatus }));
      toast.success('C\u1eadp nh\u1eadt tr\u1ea1ng th\u00e1i th\u00e0nh c\u00f4ng');
      onRefresh();
    } catch (_) {
      toast.error('C\u1eadp nh\u1eadt tr\u1ea1ng th\u00e1i th\u1ea5t b\u1ea1i');
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleAssign = async (e) => {
    e.preventDefault();
    if (!assignUserId.trim()) return;
    setAssigning(true);
    try {
      await taskAPI.assign(taskId, { userId: assignUserId });
      toast.success('\u0110\u00e3 giao task');
      setAssignUserId('');
      fetchAll();
      onRefresh();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Giao task th\u1ea5t b\u1ea1i');
    } finally {
      setAssigning(false);
    }
  };

  const handleUnassign = async () => {
    try {
      await taskAPI.unassign(taskId);
      toast.success('\u0110\u00e3 h\u1ee7y giao task');
      fetchAll();
      onRefresh();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Huy Giao task th\u1ea5t b\u1ea1i');
    }
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    setSubmitting(true);
    try {
      await commentAPI.addTaskComment(taskId, { content: commentText });
      setCommentText('');
      fetchAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gửi bình luận thất bại');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteComment = async (commentId) => {
    try {
      await commentAPI.deleteComment(commentId);
      fetchAll();
    } catch (_) {
      toast.error('X\u00f3a th\u1ea5t b\u1ea1i');
    }
  };

  if (!taskId) return null;

  const priorCfg = task ? (PRIORITY_CONFIG[task.Priority] || PRIORITY_CONFIG.Medium) : null;
  const statusCfg = task ? (STATUS_CONFIG[task.Status] || {}) : null;

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px] animate-fade-in" onClick={onClose} />
      <div className="relative w-full max-w-xl bg-dark-700 border border-dark-400/80 rounded-2xl shadow-notion-lg flex flex-col max-h-[88vh] modal-notion">

        {/* Header */}
        <div className="flex items-start gap-3 px-5 py-4 border-b border-dark-400/60 flex-shrink-0">
          {task && (
            <div className={`w-1 self-stretch rounded-full flex-shrink-0 ${
              (task.Priority === 'Critical' || task.Priority === 'Urgent') ? 'bg-red-500' :
              task.Priority === 'High'     ? 'bg-orange-400' :
              task.Priority === 'Medium'   ? 'bg-yellow-400' : 'bg-slate-500'
            }`} />
          )}
          <div className="flex-1 min-w-0">
            {loading ? (
              <div className="h-5 w-48 bg-dark-500 rounded animate-pulse shimmer" />
            ) : (
              <h3 className="font-semibold text-white text-base leading-snug">{task?.TaskName}</h3>
            )}
            {task && (
              <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                <span className={`badge-status text-xs ${statusCfg?.color}`}>{statusCfg?.label || task.Status}</span>
                <span className={`badge-status text-xs ${priorCfg?.color}`}>
                  <Flag className="w-3 h-3 mr-0.5 inline" />{priorCfg?.label}
                </span>
                <span className="text-xs text-slate-500 flex items-center gap-1">
                  <Clock className="w-3 h-3" />{formatDate(task.DueDate)}
                </span>
              </div>
            )}
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg text-slate-500 hover:text-white hover:bg-dark-500 transition-all duration-150 flex-shrink-0 mt-0.5 active:scale-90">
            <X className="w-4 h-4" />
          </button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-16 animate-fade-in">
            <Spinner size="md" />
          </div>
        ) : !task ? (
          <div className="flex flex-col items-center justify-center py-14 gap-2 text-slate-500">
            <p className="text-sm">Không thể tải thông tin task.</p>
            <button onClick={onClose} className="text-xs text-primary-400 hover:underline">Đóng</button>
          </div>
        ) : (
          <>
            {/* Tabs */}
            <div className="flex border-b border-dark-400/60 flex-shrink-0 px-5 gap-5">
              <button
                onClick={() => setActiveTab('detail')}
                className={`py-2.5 text-sm font-medium border-b-2 transition-all duration-200 ease-notion ${
                  activeTab === 'detail'
                    ? 'border-primary-400 text-primary-300'
                    : 'border-transparent text-slate-500 hover:text-slate-300'
                }`}
              >
                Chi tiết
              </button>
              <button
                onClick={() => setActiveTab('comments')}
                className={`py-2.5 text-sm font-medium border-b-2 transition-all duration-200 ease-notion flex items-center gap-1.5 ${
                  activeTab === 'comments'
                    ? 'border-primary-400 text-primary-300'
                    : 'border-transparent text-slate-500 hover:text-slate-300'
                }`}
              >
                <MessageSquare className="w-3.5 h-3.5" />
                Bình luận
                {comments.length > 0 && (
                  <span className="px-1.5 py-0.5 rounded-full text-xs bg-dark-500 text-slate-400">{comments.length}</span>
                )}
              </button>
            </div>

            <div className="flex-1 overflow-y-auto min-h-0">

              {activeTab === 'detail' && (
                <div className="px-5 py-4 space-y-5 animate-fade-in">
                  {task.TaskDescription && (
                    <div>
                      <p className="text-xs font-medium text-slate-500 uppercase tracking-wide mb-2">Mô tả</p>
                      <p className="text-sm text-slate-300 leading-relaxed">{task.TaskDescription}</p>
                    </div>
                  )}
                  <div>
                    <p className="text-xs font-medium text-slate-500 uppercase tracking-wide mb-2">Trạng thái</p>
                    <div className="flex gap-2 flex-wrap">
                      {STATUSES.map(s => {
                        const cfg = STATUS_CONFIG[s] || {};
                        const isActive = task.Status === s;
                        return (
                          <button
                            key={s}
                            disabled={updatingStatus}
                            onClick={() => !isActive && handleStatusChange(s)}
                            className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border transition-all duration-200 ease-notion disabled:opacity-60
                              ${isActive
                                ? `${cfg.color} cursor-default font-semibold`
                                : 'bg-dark-600 border-dark-500 text-slate-400 hover:border-slate-500 hover:text-slate-200 cursor-pointer hover:scale-[1.02] active:scale-95'
                              }`}
                          >
                            {isActive && <CheckCircle2 className="w-3 h-3" />}
                            {STATUS_LABELS[s]}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-slate-500 uppercase tracking-wide mb-2">Người thực hiện</p>
                    {task.AssignedToUserID && task.AssignedUserDetails ? (
                      <div className="flex items-center gap-3 bg-dark-600/70 rounded-xl px-3.5 py-2.5 mb-2">
                        <Avatar name={task.AssignedUserDetails.UserName} size="sm" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-white">{task.AssignedUserDetails.UserName}</p>
                          <p className="text-xs text-slate-500">{task.AssignedUserDetails.Email}</p>
                        </div>
                        {isOwner && (
                          <button
                            onClick={handleUnassign}
                            className="p-1.5 text-slate-600 hover:text-red-400 hover:bg-red-900/20 rounded-lg transition-colors"
                          >
                            <UserMinus className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    ) : (
                      !isOwner && <p className="text-sm text-slate-600 italic mb-2">Chưa giao cho ai</p>
                    )}
                    {isOwner && (
                      <form onSubmit={handleAssign} className="flex gap-2">
                        <select
                          className="input-field flex-1 text-sm py-1.5"
                          value={assignUserId}
                          onChange={(e) => setAssignUserId(e.target.value)}
                        >
                          <option value="">Chọn thành viên để giao...</option>
                          {members.map(m => (
                            <option key={m.UserID} value={m.UserID}>{m.UserName}</option>
                          ))}
                        </select>
                        <button
                          type="submit"
                          disabled={assigning || !assignUserId}
                          className="btn-primary px-3 py-1.5 text-sm flex items-center gap-1.5 flex-shrink-0"
                        >
                          <UserPlus className="w-3.5 h-3.5" />
                          {assigning ? '...' : 'Giao'}
                        </button>
                      </form>
                    )}
                  </div>
                  <div>
                    <p className="text-xs font-medium text-slate-500 uppercase tracking-wide mb-2">Hạn hoàn thành</p>
                    <span className="inline-flex items-center gap-1.5 text-sm text-slate-300 bg-dark-600/70 px-3 py-1.5 rounded-lg">
                      <Calendar className="w-3.5 h-3.5 text-slate-500" />
                      {formatDate(task.DueDate)}
                    </span>
                  </div>
                </div>
              )}

              {activeTab === 'comments' && (
                <div className="flex flex-col h-full animate-fade-in">
                  {commentsForbidden ? (
                    <div className="flex items-center justify-center py-12 text-slate-600 text-sm">
                      Bạn không có quyền xem bình luận của task này.
                    </div>
                  ) : (
                    <>
                      <div className="overflow-y-auto px-5 py-4 space-y-4 flex-1">
                        {comments.length === 0 ? (
                          <div className="flex flex-col items-center justify-center py-10 text-slate-600">
                            <MessageSquare className="w-8 h-8 mb-2 opacity-25" />
                            <p className="text-sm">Chưa có bình luận nào</p>
                          </div>
                        ) : comments.map(c => (
                          <div key={c.CommentID} className="flex gap-2.5 group animate-fade-in-up">
                            <Avatar name={c.UserDetails?.UserName} size="sm" />
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1">
                                <span className="text-xs font-semibold text-white">{c.UserDetails?.UserName}</span>
                                <span className="text-xs text-slate-600">{timeAgo(c.CreatedAt)}</span>
                                {c.CreatedByUserID === user?._id && (
                                  <button
                                    onClick={() => handleDeleteComment(c.CommentID)}
                                    className="ml-auto text-xs text-slate-700 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all duration-200"
                                  >
                                    Xóa
                                  </button>
                                )}
                              </div>
                              <p className="text-sm text-slate-300 leading-relaxed bg-dark-600/60 rounded-xl px-3 py-2">
                                {c.Content}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                      <form onSubmit={handleComment} className="flex gap-2 px-5 py-3 border-t border-dark-400/60 flex-shrink-0">
                        <input
                          className="input-field flex-1 text-sm py-1.5"
                          placeholder="Viết bình luận..."
                          value={commentText}
                          onChange={(e) => setCommentText(e.target.value)}
                          disabled={submitting}
                        />
                        <button
                          type="submit"
                          disabled={submitting || !commentText.trim()}
                          className="btn-primary px-3 py-1.5 text-sm flex-shrink-0"
                        >
                          {submitting ? '...' : 'Gửi'}
                        </button>
                      </form>
                    </>
                  )}
                </div>
              )}

            </div>
          </>
        )}
      </div>
    </div>,
    document.body
  );
}