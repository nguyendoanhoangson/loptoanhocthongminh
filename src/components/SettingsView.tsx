import React, { useState } from 'react';
import {
  Settings,
  SunMoon,
  Sun,
  Moon,
  Cpu,
  Volume2,
  Sparkles,
  Trash2,
  AlertTriangle,
  Check,
  LogOut,
  UserCheck
} from 'lucide-react';
import { useGame } from '../context/GameContext';
import { THEME_MODE_META, getThemePalette } from '../utils/themePalettes';
import { soundManager } from '../utils/sound';
import { AppThemeMode } from '../types/game';

export const SettingsView: React.FC = () => {
  const { profile, firebaseUser, isGuest, updateUserProfile, resetGuestProgress, logoutUser } = useGame();
  const [confirmReset, setConfirmReset] = useState(false);
  const palette = getThemePalette(profile.theme);

  const modeIcons: Record<AppThemeMode, React.ReactNode> = {
    light: <Sun className="w-4 h-4" />,
    dark: <Moon className="w-4 h-4" />,
    modern: <Cpu className="w-4 h-4" />
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 pb-16 space-y-6">
      <div className={`rounded-2xl p-5 ${palette.card}`}>
        <p className={`text-xs font-bold uppercase tracking-wider ${palette.accentText} mb-1`}>
          Tùy chỉnh trải nghiệm
        </p>
        <h1 className={`font-display font-extrabold text-2xl sm:text-3xl flex items-center gap-2.5 ${palette.headingText}`}>
          <Settings className={`w-7 h-7 ${palette.accentText}`} />
          <span>Cài đặt</span>
        </h1>
      </div>

      {/* Sound & Motion Preferences */}
      <div className={`rounded-2xl divide-y divide-current/10 ${palette.card}`}>
        {/* Sound Effects Toggle */}
        <div className="p-5 flex items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className={`w-10 h-10 rounded-xl ${palette.badgeBg} border flex items-center justify-center shrink-0`}>
              <Volume2 className="w-5 h-5" />
            </div>
            <div>
              <div className={`font-display font-bold text-sm ${palette.headingText}`}>
                Hiệu ứng âm thanh
              </div>
              <div className={`text-xs ${palette.mutedText} mt-0.5`}>
                Phát âm thanh phản hồi nhẹ khi trả lời đúng, sai hoặc hoàn thành màn chơi.
              </div>
            </div>
          </div>

          <button
            onClick={() => updateUserProfile({ soundEnabled: !profile.soundEnabled })}
            className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer transition-all shrink-0 ${
              profile.soundEnabled
                ? palette.primaryBtn
                : palette.inactiveTab
            }`}
          >
            {profile.soundEnabled ? 'Đang bật' : 'Đã tắt'}
          </button>
        </div>

        {/* Reduced Motion Toggle */}
        <div className="p-5 flex items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className={`w-10 h-10 rounded-xl ${palette.badgeBg} border flex items-center justify-center shrink-0`}>
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className={`font-display font-bold text-sm ${palette.headingText}`}>
                Giảm chuyển động
              </div>
              <div className={`text-xs ${palette.mutedText} mt-0.5`}>
                Hạn chế hiệu ứng pháo hoa và chuyển động trang để tập trung hoặc tiết kiệm pin.
              </div>
            </div>
          </div>

          <button
            onClick={() => updateUserProfile({ reducedMotion: !profile.reducedMotion })}
            className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer transition-all shrink-0 ${
              profile.reducedMotion
                ? palette.ctaBtn
                : palette.inactiveTab
            }`}
          >
            {profile.reducedMotion ? 'Đang bật' : 'Đang tắt'}
          </button>
        </div>
      </div>

      {/* Brightness / Theme Mode Card */}
      <div className={`rounded-2xl p-5 space-y-4 ${palette.card}`}>
        <div className="flex items-start gap-3.5">
          <div className={`w-10 h-10 rounded-xl ${palette.badgeBg} border flex items-center justify-center shrink-0`}>
            <SunMoon className="w-5 h-5" />
          </div>
          <div>
            <div className={`font-display font-bold text-base ${palette.headingText}`}>
              Độ sáng giao diện
            </div>
            <div className={`text-xs ${palette.mutedText} mt-0.5`}>
              Chọn chế độ Sáng, Tối hoặc Hiện đại để học Toán thoải mái nhất.
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {THEME_MODE_META.map((mode) => {
            const active = profile.theme === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                onClick={() => {
                  soundManager.playClick();
                  updateUserProfile({ theme: mode.id });
                }}
                className={`text-left rounded-2xl p-4 transition-all cursor-pointer flex flex-col justify-between gap-2 ${
                  active
                    ? `${palette.doneSubCard} ring-2 ring-cyan-400/70 shadow-md`
                    : `${palette.subCard}`
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className={`inline-flex items-center gap-2 font-display font-bold text-sm ${palette.headingText}`}>
                    {modeIcons[mode.id]}
                    <span>{mode.shortLabel}</span>
                  </span>
                  {active && (
                    <span className="w-5 h-5 rounded-full bg-emerald-500 text-white flex items-center justify-center">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </span>
                  )}
                </div>
                <p className={`text-xs ${palette.mutedText} leading-relaxed`}>
                  {mode.description}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Account & Logout */}
      <div className={`rounded-2xl p-5 ${palette.card}`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className={`w-10 h-10 rounded-xl ${palette.badgeBg} border flex items-center justify-center shrink-0`}>
              <UserCheck className="w-5 h-5" />
            </div>
            <div>
              <div className={`font-display font-bold text-sm ${palette.headingText}`}>
                Tài khoản
              </div>
              <div className={`text-xs ${palette.mutedText} mt-0.5`}>
                {firebaseUser
                  ? `Đang đăng nhập: ${firebaseUser.email || firebaseUser.displayName || profile.displayName}`
                  : 'Đang sử dụng Chế độ Khách. Đăng xuất để quay lại màn hình đăng nhập.'}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={logoutUser}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-600 text-white font-bold text-xs shadow-sm transition-colors cursor-pointer shrink-0 whitespace-nowrap"
          >
            <LogOut className="w-4 h-4" />
            <span>Đăng xuất</span>
          </button>
        </div>
      </div>

      {/* Guest Progress Reset */}
      {isGuest && (
        <div className={`rounded-2xl p-5 ${palette.card}`}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
              <div>
                <div className="font-display font-bold text-sm text-rose-500">
                  Đặt lại tiến trình Chế độ Khách
                </div>
                <div className={`text-xs ${palette.mutedText} mt-0.5`}>
                  Xóa toàn bộ kim cương, sao, huy hiệu và sổ tay lỗi sai lưu cục bộ trên trình duyệt này.
                </div>
              </div>
            </div>

            {!confirmReset ? (
              <button
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-500 font-bold text-xs cursor-pointer shrink-0"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Xóa tiến trình</span>
              </button>
            ) : (
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => {
                    resetGuestProgress();
                    setConfirmReset(false);
                  }}
                  className="px-3.5 py-2 rounded-xl bg-rose-500 text-white font-bold text-xs cursor-pointer"
                >
                  Xác nhận xóa
                </button>
                <button
                  onClick={() => setConfirmReset(false)}
                  className={`px-3.5 py-2 rounded-xl ${palette.subCard} text-xs font-semibold cursor-pointer`}
                >
                  Hủy
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
