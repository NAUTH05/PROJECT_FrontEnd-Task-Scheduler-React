import {
  ChevronRight,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  Save,
  Settings,
  Shield,
  User,
  X
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { authAPI } from '../../services/api';

const SECTIONS = [
  { id: 'account', label: 'Tài khoản', icon: User, description: 'Thay đổi tên và email' },
  { id: 'security', label: 'Bảo mật', icon: Shield, description: 'Đổi mật khẩu' },
];

// ─── Section: Account ─────────────────────────────────────────────────────────
function AccountSection({ user, onUpdate }) {
  const [form, setForm] = useState({ userName: user?.userName || '', email: user?.email || '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setForm({ userName: user?.userName || '', email: user?.email || '' });
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.userName.trim() || !form.email.trim()) {
      toast.error('Tên đăng nhập và email không được để trống');
      return;
    }
    setLoading(true);
    try {
      const res = await authAPI.updateProfile({ userName: form.userName, email: form.email });
      toast.success('Cập nhật thông tin thành công');
      onUpdate(res.data.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Cập nhật thất bại');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h2 className="text-xl font-semibold text-white mb-1">Tài khoản</h2>
        <p className="text-sm text-slate-400">Cập nhật tên hiển thị và địa chỉ email</p>
      </div>

      {/* Avatar preview */}
      <div className="flex items-center gap-4 p-4 bg-dark-600 rounded-xl border border-dark-400 transition-all duration-200 hover:border-dark-400/80">
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary-600 to-cyan-500 flex items-center justify-center text-xl font-bold text-white flex-shrink-0 transition-transform duration-200 hover:scale-105">
          {form.userName?.[0]?.toUpperCase() || '?'}
        </div>
        <div>
          <p className="font-semibold text-white">{form.userName || 'Chưa đặt tên'}</p>
          <p className="text-sm text-slate-400">{form.email}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="label">Tên đăng nhập</label>
          <div className="relative">
            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              className="input-field pl-10"
              value={form.userName}
              onChange={(e) => setForm({ ...form, userName: e.target.value })}
              placeholder="Tên đăng nhập..."
              required
            />
          </div>
        </div>
        <div>
          <label className="label">Email</label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              type="email"
              className="input-field pl-10"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="email@example.com"
              required
            />
          </div>
        </div>
        <div className="flex justify-end pt-2">
          <button type="submit" disabled={loading} className="btn-primary flex items-center gap-2">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            {loading ? 'Đang lưu...' : 'Lưu thay đổi'}
          </button>
        </div>
      </form>
    </div>
  );
}

// ─── Reusable PasswordInput (defined outside to keep stable reference) ────────
function PasswordInput({ label, value, onChange, show, onToggle, placeholder }) {
  return (
    <div>
      <label className="label">{label}</label>
      <div className="relative">
        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
        <input
          type={show ? 'text' : 'password'}
          className="input-field pl-10 pr-10"
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required
        />
        <button
          type="button"
          onClick={onToggle}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white transition-colors duration-150"
        >
          {show
            ? <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" /></svg>
            : <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
          }
        </button>
      </div>
    </div>
  );
}

// ─── Section: Security ────────────────────────────────────────────────────────
function SecuritySection() {
  const [form, setForm] = useState({ oldPassword: '', newPassword: '', confirmPassword: '' });
  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.newPassword !== form.confirmPassword) {
      toast.error('Mật khẩu mới không khớp');
      return;
    }
    if (form.newPassword.length < 6) {
      toast.error('Mật khẩu mới phải có ít nhất 6 ký tự');
      return;
    }
    setLoading(true);
    try {
      await authAPI.changePassword({ oldPassword: form.oldPassword, newPassword: form.newPassword });
      toast.success('Đổi mật khẩu thành công');
      setForm({ oldPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Đổi mật khẩu thất bại');
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h2 className="text-xl font-semibold text-white mb-1">Bảo mật</h2>
        <p className="text-sm text-slate-400">Đổi mật khẩu tài khoản của bạn</p>
      </div>

      <div className="p-4 bg-amber-900/20 border border-amber-700/50 rounded-xl flex items-start gap-3">
        <KeyRound className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-sm text-amber-300 font-medium">Lưu ý bảo mật</p>
          <p className="text-xs text-amber-400/80 mt-0.5">Mật khẩu phải có ít nhất 6 ký tự. Sau khi đổi, bạn cần đăng nhập lại nếu phiên hết hạn.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <PasswordInput
          label="Mật khẩu hiện tại"
          value={form.oldPassword}
          onChange={(e) => setForm({ ...form, oldPassword: e.target.value })}
          show={showOld}
          onToggle={() => setShowOld(!showOld)}
          placeholder="Nhập mật khẩu hiện tại..."
        />
        <PasswordInput
          label="Mật khẩu mới"
          value={form.newPassword}
          onChange={(e) => setForm({ ...form, newPassword: e.target.value })}
          show={showNew}
          onToggle={() => setShowNew(!showNew)}
          placeholder="Tối thiểu 6 ký tự..."
        />
        <div>
          <label className="label">Xác nhận mật khẩu mới</label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              type="password"
              className={`input-field pl-10 ${form.confirmPassword && form.confirmPassword !== form.newPassword ? 'border-red-500 focus:border-red-500' : ''}`}
              value={form.confirmPassword}
              onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
              placeholder="Nhập lại mật khẩu mới..."
            />
          </div>
          {form.confirmPassword && form.confirmPassword !== form.newPassword && (
            <p className="text-xs text-red-400 mt-1">Mật khẩu không khớp</p>
          )}
        </div>
        <div className="flex justify-end pt-2">
          <button type="submit" disabled={loading} className="btn-primary flex items-center gap-2">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Shield className="w-4 h-4" />}
            {loading ? 'Đang đổi...' : 'Đổi mật khẩu'}
          </button>
        </div>
      </form>
    </div>
  );
}

// ─── Main SettingsPanel ───────────────────────────────────────────────────────
export default function SettingsPanel({ isOpen, onClose }) {
  const { user, setUser } = useAuth();
  const [activeSection, setActiveSection] = useState('account');
  const overlayRef = useRef(null);

  useEffect(() => {
    if (isOpen) setActiveSection('account');
  }, [isOpen]);

  // ESC to close
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose(); };
    if (isOpen) document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleProfileUpdate = (updatedData) => {
    const updatedUser = { ...user, ...updatedData };
    localStorage.setItem('user', JSON.stringify(updatedUser));
    setUser(updatedUser);
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        ref={overlayRef}
        className="backdrop-notion"
        onClick={onClose}
      />

      {/* Panel — Notion style: wide, two-column */}
      <div className="relative w-full max-w-3xl bg-dark-800 border border-dark-400 rounded-2xl shadow-notion-lg flex overflow-hidden modal-notion"
        style={{ height: '580px' }}
      >
        {/* Left sidebar */}
        <div className="w-56 bg-dark-900 border-r border-dark-400 flex flex-col py-4 flex-shrink-0">
          {/* Header */}
          <div className="px-4 mb-4">
            <div className="flex items-center gap-2 text-slate-400">
              <Settings className="w-4 h-4" />
              <span className="text-xs font-semibold uppercase tracking-wider">Cài đặt</span>
            </div>
          </div>

          {/* User info mini */}
          <div className="px-3 mb-4">
            <div className="flex items-center gap-2.5 px-2 py-2 rounded-lg bg-dark-700 transition-all duration-200 hover:bg-dark-600">
              <div className="w-7 h-7 rounded-full bg-gradient-to-br from-primary-600 to-cyan-500 flex items-center justify-center text-xs font-bold text-white flex-shrink-0">
                {user?.userName?.[0]?.toUpperCase() || '?'}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-medium text-white truncate">{user?.userName}</p>
                <p className="text-[10px] text-slate-500 truncate">{user?.email}</p>
              </div>
            </div>
          </div>

          <div className="px-3 mb-2">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 px-2 mb-1">Tài khoản</p>
          </div>

          {/* Nav items */}
          <nav className="flex-1 px-3 space-y-0.5">
            {SECTIONS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActiveSection(id)}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-all duration-200 ease-notion text-left group ${
                  activeSection === id
                    ? 'bg-dark-600 text-white'
                    : 'text-slate-400 hover:text-white hover:bg-dark-700 hover:translate-x-[1px]'
                }`}
              >
                <Icon className="w-4 h-4 flex-shrink-0 transition-transform duration-150 group-hover:scale-110" />
                <span className="flex-1">{label}</span>
                {activeSection === id && <ChevronRight className="w-3.5 h-3.5 text-slate-500" />}
              </button>
            ))}
          </nav>
        </div>

        {/* Right content */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Top bar */}
          <div className="flex items-center justify-end px-6 py-3 border-b border-dark-400 flex-shrink-0">
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-dark-600 transition-all duration-150 active:scale-90"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Content area */}
          <div className="flex-1 overflow-y-auto px-8 py-6">
            {activeSection === 'account' && (
              <AccountSection user={user} onUpdate={handleProfileUpdate} />
            )}
            {activeSection === 'security' && (
              <SecuritySection />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
