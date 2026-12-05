import React, { useState } from 'react';
import {
  User,
  Save,
  CheckCircle2,
  LogOut,
  LogIn,
  Cloud,
  HardDrive,
  Shirt,
  Sparkles
} from 'lucide-react';
import { useGame } from '../context/GameContext';
import { getPlayerRank } from '../data/worlds';
import { ExplorerAvatar } from './ExplorerAvatar';
import { CompanionCharacterId } from '../types/game';
import {
  COMPANION_CHARACTERS,
  normalizeCompanionCharacter
} from '../data/subjectsAndServers';
import { getThemePalette } from '../utils/themePalettes';
import { DiamondIcon } from './DiamondIcon';

export const ProfileView: React.FC = () => {
  const {
    profile,
    levels,
    arcadeRuns,
    firebaseUser,
    isGuest,
    updateUserProfile,
    logoutUser,
    navigateTo
  } = useGame();
  const palette = getThemePalette(profile.theme);

  const [displayName, setDisplayName] = useState(profile.displayName);
  const [selectedCharacter, setSelectedCharacter] = useState<CompanionCharacterId>(
    normalizeCompanionCharacter(profile.characterGender)
  );
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const rank = getPlayerRank(profile.xp);
  const completedCount = Object.values(levels).filter((l) => l.completed).length;
  const levelStars = Object.values(levels).reduce((acc, l) => acc + l.stars, 0);
  const arcadeStars = arcadeRuns.reduce(
    (acc, r) => acc + (r.starsEarned ?? (r.won ? Math.max(1, Math.min(3, r.livesLeft)) : 0)),
    0
  );
  const totalStars = levelStars + arcadeStars;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedNotice(false);
    await updateUserProfile({
      displayName: displayName.trim() || 'Nhà Thám Hiểm Nhí',
      characterGender: selectedCharacter
    });
    setSaving(false);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 pb-16 space-y-6">
      <div className={`rounded-2xl p-5 ${palette.card}`}>
        <p className={`text-xs font-bold uppercase tracking-wider ${palette.accentText} mb-1`}>
          Thông tin nhà thám hiểm
        </p>
        <h1 className={`font-display font-extrabold text-2xl sm:text-3xl flex items-center gap-2.5 ${palette.headingText}`}>
          <User className={`w-7 h-7 ${palette.accentText}`} />
          <span>Hồ sơ cá nhân</span>
        </h1>
      </div>

      {/* Sync Mode Banner */}
      <div className={`p-4 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${palette.card}`}>
        <div className="flex items-center gap-3">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center ${
              isGuest ? 'bg-amber-500/20 text-amber-500' : 'bg-emerald-500/20 text-emerald-500'
            }`}
          >
            {isGuest ? <HardDrive className="w-5 h-5" /> : <Cloud className="w-5 h-5" />}
          </div>
          <div>
            <div className={`text-sm font-bold ${palette.headingText}`}>
              {isGuest ? 'Đang chơi ở Chế độ Khách (LocalStorage)' : 'Đã kết nối tài khoản Cloud Firestore'}
            </div>
            <div className={`text-xs ${palette.mutedText}`}>
              {isGuest
                ? 'Tiến trình được lưu trên trình duyệt này. Đăng nhập để đồng bộ giữa nhiều thiết bị.'
                : `Tài khoản: ${firebaseUser?.email || firebaseUser?.uid}`}
            </div>
          </div>
        </div>

        {isGuest ? (
          <button
            onClick={() => navigateTo('auth')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl ${palette.primaryBtn} hover:brightness-105 font-bold text-xs cursor-pointer shrink-0 whitespace-nowrap`}
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>Đăng nhập / Đồng bộ</span>
          </button>
        ) : (
          <button
            onClick={logoutUser}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-500 font-bold text-xs cursor-pointer shrink-0 whitespace-nowrap"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Đăng xuất</span>
          </button>
        )}
      </div>

      {/* Profile Editor Form */}
      <form
        onSubmit={handleSave}
        className={`rounded-2xl p-6 space-y-6 ${palette.card}`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-6 border-b border-current/10">
          <div className="flex items-center gap-4">
            <div className={`w-24 h-24 rounded-2xl ${palette.subCard} flex items-center justify-center shrink-0`}>
              <ExplorerAvatar
                gender={selectedCharacter}
                hat={profile.wardrobeHat}
                outfit={profile.wardrobeOutfit}
                accessory="none"
                hairColor={profile.wardrobeHairColor}
                size="lg"
              />
            </div>
            <div>
              <div className="text-base font-bold" style={{ color: rank.badgeColor }}>
                {rank.title}
              </div>
              <div className={`text-xs ${palette.mutedText} mt-0.5`}>
                Toán học (Mathquiz) · Giao diện: {palette.label}
              </div>
              <div className="text-xs font-mono-num text-sky-500 font-bold mt-1 flex items-center gap-1.5 flex-wrap">
                <span className="inline-flex items-center gap-1">
                  <span>{profile.xp.toLocaleString('vi-VN')}</span>
                  <DiamondIcon className="w-3.5 h-3.5" />
                </span>
                <span>· {completedCount} màn · {totalStars} ★</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigateTo('wardrobe')}
            className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl ${palette.ctaBtn} font-bold text-xs transition-all cursor-pointer shrink-0 whitespace-nowrap`}
          >
            <Shirt className="w-4 h-4" />
            <span>Mở Tủ Quần Áo</span>
          </button>
        </div>

        <div>
          <label className={`block text-xs font-bold ${palette.headingText} mb-2`}>
            Tên hiển thị của bạn
          </label>
          <input
            type="text"
            required
            maxLength={64}
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            className={`w-full max-w-md px-4 py-2.5 rounded-xl text-sm focus:outline-none ${palette.input}`}
          />
          {isGuest && (
            <p className="text-xs font-semibold text-rose-500 mt-1.5">
              (Hãy đăng nhập để có trải nghiệm tốt hơn!)
            </p>
          )}
        </div>

        <div>
          <label className={`block text-xs font-bold ${palette.headingText} mb-3`}>
            Nhân vật đồng hành
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            {COMPANION_CHARACTERS.map((item) => {
              const active = selectedCharacter === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedCharacter(item.id)}
                  className={`p-3 rounded-xl text-left flex items-center gap-2.5 transition-all cursor-pointer ${
                    active
                      ? `${palette.doneSubCard} ring-2 ${item.ringClass}`
                      : palette.subCard
                  }`}
                >
                  <ExplorerAvatar
                    gender={item.id}
                    hat={profile.wardrobeHat}
                    outfit={profile.wardrobeOutfit}
                    accessory="none"
                    hairColor={profile.wardrobeHairColor}
                    size="sm"
                    className="shrink-0"
                  />
                  <div className={`text-sm font-bold flex items-center gap-1 min-w-0 truncate ${palette.headingText}`}>
                    <span>{item.name}</span>
                    {active && <Sparkles className={`w-3.5 h-3.5 shrink-0 ${palette.accentText}`} />}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button
            type="submit"
            disabled={saving}
            className={`inline-flex items-center gap-2 px-6 py-3 rounded-xl ${palette.primaryBtn} hover:brightness-105 font-bold text-sm transition-all cursor-pointer`}
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Đang lưu...' : 'Lưu thay đổi'}</span>
          </button>

          {savedNotice && (
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-500">
              <CheckCircle2 className="w-4 h-4" />
              <span>Đã cập nhật hồ sơ!</span>
            </span>
          )}
        </div>
      </form>
    </div>
  );
};
