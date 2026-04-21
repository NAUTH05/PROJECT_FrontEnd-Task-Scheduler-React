import { AlertCircle, CheckSquare, Clock, FolderOpen, TrendingUp } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Badge } from '../../components/ui/Badge';
import { LoadingPage } from '../../components/ui/Common';
import { useAuth } from '../../context/AuthContext';
import { memberAPI, projectAPI, taskAPI } from '../../services/api';
import { PRIORITY_CONFIG, STATUS_CONFIG, formatDate } from '../../utils/helpers';

function StatCard({ icon: Icon, label, value, color, sub, index = 0 }) {
  const staggerClass = index < 8 ? `stagger-${index + 1}` : '';
  return (
    <div className={`card p-5 flex items-center gap-4 hover:-translate-y-[2px] hover:shadow-card-hover transition-all duration-250 ease-notion animate-fade-in-up ${staggerClass}`}>
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${color} transition-transform duration-200 hover:scale-110`}>
        <Icon className="w-6 h-6 text-white" />
      </div>
      <div>
        <p className="text-slate-400 text-sm">{label}</p>
        <p className="text-2xl font-bold text-white">{value}</p>
        {sub && <p className="text-xs text-slate-500 mt-0.5">{sub}</p>}
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [ownedRes, sharedRes, taskRes] = await Promise.allSettled([
          projectAPI.getAll({ OwnerUserID: user._id }),
          memberAPI.getSharedProjects(),
          taskAPI.getAll(),
        ]);
        const owned = ownedRes.status === 'fulfilled' ? ownedRes.value.data.data || [] : [];
        const shared = sharedRes.status === 'fulfilled' ? sharedRes.value.data.projects || [] : [];
        const seen = new Set();
        const combined = [...owned, ...shared].filter(p => {
          if (seen.has(p.ProjectID)) return false;
          seen.add(p.ProjectID);
          return true;
        });
        setProjects(combined);
        setTasks(taskRes.status === 'fulfilled' ? taskRes.value.data.data || [] : []);
      } catch (_) {}
      finally { setLoading(false); }
    };
    fetchData();
  }, [user._id]);

  if (loading) return <LoadingPage />;

  const activeProjects = projects.filter(p => p.Status === 'Active').length;
  const myTasks = tasks.filter(t => t.AssignedToUserID === user._id);
  const pendingTasks = myTasks.filter(t => t.Status !== 'Completed').length;
  const doneTasks = myTasks.filter(t => t.Status === 'Completed').length;
  const criticalTasks = myTasks.filter(t => t.Priority === 'Critical' && t.Status !== 'Completed').length;

  const recentProjects = [...projects].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 4);
  const myPendingTasks = myTasks.filter(t => t.Status !== 'Completed').slice(0, 5);

  return (
    <div className="space-y-6">
      {/* ── Header ─────────────────────────────────── */}
      <div className="animate-fade-in">
        <h1 className="page-title">Xin chào, {user?.userName} 👋</h1>
        <p className="text-slate-400 text-sm">Đây là tổng quan công việc hôm nay của bạn.</p>
      </div>

      {/* ── Stats — staggered fadeInUp ──────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard icon={FolderOpen} label="Tổng dự án" value={projects.length} color="bg-primary-700" sub={`${activeProjects} đang hoạt động`} index={0} />
        <StatCard icon={CheckSquare} label="Việc cần làm" value={pendingTasks} color="bg-cyan-700" sub="Chưa hoàn thành" index={1} />
        <StatCard icon={TrendingUp} label="Đã hoàn thành" value={doneTasks} color="bg-green-700" sub="Công việc xong" index={2} />
        <StatCard icon={AlertCircle} label="Khẩn cấp" value={criticalTasks} color="bg-red-800" sub="Cần xử lý ngay" index={3} />
      </div>

      {/* ── Two columns ────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Projects */}
        <div className="card p-5 animate-fade-in-up stagger-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="section-title">Dự án gần đây</h2>
            <Link to="/projects" className="text-xs text-primary-400 hover:text-primary-300 transition-colors duration-150">Xem tất cả →</Link>
          </div>
          <div className="space-y-1">
            {recentProjects.length === 0 ? (
              <p className="text-slate-500 text-sm text-center py-4">Chưa có dự án nào</p>
            ) : recentProjects.map((p, index) => (
              <Link
                key={p.ProjectID}
                to={`/projects/${p.ProjectID}`}
                className={`flex items-center gap-3 p-3 rounded-xl hover:bg-dark-500 transition-all duration-200 ease-notion group animate-fade-in-up stagger-${Math.min(index + 1, 8)}`}
              >
                <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-primary-700 to-cyan-700 flex items-center justify-center text-sm font-bold text-white flex-shrink-0 transition-transform duration-150 group-hover:scale-110">
                  {p.ProjectName?.[0]}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white group-hover:text-primary-300 truncate transition-colors duration-150">{p.ProjectName}</p>
                  <p className="text-xs text-slate-500">{formatDate(p.EndDate) !== '—' ? `Hạn: ${formatDate(p.EndDate)}` : 'Chưa có hạn'}</p>
                </div>
                <Badge status={p.Status} config={STATUS_CONFIG} />
              </Link>
            ))}
          </div>
        </div>

        {/* My Tasks */}
        <div className="card p-5 animate-fade-in-up stagger-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="section-title">Việc của tôi</h2>
            <Link to="/tasks" className="text-xs text-primary-400 hover:text-primary-300 transition-colors duration-150">Xem tất cả →</Link>
          </div>
          <div className="space-y-1">
            {myPendingTasks.length === 0 ? (
              <p className="text-slate-500 text-sm text-center py-4">Không có việc nào cần làm</p>
            ) : myPendingTasks.map((t, index) => (
              <Link
                key={t.TaskID}
                to={`/projects/${t.ProjectID}`}
                className={`flex items-center gap-3 p-3 rounded-xl hover:bg-dark-500 transition-all duration-200 ease-notion group animate-fade-in-up stagger-${Math.min(index + 1, 8)}`}
              >
                <div className={`w-2 h-2 rounded-full flex-shrink-0 ${PRIORITY_CONFIG[t.Priority]?.dot || 'bg-slate-400'}`} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white group-hover:text-primary-300 truncate transition-colors duration-150">{t.TaskName}</p>
                  <p className="text-xs text-slate-500 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {formatDate(t.DueDate)}
                  </p>
                </div>
                <Badge status={t.Status} config={STATUS_CONFIG} />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
