import React, { useState } from 'react';
import { Shirt, Crown, Check, ArrowLeft } from 'lucide-react';
import { useGame } from '../context/GameContext';
import {
  WARDROBE_OPTIONS,
  COMPANION_CHARACTERS,
  normalizeCompanionCharacter,
  getCompanionMeta
} from '../data/subjectsAndServers';
import { ExplorerAvatar } from './ExplorerAvatar';
import { soundManager } from '../utils/sound';
import { getThemePalette } from '../utils/themePalettes';

type WardrobeCategory = 'outfit' | 'hat';

export const WardrobeView: React.FC = () => {
  const { profile, updateUserProfile, navigateTo } = useGame();
  const [activeCategory, setActiveCategory] = useState<WardrobeCategory>('outfit');
  const palette = getThemePalette(profile.theme);
  const activeCompanionId = normalizeCompanionCharacter(profile.characterGender);
  const activeCompanionMeta = getCompanionMeta(profile.characterGender);

  const categories: { id: WardrobeCategory; label: string; icon: React.ReactNode }[] = [
    { id: 'outfit', label: 'Trang phục', icon: <Shirt className="w-4 h-4" /> },
    { id: 'hat', label: 'Mũ & Nón', icon: <Crown className="w-4 h-4" /> }
  ];

  const items = WARDROBE_OPTIONS.filter((item) => item.category === activeCategory);

  const isEquipped = (itemId: string) => {
    return activeCategory === 'hat'
      ? profile.wardrobeHat === itemId
      : profile.wardrobeOutfit === itemId;
  };

  const handleEquip = async (itemId: string) => {
    soundManager.playCorrect();
    if (activeCategory === 'hat') {
      await updateUserProfile({ wardrobeHat: itemId });
    } else {
      await updateUserProfile({ wardrobeOutfit: itemId });
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 pb-16 space-y-6">
      <div className={`flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5 ${palette.card}`}>
        <div>
          <button
            onClick={() => navigateTo('home')}
            className={`inline-flex items-center gap-1.5 text-xs font-bold ${palette.linkText} mb-2 cursor-pointer`}
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Quay lại Trang chủ</span>
          </button>
          <h1 className={`font-display font-extrabold text-2xl sm:text-3xl flex items-center gap-2.5 ${palette.headingText}`}>
            <Shirt className={`w-7 h-7 ${palette.accentText}`} />
            <span>Tủ Quần Áo Thám Hiểm</span>
          </h1>
          <p className={`text-xs sm:text-sm ${palette.mutedText} mt-1`}>
            Thỏa sức phối trang phục và mũ nón cho nhân vật Toán học của bạn!
          </p>
        </div>

        {/* Companion Character Switch */}
        <div className={`flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl ${palette.subCard}`}>
          {COMPANION_CHARACTERS.map((char) => {
            const active = activeCompanionId === char.id;
            return (
              <button
                key={char.id}
                type="button"
                onClick={() => {
                  soundManager.playClick();
                  updateUserProfile({ characterGender: char.id });
                }}
                className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  active ? `${palette.navActive} shadow-sm` : palette.inactiveTab
                }`}
              >
                {char.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Two-Zone Dress-up Studio */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Stage: Clean Avatar Showcase (No 360 rotation bar or angle badge) */}
        <div
          className={`lg:col-span-5 relative overflow-hidden rounded-2xl border-2 ${palette.heroBorder} bg-gradient-to-br ${palette.heroBg} min-h-[380px] flex flex-col items-center justify-between p-5 text-white shadow-xl`}
        >
          <div className={`absolute inset-0 bg-gradient-to-t ${palette.heroOverlay} opacity-50 pointer-events-none`} />

          <div className="relative z-10 w-full flex items-center justify-between text-xs">
            <span className="font-bold px-3 py-1 rounded-lg bg-white/92 text-slate-900 shadow-xs">
              {profile.displayName}
            </span>
            <span className={`font-bold px-3 py-1 rounded-lg border ${palette.badgeBg} shadow-xs`}>
              Giao diện: {palette.label}
            </span>
          </div>

          <div className="relative z-10 my-4 w-full flex-1 flex flex-col items-center justify-center">
            <div className="relative flex flex-col items-center">
              <ExplorerAvatar
                gender={profile.characterGender}
                hat={profile.wardrobeHat}
                outfit={profile.wardrobeOutfit}
                accessory="none"
                hairColor={profile.wardrobeHairColor}
                size="xl"
                className="drop-shadow-xl"
              />
              <div className="relative -mt-3 w-40 h-5 rounded-[100%] bg-white/30 border border-white/50 shadow-inner pointer-events-none" />
            </div>
          </div>

          <div className="relative z-10 w-full text-center text-xs font-semibold text-white/90">
            {activeCompanionMeta.name}
          </div>
        </div>

        {/* Right Deck: Only Trang phục & Mũ & Nón */}
        <div className={`lg:col-span-7 rounded-2xl p-6 flex flex-col ${palette.card}`}>
          <div className={`grid grid-cols-2 gap-2 mb-6 p-1.5 rounded-xl ${palette.subCard}`}>
            {categories.map((cat) => {
              const active = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => {
                    soundManager.playClick();
                    setActiveCategory(cat.id);
                  }}
                  className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                    active ? palette.navActive : palette.inactiveTab
                  }`}
                >
                  {cat.icon}
                  <span>{cat.label}</span>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5 flex-1 content-start">
            {items.map((item) => {
              const selected = isEquipped(item.id);
              const previewHat = activeCategory === 'hat' ? item.id : 'none';
              const previewOutfit =
                activeCategory === 'outfit' ? item.id : profile.wardrobeOutfit;
              const previewViewBox =
                activeCategory === 'outfit' ? '32 112 136 96' : '30 2 140 138';

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleEquip(item.id)}
                  aria-label={item.name}
                  title={item.name}
                  className={`group relative rounded-2xl p-2.5 transition-all flex flex-col items-center cursor-pointer overflow-hidden ${
                    selected
                      ? `${palette.doneSubCard} ring-2 ring-amber-400 shadow-md`
                      : `${palette.subCard} hover:-translate-y-0.5 hover:shadow-md`
                  }`}
                >
                  {selected && (
                    <span
                      className="absolute top-2 right-2 z-10 w-6 h-6 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center shadow-sm"
                      aria-hidden="true"
                    >
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </span>
                  )}

                  <div
                    className="w-full h-28 sm:h-32 rounded-xl flex items-center justify-center overflow-hidden border border-black/5"
                    style={{
                      background: `radial-gradient(circle at 50% 42%, ${item.previewColor}28, ${item.previewColor}0D 72%)`
                    }}
                  >
                    <ExplorerAvatar
                      gender={profile.characterGender}
                      hat={previewHat}
                      outfit={previewOutfit}
                      accessory="none"
                      hairColor={profile.wardrobeHairColor}
                      size="full"
                      viewBox={previewViewBox}
                      className="p-1.5 transition-transform duration-200 group-hover:scale-105"
                    />
                  </div>

                  <span
                    className={`mt-2 w-full text-center font-display font-bold text-xs truncate px-1 ${palette.headingText}`}
                  >
                    {item.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
