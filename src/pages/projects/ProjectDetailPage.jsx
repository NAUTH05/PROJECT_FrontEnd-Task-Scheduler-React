import {
    DndContext,
    DragOverlay,
    MouseSensor,
    TouchSensor,
    closestCorners,
    useDroppable,
    useSensor,
    useSensors,
} from '@dnd-kit/core';
import {
    SortableContext,
    verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import {
    ArrowLeft,
    Calendar,
    Edit,
    Filter,
    Kanban,
    LayoutList,
    MessageSquare,
    Plus,
    Star,
    Trash2,
    User,
    Users,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Link, useNavigate, useParams } from 'react-router-dom';
import CommentsSection from '../../components/comments/CommentsSection';
import MembersPanel from '../../components/projects/MembersPanel';
import ProjectFormModal from '../../components/projects/ProjectFormModal';
import TaskCard from '../../components/tasks/TaskCard';
import TaskDetailModal from '../../components/tasks/TaskDetailModal';
import TaskFormModal from '../../components/tasks/TaskFormModal';
import { Badge } from '../../components/ui/Badge';
import { ConfirmDialog, LoadingPage } from '../../components/ui/Common';
import { useAuth } from '../../context/AuthContext';
import { projectAPI, taskAPI } from '../../services/api';
import { PRIORITY_CONFIG, STATUS_CONFIG, formatDate } from '../../utils/helpers';

// ─── Constants ────────────────────────────────────────────────────────────────
const SECTION_TABS = [
  { id: 'tasks',    label: 'Công việc',  icon: null },
  { id: 'members',  label: 'Thành viên', icon: Users },
  { id: 'comments', label: 'Bình luận',  icon: MessageSquare },
];

const TASK_VIEW_TABS = [
  { id: 'all',       label: 'All Tasks',  icon: LayoutList },
  { id: 'byStatus',  label: 'By Status',  icon: Kanban },
  { id: 'myTasks',   label: 'My Tasks',   icon: User },
];

const KANBAN_STATUSES = [
  { key: 'Backlog',     label: 'Tồn đọng',    headerBg: 'bg-slate-700/80',   headerText: 'text-slate-300',   dot: 'bg-slate-400' },
  { key: 'In Progress', label: 'Đang làm',    headerBg: 'bg-amber-700/60',   headerText: 'text-amber-200',   dot: 'bg-amber-400' },
  { key: 'In Review',   label: 'Đang review', headerBg: 'bg-purple-700/50',  headerText: 'text-purple-200',  dot: 'bg-purple-400' },
  { key: 'Completed',   label: 'Hoàn thành',  headerBg: 'bg-emerald-700/50', headerText: 'text-emerald-200', dot: 'bg-emerald-400' },
];

const TABLE_STATUS_DOT = {
  Backlog:       'bg-slate-400',
  'In Progress': 'bg-amber-400',
  'In Review':   'bg-purple-400',
  Completed:     'bg-emerald-400',
};

const TABLE_STATUS_LABEL = {
  Backlog: 'Tồn đọng',
  'In Progress': 'Đang làm',
  'In Review': 'Đang review',
  Completed: 'Hoàn thành',
};

// ─── Droppable Kanban Column ──────────────────────────────────────────────────
function DroppableColumn({ statusKey, children }) {
  const { setNodeRef, isOver } = useDroppable({ id: `column-${statusKey}` });
  return (
    <div
      ref={setNodeRef}
      className={`flex flex-col rounded-xl border transition-all min-h-[220px] ${
        isOver
          ? 'border-primary-400 bg-primary-900/15 shadow-lg shadow-primary-900/20'
          : 'bg-dark-800 border-dark-400'
      }`}
    >
      {children}
    </div>
  );
}

// ─── Table Row ────────────────────────────────────────────────────────────────
function TaskTableRow({ task, onRefresh, isOwner, onClickTask }) {
  const priorCfg = PRIORITY_CONFIG[task.Priority] || PRIORITY_CONFIG.Medium;
  const statusDot = TABLE_STATUS_DOT[task.Status] || 'bg-slate-400';
  const statusLabel = TABLE_STATUS_LABEL[task.Status] || task.Status;

  return (
    <tr
      onClick={() => onClickTask(task)}
      className="border-b border-dark-500/50 hover:bg-dark-700/50 cursor-pointer transition-colors group"
    >
      {/* Task name */}
      <td className="py-2.5 px-3">
        <span className="text-sm text-white group-hover:text-primary-300 transition-colors">{task.TaskName}</span>
      </td>
      {/* Status */}
      <td className="py-2.5 px-3">
        <span className="inline-flex items-center gap-1.5 text-xs">
          <span className={`w-2 h-2 rounded-full ${statusDot}`} />
          <span className="text-slate-300">{statusLabel}</span>
        </span>
      </td>
      {/* Assignee */}
      <td className="py-2.5 px-3">
        {task.AssignedUserDetails ? (
          <span className="text-xs text-slate-400">{task.AssignedUserDetails.UserName}</span>
        ) : (
          <span className="text-xs text-slate-600">—</span>
        )}
      </td>
      {/* Due date */}
      <td className="py-2.5 px-3">
        <span className="text-xs text-slate-400">{formatDate(task.DueDate)}</span>
      </td>
      {/* Priority */}
      <td className="py-2.5 px-3">
        <span className={`text-xs px-1.5 py-0.5 rounded border ${priorCfg.color}`}>{priorCfg.label}</span>
      </td>
      {/* Description */}
      <td className="py-2.5 px-3 max-w-[200px]">
        <span className="text-xs text-slate-500 line-clamp-1">{task.TaskDescription || '—'}</span>
      </td>
    </tr>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function ProjectDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('tasks');
  const [taskView, setTaskView] = useState('all');
  const [showEdit, setShowEdit] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [showCreateTask, setShowCreateTask] = useState(false);
  const [activeTaskDrag, setActiveTaskDrag] = useState(null);
  const [selectedTaskDetail, setSelectedTaskDetail] = useState(null);

  // Drag sensors — hold 200ms then drag (like Notion)
  const sensors = useSensors(
    useSensor(MouseSensor, {
      activationConstraint: { delay: 200, tolerance: 5 },
    }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 250, tolerance: 5 },
    })
  );

  const fetchProject = async () => {
    try {
      const [projRes, taskRes] = await Promise.all([
        projectAPI.getById(id),
        taskAPI.getAll({ ProjectID: id }),
      ]);
      setProject(projRes.data.data);
      setTasks(taskRes.data.data || []);
    } catch (_) {
      toast.error('Không thể tải dự án');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchProject(); }, [id]);

  const isOwner = project?.OwnerUserID === user?._id;

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await projectAPI.delete(id);
      toast.success('Đã xóa dự án');
      navigate('/projects');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Xóa thất bại');
    } finally {
      setDeleting(false);
    }
  };

  // ─── Drag & Drop handlers ─────────────────────────────────────────────────
  const findTaskById = (taskId) => tasks.find(t => t.TaskID === taskId);

  const handleDragStart = ({ active }) => {
    setActiveTaskDrag(findTaskById(active.id));
  };

  const handleDragEnd = async ({ active, over }) => {
    setActiveTaskDrag(null);
    if (!over || !active) return;

    const draggedTask = findTaskById(active.id);
    if (!draggedTask) return;

    // Determine target column: either "column-StatusKey" or another task's status
    let targetStatus = null;
    const overId = String(over.id);

    if (overId.startsWith('column-')) {
      targetStatus = overId.replace('column-', '');
    } else {
      // Dropped over a task — find which column that task belongs to
      const overTask = findTaskById(overId);
      if (overTask) targetStatus = overTask.Status;
    }

    if (!targetStatus || targetStatus === draggedTask.Status) return;

    // Optimistic update
    setTasks(prev => prev.map(t =>
      t.TaskID === draggedTask.TaskID ? { ...t, Status: targetStatus } : t
    ));

    try {
      await taskAPI.update(draggedTask.TaskID, { Status: targetStatus });
      const label = KANBAN_STATUSES.find(c => c.key === targetStatus)?.label || targetStatus;
      toast.success(`Chuyển sang "${label}"`);
    } catch (err) {
      setTasks(prev => prev.map(t =>
        t.TaskID === draggedTask.TaskID ? { ...t, Status: draggedTask.Status } : t
      ));
      toast.error('Cập nhật thất bại');
    }
  };

  // ─── Renders ──────────────────────────────────────────────────────────────
  if (loading) return <LoadingPage />;
  if (!project) return (
    <div className="text-center py-20 text-slate-400">
      <p>Không tìm thấy dự án.</p>
      <Link to="/projects" className="text-primary-400 hover:underline mt-2 inline-block">← Quay lại</Link>
    </div>
  );

  const tasksByStatus = Object.fromEntries(
    KANBAN_STATUSES.map(s => [s.key, tasks.filter(t => t.Status === s.key)])
  );

  const myTasks = tasks.filter(t =>
    t.AssignedToUserID === user?._id ||
    t.AssignedToUserID === user?.userId
  );

  return (
    <div className="space-y-6 animate-fade-in">
      {/* ── Breadcrumb ─────────────────────────────── */}
      <Link to="/projects" className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-primary-300 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Dự án
      </Link>

      {/* ── Project header — Notion style ──────────── */}
      <div>
        <div className="flex items-start gap-4 mb-2">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary-600 to-cyan-600 flex items-center justify-center text-lg font-bold text-white flex-shrink-0">
            ✅
          </div>
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-white">{project.ProjectName}</h1>
            <p className="text-slate-400 text-sm mt-0.5">{project.ProjectDescription}</p>
          </div>
          {isOwner && (
            <div className="flex gap-2 flex-shrink-0">
              <button onClick={() => setShowEdit(true)} className="btn-secondary flex items-center gap-2 text-sm">
                <Edit className="w-4 h-4" /> Sửa
              </button>
              <button onClick={() => setShowDelete(true)} className="btn-danger flex items-center gap-2 text-sm">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
        {/* Info pills */}
        <div className="flex items-center gap-3 ml-14">
          <Badge status={project.Status} config={STATUS_CONFIG} />
          <span className="text-xs text-slate-500 flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5" />
            {formatDate(project.StartDate)} {project.EndDate ? `→ ${formatDate(project.EndDate)}` : ''}
          </span>
        </div>
      </div>

      {/* ── Section tabs (Công việc / Thành viên / Bình luận) ── */}
      <div className="border-b border-dark-400">
        <div className="flex gap-1">
          {SECTION_TABS.map(({ id: tid, label, icon: Icon }) => (
            <button
              key={tid}
              onClick={() => setTab(tid)}
              className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-all duration-200
                ${tab === tid
                  ? 'border-primary-400 text-primary-300'
                  : 'border-transparent text-slate-400 hover:text-white hover:border-slate-600'
                }`}
            >
              {Icon && <Icon className="w-4 h-4" />}
              {label}
              {tid === 'tasks' && <span className="ml-1 px-1.5 py-0.5 rounded text-xs bg-dark-400 text-slate-300">{tasks.length}</span>}
            </button>
          ))}
        </div>
      </div>

      {/* ─────────────────── TASKS TAB ─────────────────── */}
      {tab === 'tasks' && (
        <div>
          {/* Notion-style task view tabs + New button */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-1 bg-dark-800 p-1 rounded-xl border border-dark-400">
              {TASK_VIEW_TABS.map(({ id: vid, label, icon: Icon }) => (
                <button
                  key={vid}
                  onClick={() => setTaskView(vid)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                    taskView === vid
                      ? 'bg-dark-600 text-white shadow-sm border border-dark-400'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {label}
                </button>
              ))}
            </div>
            {isOwner && (
              <button
                onClick={() => setShowCreateTask(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-primary-600 hover:bg-primary-500 text-white text-xs font-medium rounded-lg transition-colors"
              >
                <Plus className="w-3.5 h-3.5" /> New
              </button>
            )}
          </div>

          {/* ── View: All Tasks (Table) ── */}
          {taskView === 'all' && (
            <div className="bg-dark-800 border border-dark-400 rounded-xl overflow-hidden">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-dark-400">
                    <th className="py-2 px-3 text-xs font-medium text-slate-500 uppercase tracking-wider">
                      <span className="flex items-center gap-1">Aa Task name</span>
                    </th>
                    <th className="py-2 px-3 text-xs font-medium text-slate-500 uppercase tracking-wider">
                      <span className="flex items-center gap-1">⚡ Status</span>
                    </th>
                    <th className="py-2 px-3 text-xs font-medium text-slate-500 uppercase tracking-wider">
                      <span className="flex items-center gap-1">👤 Assignee</span>
                    </th>
                    <th className="py-2 px-3 text-xs font-medium text-slate-500 uppercase tracking-wider">
                      <span className="flex items-center gap-1">📅 Due date</span>
                    </th>
                    <th className="py-2 px-3 text-xs font-medium text-slate-500 uppercase tracking-wider">
                      <span className="flex items-center gap-1">◎ Priority</span>
                    </th>
                    <th className="py-2 px-3 text-xs font-medium text-slate-500 uppercase tracking-wider">Description</th>
                  </tr>
                </thead>
                <tbody>
                  {tasks.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-10 text-center text-slate-500 text-sm">Chưa có task nào</td>
                    </tr>
                  ) : (
                    tasks.map(t => (
                      <TaskTableRow
                        key={t.TaskID}
                        task={t}
                        onRefresh={fetchProject}
                        isOwner={isOwner}
                        onClickTask={setSelectedTaskDetail}
                      />
                    ))
                  )}
                </tbody>
              </table>
              {/* Add new task row */}
              {isOwner && (
                <button
                  onClick={() => setShowCreateTask(true)}
                  className="w-full py-2.5 px-3 text-left text-xs text-slate-500 hover:text-white hover:bg-dark-700 transition-colors flex items-center gap-1.5 border-t border-dark-400"
                >
                  <Plus className="w-3 h-3" /> New task
                </button>
              )}
            </div>
          )}

          {/* ── View: By Status (Kanban with DnD) ── */}
          {taskView === 'byStatus' && (
            <DndContext
              sensors={sensors}
              collisionDetection={closestCorners}
              onDragStart={handleDragStart}
              onDragEnd={handleDragEnd}
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                {KANBAN_STATUSES.map((status) => {
                  const colTasks = tasksByStatus[status.key] || [];
                  return (
                    <DroppableColumn key={status.key} statusKey={status.key}>
                      {/* Column header — Notion colored pills */}
                      <div className="px-3 pt-3 pb-2">
                        <div className="flex items-center gap-2">
                          <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-md ${status.headerBg} ${status.headerText}`}>
                            {status.label}
                          </span>
                          <span className="text-xs text-slate-500 font-medium">{colTasks.length}</span>
                        </div>
                      </div>
                      {/* Cards */}
                      <div className="flex-1 px-2 pb-2 space-y-2">
                        <SortableContext items={colTasks.map(t => t.TaskID)} strategy={verticalListSortingStrategy}>
                          {colTasks.map(task => (
                            <TaskCard
                              key={task.TaskID}
                              task={task}
                              onRefresh={fetchProject}
                              isOwner={isOwner}
                              isDraggable={true}
                            />
                          ))}
                        </SortableContext>
                        {/* Notion-style "+ New task" */}
                        {isOwner && (
                          <button
                            onClick={() => setShowCreateTask(true)}
                            className="w-full py-2 text-xs text-slate-500 hover:text-white hover:bg-dark-700 transition-colors flex items-center gap-1 px-2 rounded-lg"
                          >
                            <Plus className="w-3 h-3" /> New task
                          </button>
                        )}
                      </div>
                    </DroppableColumn>
                  );
                })}
              </div>
              {/* Drag ghost overlay */}
              <DragOverlay>
                {activeTaskDrag && (
                  <div className="bg-dark-700 border-2 border-primary-500 rounded-lg p-3 shadow-2xl opacity-95 rotate-1 max-w-xs">
                    <p className="text-sm font-medium text-white">{activeTaskDrag.TaskName}</p>
                    <div className="flex items-center gap-2 mt-1.5">
                      <span className={`text-xs px-1.5 py-0.5 rounded border ${(PRIORITY_CONFIG[activeTaskDrag.Priority] || PRIORITY_CONFIG.Medium).color}`}>
                        {(PRIORITY_CONFIG[activeTaskDrag.Priority] || PRIORITY_CONFIG.Medium).label}
                      </span>
                      <span className="text-xs text-slate-400">{formatDate(activeTaskDrag.DueDate)}</span>
                    </div>
                  </div>
                )}
              </DragOverlay>
            </DndContext>
          )}

          {/* ── View: My Tasks (Table filtered) ── */}
          {taskView === 'myTasks' && (
            <div className="bg-dark-800 border border-dark-400 rounded-xl overflow-hidden">
              {/* Filter bar */}
              <div className="flex items-center justify-between px-4 py-2.5 border-b border-dark-400 bg-dark-800">
                <button className="text-xs text-slate-400 hover:text-white flex items-center gap-1.5 transition-colors">
                  <Filter className="w-3 h-3" /> Edit filters
                </button>
                {isOwner && (
                  <button
                    onClick={() => setShowCreateTask(true)}
                    className="text-xs text-slate-400 hover:text-white flex items-center gap-1.5 transition-colors"
                  >
                    <Plus className="w-3 h-3" /> New task
                  </button>
                )}
              </div>
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-dark-400">
                    <th className="py-2 px-3 text-xs font-medium text-slate-500 uppercase tracking-wider">Aa Task name</th>
                    <th className="py-2 px-3 text-xs font-medium text-slate-500 uppercase tracking-wider">👤 Assignee</th>
                    <th className="py-2 px-3 text-xs font-medium text-slate-500 uppercase tracking-wider">📅 Due date</th>
                    <th className="py-2 px-3 text-xs font-medium text-slate-500 uppercase tracking-wider">⚡ Status</th>
                  </tr>
                </thead>
                <tbody>
                  {myTasks.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="py-10 text-center text-slate-500 text-sm">
                        Không có task nào được giao cho bạn
                      </td>
                    </tr>
                  ) : (
                    myTasks.map(t => (
                      <tr
                        key={t.TaskID}
                        onClick={() => setSelectedTaskDetail(t)}
                        className="border-b border-dark-500/50 hover:bg-dark-700/50 cursor-pointer transition-colors"
                      >
                        <td className="py-2.5 px-3 text-sm text-white">{t.TaskName}</td>
                        <td className="py-2.5 px-3 text-xs text-slate-400">{t.AssignedUserDetails?.UserName || '—'}</td>
                        <td className="py-2.5 px-3 text-xs text-slate-400">{formatDate(t.DueDate)}</td>
                        <td className="py-2.5 px-3">
                          <span className="inline-flex items-center gap-1.5 text-xs">
                            <span className={`w-2 h-2 rounded-full ${TABLE_STATUS_DOT[t.Status] || 'bg-slate-400'}`} />
                            <span className="text-slate-300">{TABLE_STATUS_LABEL[t.Status] || t.Status}</span>
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ─────────────────── MEMBERS TAB ─────────────────── */}
      {tab === 'members' && (
        <MembersPanel projectId={id} isOwner={isOwner} ownerId={project.OwnerUserID} />
      )}

      {/* ─────────────────── COMMENTS TAB ─────────────────── */}
      {tab === 'comments' && (
        <CommentsSection projectId={id} />
      )}

      {/* ── Modals ─────────────────────────────────────────── */}
      <ProjectFormModal
        isOpen={showEdit}
        onClose={() => setShowEdit(false)}
        onSuccess={() => { setShowEdit(false); fetchProject(); }}
        project={project}
      />
      <TaskFormModal
        isOpen={showCreateTask}
        onClose={() => setShowCreateTask(false)}
        onSuccess={() => { setShowCreateTask(false); fetchProject(); }}
        projectId={id}
        projectStartDate={project.StartDate}
      />
      <ConfirmDialog
        isOpen={showDelete}
        onClose={() => setShowDelete(false)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Xóa dự án"
        message={`Bạn có chắc muốn xóa "${project.ProjectName}"?`}
        confirmText="Xóa dự án"
      />
      {/* Task detail modal from table row click */}
      {selectedTaskDetail && (
        <TaskDetailModal
          taskId={selectedTaskDetail.TaskID}
          projectId={id}
          isOwner={isOwner}
          onClose={() => setSelectedTaskDetail(null)}
          onRefresh={() => { setSelectedTaskDetail(null); fetchProject(); }}
        />
      )}
    </div>
  );
}
