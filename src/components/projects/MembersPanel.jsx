import { CheckCircle2, Clock, Crown, Search, Trash2, UserPlus, X, XCircle } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { useSocket } from '../../context/SocketContext';
import api, { memberAPI } from '../../services/api';
import { formatDate } from '../../utils/helpers';
import { Avatar, ConfirmDialog } from '../ui/Common';
import { Modal } from '../ui/Modal';

const INVITE_STATUS_CONFIG = {
  pending:  { label: 'Pending',  icon: Clock,        color: 'text-yellow-300 bg-yellow-900/40 border-yellow-700' },
  accepted: { label: 'Accepted', icon: CheckCircle2, color: 'text-emerald-300 bg-emerald-900/40 border-emerald-700' },
  declined: { label: 'Declined', icon: XCircle,      color: 'text-red-300 bg-red-900/40 border-red-700' },
};

export default function MembersPanel({ projectId, isOwner, ownerId }) {
  const [members, setMembers] = useState([]);
  const [owner, setOwner] = useState(null);
  const [showAdd, setShowAdd] = useState(false);
  const [adding, setAdding] = useState(false);
  const [removeTarget, setRemoveTarget] = useState(null);
  const [removing, setRemoving] = useState(false);

  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const searchTimer = useRef(null);
  const socket = useSocket();

  const fetchMembers = useCallback(async () => {
    try {
      const res = await memberAPI.getMembers(projectId);
      setMembers(res.data.members || []);
      setOwner(res.data.owner || null);
    } catch (_) {}
  }, [projectId]);

  useEffect(() => { fetchMembers(); }, [fetchMembers]);

  // ── Real-time: refresh when invite status changes ──
  useEffect(() => {
    if (!socket?.subscribe) return;
    const unsub = socket.subscribe('invite_status_changed', (data) => {
      if (data.projectId === projectId) {
        fetchMembers(); // Refresh member list instantly
      }
    });
    return unsub;
  }, [socket, projectId, fetchMembers]);

  // Debounced search
  useEffect(() => {
    if (!searchQuery.trim() || searchQuery.length < 2) {
      setSearchResults([]);
      return;
    }
    clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await api.get('/users/search', { params: { q: searchQuery } });
        setSearchResults(res.data.data || []);
      } catch (_) {
        setSearchResults([]);
      } finally {
        setSearching(false);
      }
    }, 400);
    return () => clearTimeout(searchTimer.current);
  }, [searchQuery]);

  const handleSelectUser = (user) => {
    setSelectedUser(user);
    setSearchQuery(user.userName);
    setSearchResults([]);
  };

  const handleClearSelected = () => {
    setSelectedUser(null);
    setSearchQuery('');
    setSearchResults([]);
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!selectedUser) {
      toast.error('Vui lòng chọn người dùng từ kết quả tìm kiếm');
      return;
    }
    setAdding(true);
    try {
      await memberAPI.addMember(projectId, { userId: selectedUser.userId });
      toast.success(`Đã thêm ${selectedUser.userName} vào dự án`);
      setShowAdd(false);
      handleClearSelected();
      fetchMembers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Thêm thất bại');
    } finally {
      setAdding(false);
    }
  };

  const handleRemove = async () => {
    setRemoving(true);
    try {
      await memberAPI.removeMember(projectId, removeTarget.UserID);
      toast.success('Đã xóa thành viên');
      setRemoveTarget(null);
      fetchMembers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Xóa thất bại');
    } finally {
      setRemoving(false);
    }
  };

  const allMembers = owner
    ? [{ ...owner, Role: 'owner', isOwner: true }, ...members]
    : members;

  return (
    <div className="space-y-4">
      {isOwner && (
        <div className="flex justify-end">
          <button onClick={() => setShowAdd(true)} className="btn-primary flex items-center gap-2">
            <UserPlus className="w-4 h-4" /> Thêm thành viên
          </button>
        </div>
      )}

      <div className="card divide-y divide-dark-400">
        {allMembers.length === 0 ? (
          <p className="text-center py-8 text-slate-500 text-sm">Chưa có thành viên</p>
        ) : allMembers.map((m) => {
          const inviteCfg = !m.isOwner ? INVITE_STATUS_CONFIG[m.InviteStatus] : null;
          const StatusIcon = inviteCfg?.icon;
          return (
          <div key={m.UserID} className={`flex items-center gap-3 px-4 py-3 animate-fade-in-up transition-all duration-200 hover:bg-dark-500/30`}>
              <Avatar name={m.UserName} size="sm" />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm font-medium text-white">{m.UserName}</span>
                  {m.isOwner && (
                    <span className="flex items-center gap-1 text-xs text-yellow-400 bg-yellow-900/30 border border-yellow-800 px-1.5 py-0.5 rounded-full">
                      <Crown className="w-3 h-3" /> Owner
                    </span>
                  )}
                  {/* ── Invite status badge ── */}
                  {inviteCfg && (
                    <span className={`flex items-center gap-1 text-xs px-1.5 py-0.5 rounded-full border ${inviteCfg.color}`}>
                      {StatusIcon && <StatusIcon className="w-3 h-3" />}
                      {inviteCfg.label}
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500">{m.Email}</p>
              </div>
              <div className="flex items-center gap-3">
                {m.JoinedAt && <span className="text-xs text-slate-500 hidden sm:block">{formatDate(m.JoinedAt)}</span>}
                {isOwner && !m.isOwner && (
                  <button onClick={() => setRemoveTarget(m)} className="p-1.5 text-slate-500 hover:text-red-400 hover:bg-red-900/20 rounded-lg transition-all duration-200 active:scale-90">
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Add member modal */}
      <Modal
        isOpen={showAdd}
        onClose={() => { setShowAdd(false); handleClearSelected(); }}
        title="Thêm thành viên"
        size="sm"
      >
        <form onSubmit={handleAdd} className="space-y-4">
          <div>
            <label className="label">Tìm kiếm người dùng</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input
                className="input-field pl-9 pr-9"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  if (selectedUser) setSelectedUser(null);
                }}
                placeholder="Nhập tên hoặc email..."
                autoComplete="off"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={handleClearSelected}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {(searching || searchResults.length > 0) && !selectedUser && searchQuery.length >= 2 && (
              <div className="mt-1 bg-dark-600 border border-dark-400 rounded-xl overflow-hidden shadow-lg animate-fade-in-down">
                {searching ? (
                  <p className="text-xs text-slate-500 px-3 py-2.5">Đang tìm kiếm...</p>
                ) : searchResults.length === 0 ? (
                  <p className="text-xs text-slate-500 px-3 py-2.5">Không tìm thấy người dùng</p>
                ) : (
                  searchResults.map(u => (
                    <button
                      key={u.userId}
                      type="button"
                      onClick={() => handleSelectUser(u)}
                      className="w-full flex items-center gap-3 px-3 py-2.5 hover:bg-dark-500 transition-all duration-200 text-left border-b border-dark-500 last:border-0"
                    >
                      <Avatar name={u.userName} size="sm" />
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-white truncate">{u.userName}</p>
                        <p className="text-xs text-slate-500 truncate">{u.email}</p>
                      </div>
                    </button>
                  ))
                )}
              </div>
            )}

            {selectedUser && (
              <div className="mt-2 flex items-center gap-2 bg-primary-900/30 border border-primary-700 rounded-lg px-3 py-2">
                <Avatar name={selectedUser.userName} size="sm" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white">{selectedUser.userName}</p>
                  <p className="text-xs text-slate-400">{selectedUser.email}</p>
                </div>
                <span className="text-xs text-primary-400 font-medium">✓ Đã chọn</span>
              </div>
            )}

            <p className="text-xs text-slate-500 mt-1.5">Tìm theo tên đăng nhập hoặc email (tối thiểu 2 ký tự)</p>
          </div>
          <div className="flex gap-3 justify-end">
            <button
              type="button"
              onClick={() => { setShowAdd(false); handleClearSelected(); }}
              className="btn-secondary"
            >
              Hủy
            </button>
            <button type="submit" disabled={adding || !selectedUser} className="btn-primary">
              {adding ? 'Đang thêm...' : 'Thêm'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!removeTarget}
        onClose={() => setRemoveTarget(null)}
        onConfirm={handleRemove}
        loading={removing}
        title="Xóa thành viên"
        message={`Xóa "${removeTarget?.UserName}" khỏi dự án?`}
        confirmText="Xóa"
      />
    </div>
  );
}
