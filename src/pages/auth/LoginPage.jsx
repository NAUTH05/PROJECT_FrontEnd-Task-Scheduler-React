import { CheckSquare, Eye, EyeOff, Lock, Mail, User } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function LoginPage() {
  const { login, loading } = useAuth();
  const navigate = useNavigate();
  // "identifier" holds whatever the user types (username OR email)
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);

  const isEmail = identifier.includes('@');

  const handleSubmit = async (e) => {
    e.preventDefault();
    // Auto-detect: send as email or userName based on input
    const credentials = isEmail
      ? { email: identifier, password }
      : { userName: identifier, password };
    const result = await login(credentials);
    if (result.success) {
      toast.success('Đăng nhập thành công!');
      navigate('/dashboard');
    } else {
      toast.error(result.message);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-hero flex items-center justify-center p-4">
      {/* Background decoration — floating blobs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary-600/10 rounded-full blur-3xl animate-float" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-cyan-600/10 rounded-full blur-3xl animate-float-delayed" />
      </div>

      <div className="w-full max-w-md relative">
        {/* Logo — subtle float animation */}
        <div className="flex flex-col items-center mb-8 animate-fade-in">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary-600 to-cyan-500 flex items-center justify-center shadow-glow-lg mb-4 transition-all duration-300 hover:shadow-glow-lg hover:scale-105">
            <CheckSquare className="w-7 h-7 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gradient">TaskScheduler</h1>
          <p className="text-slate-400 text-sm mt-1">Quản lý dự án & công việc hiệu quả</p>
        </div>

        {/* Card — fadeInUp */}
        <div className="card p-8 animate-fade-in-up stagger-2">
          <h2 className="text-xl font-semibold text-white mb-6">Đăng nhập</h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Username or Email */}
            <div className="animate-fade-in-up stagger-3">
              <label className="label">Tên đăng nhập hoặc Email</label>
              <div className="relative">
                {isEmail
                  ? <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-primary-400 transition-colors duration-200" />
                  : <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 transition-colors duration-200" />
                }
                <input
                  type="text"
                  className="input-field pl-10"
                  placeholder="Tên đăng nhập hoặc email@example.com"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  autoComplete="username"
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div className="animate-fade-in-up stagger-4">
              <label className="label">Mật khẩu</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  type={showPw ? 'text' : 'password'}
                  className="input-field pl-10 pr-10"
                  placeholder="Nhập mật khẩu..."
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPw(!showPw)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors duration-150"
                >
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="animate-fade-in-up stagger-5">
              <button type="submit" disabled={loading} className="btn-primary w-full py-2.5">
                {loading ? 'Đang đăng nhập...' : 'Đăng nhập'}
              </button>
            </div>
          </form>

          <p className="text-center text-slate-400 text-sm mt-6 animate-fade-in stagger-6">
            Chưa có tài khoản?{' '}
            <Link to="/register" className="text-primary-400 hover:text-primary-300 font-medium transition-colors duration-150">
              Đăng ký ngay
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
