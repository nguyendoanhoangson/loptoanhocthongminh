import React, { useState, useEffect } from 'react';
import {
  LogIn,
  UserPlus,
  KeyRound,
  Mail,
  Lock,
  User,
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff
} from 'lucide-react';
import { useGame } from '../context/GameContext';
import { auth } from '../firebase/config';
import { getThemePalette } from '../utils/themePalettes';

type AuthTab = 'login' | 'register' | 'reset';

export const AuthView: React.FC = () => {
  const {
    profile,
    authTab,
    loginWithGoogle,
    loginWithTwitter,
    loginWithFacebook,
    loginWithGithub,
    loginWithEmail,
    registerWithEmail,
    sendResetPassword,
    navigateTo
  } = useGame();

  const palette = getThemePalette(profile.theme);
  const [tab, setTab] = useState<AuthTab>(authTab);

  useEffect(() => {
    setTab(authTab);
  }, [authTab]);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const formatAuthError = (err: unknown): string => {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.includes('auth/invalid-credential') || msg.includes('auth/wrong-password')) {
      return 'Email hoặc mật khẩu không chính xác. Vui lòng kiểm tra lại.';
    }
    if (msg.includes('auth/user-not-found')) {
      return 'Không tìm thấy tài khoản với địa chỉ email này.';
    }
    if (msg.includes('auth/email-already-in-use')) {
      return 'Email này đã được đăng ký. Vui lòng chuyển sang tab Đăng nhập.';
    }
    if (msg.includes('auth/weak-password')) {
      return 'Mật khẩu cần có ít nhất 6 ký tự.';
    }
    if (msg.includes('auth/operation-not-allowed')) {
      return 'Phương thức đăng nhập này chưa được bật trong Firebase Console (Authentication -> Sign-in method). Bạn có thể bật tại Firebase Console hoặc dùng Google / Chế độ Khách.';
    }
    if (msg.includes('auth/account-exists-with-different-credential')) {
      return 'Email này đã được đăng ký bằng một nhà cung cấp khác. Hãy đăng nhập bằng phương thức bạn đã dùng trước đó.';
    }
    if (msg.includes('auth/popup-closed-by-user') || msg.includes('auth/cancelled-popup-request')) {
      return 'Cửa sổ đăng nhập đã bị đóng trước khi hoàn tất.';
    }
    if (msg.includes('auth/unauthorized-domain')) {
      return 'Tên miền hiện tại chưa được cấp quyền trong Firebase Console (Authentication -> Settings -> Authorized domains).';
    }
    return `Không thể xác thực: ${msg}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setErrorMsg(null);
    setSuccessMsg(null);
    setLoading(true);

    try {
      if (tab === 'login') {
        await loginWithEmail(email, password);
        navigateTo('welcome');
      } else if (tab === 'register') {
        if (!name.trim()) {
          setErrorMsg('Vui lòng nhập tên hiển thị của nhà thám hiểm.');
          setLoading(false);
          return;
        }
        await registerWithEmail(name, email, password);
        navigateTo('welcome');
      } else if (tab === 'reset') {
        await sendResetPassword(email);
        setSuccessMsg(
          'Đã gửi liên kết đặt lại mật khẩu tới email của bạn. Vui lòng kiểm tra hộp thư.'
        );
      }
    } catch (err) {
      if (auth.currentUser && tab !== 'reset') {
        navigateTo('welcome');
      } else {
        setErrorMsg(formatAuthError(err));
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSocialSignIn = async (provider: 'google' | 'twitter' | 'facebook' | 'github') => {
    if (loading) return;
    setErrorMsg(null);
    setSuccessMsg(null);
    setLoading(true);
    try {
      if (provider === 'google') await loginWithGoogle();
      else if (provider === 'twitter') await loginWithTwitter();
      else if (provider === 'facebook') await loginWithFacebook();
      else await loginWithGithub();
      navigateTo('welcome');
    } catch (err) {
      if (auth.currentUser) {
        navigateTo('welcome');
      } else {
        setErrorMsg(formatAuthError(err));
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-[calc(100vh-4rem)] flex items-center justify-center p-4 sm:p-6 overflow-hidden">
      <div className={`relative z-10 max-w-md w-full rounded-3xl shadow-2xl overflow-hidden ${palette.card}`}>
        <div className={`h-2 w-full bg-gradient-to-r ${palette.topStripe}`} />
        <div className="p-6 sm:p-8">
        <div className="mb-6">
          <h1 className="font-display font-extrabold text-2xl bg-gradient-to-r from-orange-500 via-rose-500 to-violet-500 bg-clip-text text-transparent mb-1">
            {tab === 'login' && 'Đăng nhập trạm thám hiểm'}
            {tab === 'register' && 'Đăng ký nhà thám hiểm mới'}
            {tab === 'reset' && 'Khôi phục mật khẩu'}
          </h1>
          <p className={`text-xs sm:text-sm ${palette.mutedText}`}>
            Đồng bộ tiến trình học tập, sao, huy hiệu và sổ tay lỗi sai trên đám mây.
          </p>
        </div>

        {/* Mode Switcher */}
        <div className={`grid grid-cols-3 gap-1.5 p-1.5 rounded-2xl ${palette.subCard} mb-6 text-xs font-bold`}>
          <button
            type="button"
            onClick={() => {
              setTab('login');
              setErrorMsg(null);
              setSuccessMsg(null);
            }}
            className={`py-2 rounded-xl transition-all cursor-pointer ${
              tab === 'login' ? palette.navActive : palette.inactiveTab
            }`}
          >
            Đăng nhập
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('register');
              setErrorMsg(null);
              setSuccessMsg(null);
            }}
            className={`py-2 rounded-xl transition-all cursor-pointer ${
              tab === 'register' ? palette.primaryBtn : palette.inactiveTab
            }`}
          >
            Đăng ký
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('reset');
              setErrorMsg(null);
              setSuccessMsg(null);
            }}
            className={`py-2 rounded-xl transition-all cursor-pointer ${
              tab === 'reset' ? palette.primaryBtn : palette.inactiveTab
            }`}
          >
            Quên MK
          </button>
        </div>

        {errorMsg && (
          <div className="mb-5 p-3.5 rounded-xl bg-rose-500/15 border border-rose-500/35 text-rose-500 text-xs flex items-start gap-2.5 leading-relaxed font-medium">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="mb-5 p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/35 text-emerald-500 text-xs flex items-start gap-2.5 leading-relaxed font-medium">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Social Sign-In Grid: Google, Twitter, Facebook, GitHub */}
        {tab !== 'reset' && (
          <div className="mb-5">
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={loading}
                onClick={() => handleSocialSignIn('google')}
                className="py-2.5 px-3 rounded-xl bg-white hover:bg-slate-50 text-slate-900 border border-slate-200 font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-sm transition-all disabled:opacity-50 cursor-pointer"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
                <span>Google</span>
              </button>

              <button
                type="button"
                disabled={loading}
                onClick={() => handleSocialSignIn('facebook')}
                className="py-2.5 px-3 rounded-xl bg-[#1877F2] hover:brightness-105 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-sm transition-all disabled:opacity-50 cursor-pointer"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.99 3.66 9.13 8.44 9.88v-6.99H7.9V12h2.54V9.8c0-2.5 1.49-3.89 3.78-3.89 1.09 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56V12h2.77l-.44 2.89h-2.33v6.99C18.34 21.13 22 16.99 22 12z" />
                </svg>
                <span>Facebook</span>
              </button>

              <button
                type="button"
                disabled={loading}
                onClick={() => handleSocialSignIn('twitter')}
                className="py-2.5 px-3 rounded-xl bg-sky-500 hover:brightness-105 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-sm transition-all disabled:opacity-50 cursor-pointer"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M22.46 6c-.77.35-1.6.58-2.46.69a4.3 4.3 0 0 0 1.88-2.38 8.59 8.59 0 0 1-2.72 1.04 4.28 4.28 0 0 0-7.29 3.9A12.14 12.14 0 0 1 3.1 4.9a4.28 4.28 0 0 0 1.32 5.71 4.25 4.25 0 0 1-1.94-.54v.05a4.28 4.28 0 0 0 3.43 4.2 4.3 4.3 0 0 1-1.93.07 4.28 4.28 0 0 0 4 2.97A8.59 8.59 0 0 1 2 19.54 12.12 12.12 0 0 0 8.56 21.5c7.88 0 12.2-6.53 12.2-12.2 0-.19 0-.37-.01-.56A8.72 8.72 0 0 0 22.46 6z" />
                </svg>
                <span>Twitter</span>
              </button>

              <button
                type="button"
                disabled={loading}
                onClick={() => handleSocialSignIn('github')}
                className="py-2.5 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white border border-slate-700 font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-sm transition-all disabled:opacity-50 cursor-pointer"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2C6.48 2 2 6.58 2 12.26c0 4.54 2.87 8.39 6.84 9.75.5.09.68-.22.68-.49 0-.24-.01-.89-.01-1.74-2.78.62-3.37-1.37-3.37-1.37-.45-1.18-1.11-1.5-1.11-1.5-.91-.64.07-.62.07-.62 1 .07 1.53 1.06 1.53 1.06.89 1.57 2.34 1.12 2.91.85.09-.66.35-1.12.63-1.38-2.22-.26-4.56-1.14-4.56-5.07 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.3.1-2.71 0 0 .84-.28 2.75 1.05A9.38 9.38 0 0 1 12 6.84c.85 0 1.71.12 2.5.35 1.91-1.33 2.75-1.05 2.75-1.05.55 1.41.2 2.45.1 2.71.64.72 1.03 1.63 1.03 2.75 0 3.94-2.34 4.8-4.57 5.06.36.32.68.94.68 1.9 0 1.37-.01 2.48-.01 2.82 0 .27.18.59.69.49A10.27 10.27 0 0 0 22 12.26C22 6.58 17.52 2 12 2z" />
                </svg>
                <span>GitHub</span>
              </button>
            </div>

            <div className="relative my-5 flex items-center justify-center">
              <div className="border-t border-current/15 w-full" />
              <span className={`px-3 text-[11px] font-semibold uppercase tracking-wider shrink-0 ${palette.mutedText}`}>
                hoặc nhập Gmail & mật khẩu
              </span>
              <div className="border-t border-current/15 w-full" />
            </div>
          </div>
        )}

        {/* Email Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {tab === 'register' && (
            <div>
              <label className={`block text-xs font-bold mb-1.5 ${palette.headingText}`}>
                Tên nhà thám hiểm
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-rose-500 absolute left-3.5 top-3" />
                <input
                  type="text"
                  required
                  maxLength={60}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ví dụ: Minh Khoa 7A1"
                  className={`w-full pl-10 pr-4 py-2.5 rounded-xl text-sm focus:outline-none ${palette.input}`}
                />
              </div>
            </div>
          )}

          <div>
            <label className={`block text-xs font-bold mb-1.5 ${palette.headingText}`}>
              Gmail / Địa chỉ Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-sky-500 absolute left-3.5 top-3" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="tenban@gmail.com"
                className={`w-full pl-10 pr-4 py-2.5 rounded-xl text-sm focus:outline-none ${palette.input}`}
              />
            </div>
          </div>

          {tab !== 'reset' && (
            <div>
              <label className={`block text-xs font-bold mb-1.5 ${palette.headingText}`}>
                Mật khẩu
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-violet-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Tối thiểu 6 ký tự"
                  className={`w-full pl-10 pr-11 py-2.5 rounded-xl text-sm focus:outline-none ${palette.input}`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Ẩn mật khẩu' : 'Xem mật khẩu'}
                  title={showPassword ? 'Ẩn mật khẩu' : 'Xem mật khẩu'}
                  className={`absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg ${palette.mutedText} hover:opacity-100 opacity-80 transition-opacity cursor-pointer`}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className={`w-full py-3 px-4 rounded-xl hover:brightness-105 font-bold text-sm flex items-center justify-center gap-2 transition-all disabled:opacity-50 cursor-pointer ${palette.primaryBtn}`}
          >
            {tab === 'login' && (
              <>
                <LogIn className="w-4 h-4" />
                <span>{loading ? 'Đang đăng nhập...' : 'Đăng nhập bằng Email'}</span>
              </>
            )}
            {tab === 'register' && (
              <>
                <UserPlus className="w-4 h-4" />
                <span>{loading ? 'Đang tạo tài khoản...' : 'Tạo tài khoản mới'}</span>
              </>
            )}
            {tab === 'reset' && (
              <>
                <KeyRound className="w-4 h-4" />
                <span>{loading ? 'Đang gửi...' : 'Gửi email đặt lại mật khẩu'}</span>
              </>
            )}
          </button>
        </form>
        </div>
      </div>
    </div>
  );
};
