import { CheckSquare, Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import { Badge, PriorityDot } from '../../components/ui/Badge';
import { EmptyState, LoadingPage } from '../../components/ui/Common';
import { useAuth } from '../../context/AuthContext';
import { memberAPI, projectAPI, taskAPI } from '../../services/api';
import { PRIORITY_CONFIG, STATUS_CONFIG, formatDate } from '../../utils/helpers';

export default function TasksPage() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterPriority, setFilterPriority] = useState('');
  const [filterProject, setFilterProject] = useState('');

  const fetchTasks = async () => {
    try {
      const params = {};
      if (filterStatus) params.Status = filterStatus;
      if (filterPriority) params.Priority = filterPriority;
      if (filterProject) params.ProjectID = filterProject;
      const [taskRes, ownedRes, sharedRes] = await Promise.allSettled([
        taskAPI.getAll(params),
        projectAPI.getAll({ OwnerUserID: user?._id }),
        memberAPI.getSharedProjects(),
      ]);
      setTasks(taskRes.status === 'fulfilled' ? taskRes.value.data.data || [] : []);
      const owned = ownedRes.status === 'fulfilled' ? ownedRes.value.data.data || [] : [];
      const shared = sharedRes.status === 'fulfilled' ? sharedRes.value.data.projects || [] : [];
      const seen = new Set();
      const combined = [...owned, ...shared].filter(p => {
        if (seen.has(p.ProjectID)) return false;
        seen.add(p.ProjectID);
        return true;
      });
      setProjects(combined);
    } catch (_) { toast.error('Không thể tải tasks'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchTasks(); }, [filterStatus, filterPriority, filterProject]);

  const filtered = tasks.filter(t => t.TaskName?.toLowerCase().includes(search.toLowerCase()));

  if (loading) return <LoadingPage />;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-fade-in">
        <div>
          <h1 className="page-title">Công việc</h1>
          <p className="text-slate-400 text-sm">{filtered.length} task{filtered.length !== 1 ? 's' : ''}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 animate-fade-in-up stagger-1">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input type="text" className="input-field pl-10" placeholder="Tìm kiếm task..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <select className="input-field w-40" value={filterProject} onChange={(e) => setFilterProject(e.target.value)}>
          <option value="">Tất cả dự án</option>
          {projects.map(p => <option key={p.ProjectID} value={p.ProjectID}>{p.ProjectName}</option>)}
        </select>
        <select className="input-field w-40" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
          <option value="">Tất cả trạng thái</option>
          {['Backlog','In Progress','Review','Done'].map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        <select className="input-field w-40" value={filterPriority} onChange={(e) => setFilterPriority(e.target.value)}>
          <option value="">Tất cả ưu tiên</option>
          {['Low','Medium','High','Critical'].map(p => <option key={p} value={p}>{p}</option>)}
        </select>
      </div>

      {/* Task list */}
      {filtered.length === 0 ? (
        <EmptyState icon={CheckSquare} title="Không có task nào" description="Thử thay đổi bộ lọc hoặc tạo task trong dự án" />
      ) : (
        <div className="card overflow-hidden animate-fade-in-up stagger-2">
          <table className="w-full">
            <thead>
              <tr className="border-b border-dark-400 bg-dark-700/50">
                <th className="text-left px-4 py-3 text-xs font-medium text-slate-400 uppercase tracking-wider">Task</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-slate-400 uppercase tracking-wider hidden md:table-cell">Dự án</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-slate-400 uppercase tracking-wider hidden sm:table-cell">Ưu tiên</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-slate-400 uppercase tracking-wider">Trạng thái</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-slate-400 uppercase tracking-wider hidden lg:table-cell">Hạn</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-dark-500">
              {filtered.map((t, index) => {
                const proj = projects.find(p => p.ProjectID === t.ProjectID);
                const staggerClass = index < 8 ? `stagger-${index + 1}` : '';
                return (
                  <tr key={t.TaskID} className={`hover:bg-dark-500/50 transition-all duration-200 ease-notion animate-fade-in ${staggerClass}`}>
                    <td className="px-4 py-3">
                      <Link to={`/projects/${t.ProjectID}`} className="text-sm font-medium text-white hover:text-primary-300 transition-colors duration-150">
                        {t.TaskName}
                      </Link>
                      <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">{t.TaskDescription}</p>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      {proj && (
                        <Link to={`/projects/${t.ProjectID}`} className="text-sm text-slate-400 hover:text-primary-300 transition-colors duration-150">
                          {proj.ProjectName}
                        </Link>
                      )}
                    </td>
                    <td className="px-4 py-3 hidden sm:table-cell">
                      <PriorityDot priority={t.Priority} config={PRIORITY_CONFIG} />
                    </td>
                    <td className="px-4 py-3">
                      <Badge status={t.Status} config={STATUS_CONFIG} />
                    </td>
                    <td className="px-4 py-3 hidden lg:table-cell text-sm text-slate-400">
                      {formatDate(t.DueDate)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
