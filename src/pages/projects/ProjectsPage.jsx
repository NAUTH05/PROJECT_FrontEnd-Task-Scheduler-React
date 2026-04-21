import { Calendar, Crown, FolderOpen, Plus, Search, Trash2, Users } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import ProjectFormModal from '../../components/projects/ProjectFormModal';
import { Badge } from '../../components/ui/Badge';
import { ConfirmDialog, EmptyState, LoadingPage } from '../../components/ui/Common';
import { useAuth } from '../../context/AuthContext';
import { memberAPI, projectAPI } from '../../services/api';
import { STATUS_CONFIG, formatDate } from '../../utils/helpers';

export default function ProjectsPage() {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterRole, setFilterRole] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchProjects = async () => {
    try {
      // Fetch owned projects + member projects in parallel
      const [ownedRes, sharedRes] = await Promise.allSettled([
        projectAPI.getAll({ OwnerUserID: user?._id }),
        memberAPI.getSharedProjects(),
      ]);

      const owned = (ownedRes.status === 'fulfilled' ? ownedRes.value.data.data || [] : [])
        .map(p => ({ ...p, _myRole: 'owner' }));

      const shared = (sharedRes.status === 'fulfilled' ? sharedRes.value.data.projects || [] : [])
        .map(p => ({ ...p, _myRole: p.MyRole || 'member' }));

      // Merge, deduplicate by ProjectID
      const merged = [...owned];
      shared.forEach(p => {
        if (!merged.find(x => x.ProjectID === p.ProjectID)) merged.push(p);
      });

      setProjects(merged);
    } catch (_) {
      toast.error('Không thể tải dự án');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchProjects(); }, []);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await projectAPI.delete(deleteTarget.ProjectID);
      toast.success('Đã xóa dự án');
      setDeleteTarget(null);
      fetchProjects();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Xóa thất bại');
    } finally {
      setDeleting(false);
    }
  };

  const filtered = projects.filter(p => {
    const matchSearch = p.ProjectName?.toLowerCase().includes(search.toLowerCase());
    const matchStatus = !filterStatus || p.Status === filterStatus;
    const matchRole = !filterRole || p._myRole === filterRole;
    return matchSearch && matchStatus && matchRole;
  });

  if (loading) return <LoadingPage />;

  const ownedCount = projects.filter(p => p._myRole === 'owner').length;
  const memberCount = projects.filter(p => p._myRole !== 'owner').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-fade-in">
        <div>
          <h1 className="page-title">Dự án</h1>
          <p className="text-slate-400 text-sm">
            {ownedCount} do bạn tạo · {memberCount} bạn tham gia
          </p>
        </div>
        <button onClick={() => setShowCreate(true)} className="btn-primary flex items-center gap-2 self-start sm:self-auto">
          <Plus className="w-4 h-4" /> Tạo dự án
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 animate-fade-in-up stagger-1">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input
            type="text"
            className="input-field pl-10"
            placeholder="Tìm kiếm dự án..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className="input-field sm:w-40"
          value={filterRole}
          onChange={(e) => setFilterRole(e.target.value)}
        >
          <option value="">Tất cả vai trò</option>
          <option value="owner">Do tôi tạo</option>
          <option value="member">Tôi tham gia</option>
        </select>
        <select
          className="input-field sm:w-44"
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
        >
          <option value="">Tất cả trạng thái</option>
          {Object.entries(STATUS_CONFIG).filter(([k]) => ['Planning','Active','On Hold','Completed','Cancelled'].includes(k)).map(([k, v]) => (
            <option key={k} value={k}>{v.label}</option>
          ))}
        </select>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={FolderOpen}
          title="Không có dự án nào"
          description={search || filterStatus || filterRole ? 'Thử thay đổi bộ lọc' : 'Tạo dự án đầu tiên của bạn'}
          action={!search && !filterStatus && !filterRole && (
            <button onClick={() => setShowCreate(true)} className="btn-primary inline-flex items-center gap-2">
              <Plus className="w-4 h-4" /> Tạo dự án
            </button>
          )}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((p, index) => {
            const staggerClass = index < 8 ? `stagger-${index + 1}` : '';
            return (
              <div key={p.ProjectID} className={`card-hover p-5 group relative animate-fade-in-up ${staggerClass}`}>
                {/* Delete button — owner only */}
                {p._myRole === 'owner' && (
                  <button
                    onClick={(e) => { e.preventDefault(); setDeleteTarget(p); }}
                    className="absolute top-3 right-3 p-1.5 rounded-lg text-slate-600 hover:text-red-400 hover:bg-red-900/30 opacity-0 group-hover:opacity-100 transition-all duration-200 z-10 active:scale-90"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}

                <Link to={`/projects/${p.ProjectID}`} className="block">
                  <div className="flex items-start gap-3 mb-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-700 to-cyan-700 flex items-center justify-center text-base font-bold text-white flex-shrink-0 transition-transform duration-200 group-hover:scale-110">
                      {p.ProjectName?.[0]?.toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0 pt-0.5">
                      <h3 className="font-semibold text-white truncate group-hover:text-primary-300 transition-colors duration-200">
                        {p.ProjectName}
                      </h3>
                      <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                        <Badge status={p.Status} config={STATUS_CONFIG} />
                        {p._myRole === 'owner' ? (
                          <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-amber-900/40 text-amber-400 border border-amber-700/40">
                            <Crown className="w-3 h-3" /> Owner
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-cyan-900/40 text-cyan-400 border border-cyan-700/40">
                            <Users className="w-3 h-3" /> Thành viên
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <p className="text-sm text-slate-400 line-clamp-2 mb-4">{p.ProjectDescription}</p>

                  <div className="flex items-center gap-3 text-xs text-slate-500">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      {formatDate(p.StartDate)}
                    </span>
                    {p.EndDate && (
                      <>
                        <span className="text-slate-600">→</span>
                        <span>{formatDate(p.EndDate)}</span>
                      </>
                    )}
                    {p.OwnerName && p._myRole !== 'owner' && (
                      <span className="ml-auto text-slate-600 truncate">bởi {p.OwnerName}</span>
                    )}
                  </div>
                </Link>
              </div>
            );
          })}
        </div>
      )}

      {/* Modals */}
      <ProjectFormModal
        isOpen={showCreate}
        onClose={() => setShowCreate(false)}
        onSuccess={() => { setShowCreate(false); fetchProjects(); }}
      />

      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Xóa dự án"
        message={`Bạn có chắc muốn xóa "${deleteTarget?.ProjectName}"? Hành động này không thể hoàn tác.`}
        confirmText="Xóa dự án"
      />
    </div>
  );
}
