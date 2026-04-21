import { Send, Trash2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { commentAPI } from '../../services/api';
import { timeAgo } from '../../utils/helpers';
import { Avatar, ConfirmDialog } from '../ui/Common';

export default function CommentsSection({ projectId, taskId }) {
  const { user } = useAuth();
  const [comments, setComments] = useState([]);
  const [text, setText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const bottomRef = useRef(null);

  const fetchComments = async () => {
    try {
      const res = projectId
        ? await commentAPI.getProjectComments(projectId)
        : await commentAPI.getTaskComments(taskId);
      setComments(res.data.data || []);
    } catch (_) {}
  };

  useEffect(() => { fetchComments(); }, [projectId, taskId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [comments]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    setSubmitting(true);
    try {
      if (projectId) await commentAPI.addProjectComment(projectId, { content: text });
      else await commentAPI.addTaskComment(taskId, { content: text });
      setText('');
      fetchComments();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Không thể gửi bình luận');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await commentAPI.deleteComment(deleteTarget.CommentID);
      toast.success('Đã xóa bình luận');
      setDeleteTarget(null);
      fetchComments();
    } catch (_) {
      toast.error('Không thể xóa');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Comment list */}
      <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
        {comments.length === 0 ? (
          <p className="text-center text-slate-500 py-8 text-sm">Chưa có bình luận nào. Hãy là người đầu tiên!</p>
        ) : (
          comments.map((c) => (
            <div key={c.CommentID} className="flex gap-3 group animate-fade-in-up">
              <Avatar name={c.UserDetails?.UserName} size="sm" />
              <div className="flex-1 bg-dark-700 rounded-xl px-4 py-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium text-white">{c.UserDetails?.UserName}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-500">{timeAgo(c.CreatedAt)}</span>
                    {c.CreatedByUserID === user._id && (
                      <button
                        onClick={() => setDeleteTarget(c)}
                        className="p-0.5 text-slate-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all duration-200"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
                <p className="text-sm text-slate-300 mt-1 leading-relaxed">{c.Content}</p>
              </div>
            </div>
          ))
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSubmit} className="flex gap-3">
        <Avatar name={user?.userName} size="sm" />
        <div className="flex-1 flex gap-2">
          <input
            type="text"
            className="input-field flex-1"
            placeholder="Viết bình luận..."
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <button type="submit" disabled={submitting || !text.trim()} className="btn-primary px-4">
            <Send className="w-4 h-4" />
          </button>
        </div>
      </form>

      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Xóa bình luận"
        message="Bạn có chắc muốn xóa bình luận này?"
        confirmText="Xóa"
      />
    </div>
  );
}
