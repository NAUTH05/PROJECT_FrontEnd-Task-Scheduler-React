import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Calendar, CheckCircle2, Circle, Edit, MessageSquare, Trash2 } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { taskAPI } from '../../services/api';
import { PRIORITY_CONFIG, formatDate } from '../../utils/helpers';
import { Avatar, ConfirmDialog } from '../ui/Common';
import TaskDetailModal from './TaskDetailModal';
import TaskFormModal from './TaskFormModal';

export default function TaskCard({ task, onRefresh, isOwner, isDraggable = false }) {
  const [showDetail, setShowDetail] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [togglingDone, setTogglingDone] = useState(false);

  // dnd-kit sortable — only active in kanban view
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.TaskID, disabled: !isDraggable });

  const style = isDraggable ? {
    // Only use translate, skip scale to avoid position offset during drag
    transform: transform
      ? `translate3d(${Math.round(transform.x)}px, ${Math.round(transform.y)}px, 0)`
      : undefined,
    transition,
    opacity: isDragging ? 0.35 : 1,
    zIndex: isDragging ? 50 : undefined,
  } : undefined;

  const isDone = task.Status === 'Completed';

  const handleToggleDone = async (e) => {
    e.stopPropagation();
    setTogglingDone(true);
    const newStatus = isDone ? 'Backlog' : 'Completed';
    try {
      await taskAPI.update(task.TaskID, { Status: newStatus });
      toast.success(isDone ? 'Mở lại task' : 'Hoàn thành task ✓');
      onRefresh();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Cập nhật thất bại');
    } finally {
      setTogglingDone(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await taskAPI.delete(task.TaskID);
      toast.success('Đã xóa task');
      setShowDelete(false);
      onRefresh();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Xóa thất bại');
    } finally {
      setDeleting(false);
    }
  };

  const priorCfg = PRIORITY_CONFIG[task.Priority] || PRIORITY_CONFIG.Medium;

  // The card itself — entire card is drag-target when isDraggable
  const dragProps = isDraggable ? { ...attributes, ...listeners } : {};

  return (
    <>
      <div
        ref={isDraggable ? setNodeRef : undefined}
        style={style}
        {...dragProps}
        onClick={() => setShowDetail(true)}
        className={`bg-dark-700 border rounded-lg p-3 group transition-all duration-200 ease-notion cursor-pointer ${
          isDragging
            ? 'border-primary-500 shadow-lg shadow-primary-900/50 ring-2 ring-primary-500/30 scale-[1.02]'
            : 'border-dark-400 hover:border-primary-700/60 hover:-translate-y-[1px] hover:shadow-card-hover'
        }`}
      >
        <div className="flex items-start gap-2 mb-2">
          {/* Done toggle */}
          <button
            onClick={handleToggleDone}
            disabled={togglingDone}
            className="mt-0.5 flex-shrink-0 text-slate-500 hover:text-emerald-400 transition-all duration-200 disabled:opacity-40 active:scale-90"
            title={isDone ? 'Đánh dấu chưa xong' : 'Đánh dấu hoàn thành'}
          >
            {isDone
              ? <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              : <Circle className="w-4 h-4" />
            }
          </button>

          <h4 className={`text-sm font-medium leading-snug flex-1 transition-all duration-200 ${isDone ? 'line-through text-slate-500' : 'text-white'}`}>
            {task.TaskName}
          </h4>

          {/* Edit / Delete (owner only, visible on hover) */}
          {isOwner && (
            <div className="flex gap-0.5 opacity-0 group-hover:opacity-100 transition-all duration-200 ml-auto">
              <button
                onClick={(e) => { e.stopPropagation(); setShowEdit(true); }}
                className="p-1 text-slate-500 hover:text-primary-400 rounded transition-colors duration-150 active:scale-90"
                title="Chỉnh sửa"
              >
                <Edit className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={(e) => { e.stopPropagation(); setShowDelete(true); }}
                className="p-1 text-slate-500 hover:text-red-400 rounded transition-colors duration-150 active:scale-90"
                title="Xóa"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between mt-2">
          <span className={`text-xs px-1.5 py-0.5 rounded border transition-colors duration-150 ${priorCfg.color}`}>{priorCfg.label}</span>
          <div className="flex items-center gap-2 text-slate-500">
            {task.CommentCount > 0 && (
              <span className="text-xs flex items-center gap-0.5">
                <MessageSquare className="w-3 h-3" />{task.CommentCount}
              </span>
            )}
            <span className="text-xs flex items-center gap-1">
              <Calendar className="w-3 h-3" />
              {formatDate(task.DueDate)}
            </span>
          </div>
        </div>

        {task.AssignedUserDetails && (
          <div className="flex items-center gap-1.5 mt-2">
            <Avatar name={task.AssignedUserDetails.UserName} size="xs" className="ring-1 ring-dark-700" />
            <span className="text-xs text-slate-500">{task.AssignedUserDetails.UserName}</span>
          </div>
        )}
      </div>

      {showDetail && (
        <TaskDetailModal
          taskId={task.TaskID}
          projectId={task.ProjectID}
          isOwner={isOwner}
          onClose={() => setShowDetail(false)}
          onRefresh={() => { setShowDetail(false); onRefresh(); }}
        />
      )}
      <TaskFormModal
        isOpen={showEdit}
        onClose={() => setShowEdit(false)}
        onSuccess={() => { setShowEdit(false); onRefresh(); }}
        task={task}
        projectId={task.ProjectID}
      />
      <ConfirmDialog
        isOpen={showDelete}
        onClose={() => setShowDelete(false)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Xóa task"
        message={`Xóa "${task.TaskName}"?`}
        confirmText="Xóa"
      />
    </>
  );
}
