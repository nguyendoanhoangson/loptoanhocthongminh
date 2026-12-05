import React, { useId } from 'react';
import { CharacterGender, CompanionCharacterId } from '../types/game';
import { normalizeCompanionCharacter } from '../data/subjectsAndServers';

interface ExplorerAvatarProps {
  gender: CharacterGender;
  hat?: string;
  outfit?: string;
  accessory?: string;
  hairColor?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
  className?: string;
  viewBox?: string;
  rotationDeg?: number;
}

const HAIR_COLOR_MAP: Record<
  string,
  { main: string; dark: string; highlight: string; eye: string; eyeLight: string }
> = {
  dark: {
    main: '#3A3236',
    dark: '#241E22',
    highlight: '#5C5056',
    eye: '#4A2B1D',
    eyeLight: '#8C583E'
  },
  chestnut: {
    main: '#8A4B38',
    dark: '#613022',
    highlight: '#BD745B',
    eye: '#7C3F2C',
    eyeLight: '#D98B6C'
  },
  golden: {
    main: '#E69F34',
    dark: '#B87214',
    highlight: '#FFE08A',
    eye: '#0E7490',
    eyeLight: '#38BDF8'
  },
  ocean: {
    main: '#1B8ED1',
    dark: '#0E5D94',
    highlight: '#7DD3FC',
    eye: '#1D4ED8',
    eyeLight: '#60A5FA'
  },
  violet: {
    main: '#8B5CF6',
    dark: '#5B21B6',
    highlight: '#DDD6FE',
    eye: '#9333EA',
    eyeLight: '#F472B6'
  }
};

const OUTFIT_COLORS: Record<
  string,
  { main: string; shade: string; accent: string; scarf: string; skirtOrPants: string }
> = {
  explorer_teal: {
    main: '#2DD4BF',
    shade: '#0D9488',
    accent: '#FBBF24',
    scarf: '#FB7185',
    skirtOrPants: '#334155'
  },
  beach_shirt: {
    main: '#38BDF8',
    shade: '#0284C7',
    accent: '#FDE047',
    scarf: '#F97316',
    skirtOrPants: '#F59E0B'
  },
  ranger_green: {
    main: '#34D399',
    shade: '#059669',
    accent: '#FBBF24',
    scarf: '#F59E0B',
    skirtOrPants: '#57534E'
  },
  space_suit: {
    main: '#F8FAFC',
    shade: '#CBD5E1',
    accent: '#38BDF8',
    scarf: '#6366F1',
    skirtOrPants: '#4338CA'
  },
  scholar_cape: {
    main: '#A78BFA',
    shade: '#7C3AED',
    accent: '#FBBF24',
    scarf: '#EC4899',
    skirtOrPants: '#4C1D95'
  },
  hero_jacket: {
    main: '#FB7185',
    shade: '#E11D48',
    accent: '#FACC15',
    scarf: '#FBBF24',
    skirtOrPants: '#1E293B'
  }
};

const CHARACTER_LABELS: Record<CompanionCharacterId, string> = {
  pi: 'Nhân vật đồng hành Pi',
  robot: 'Nhân vật đồng hành Robot',
  mun: 'Nhân vật đồng hành Mun',
  beo: 'Nhân vật đồng hành Beo',
  nam: 'Nhân vật đồng hành Nam'
};

export const ExplorerAvatar: React.FC<ExplorerAvatarProps> = ({
  gender = 'pi',
  hat = 'none',
  outfit = 'explorer_teal',
  accessory = 'none',
  hairColor = 'dark',
  size = 'lg',
  className = '',
  viewBox = '0 0 200 220',
  rotationDeg = 0
}) => {
  const uid = useId().replace(/:/g, '');
  const companionId = normalizeCompanionCharacter(gender);
  const isRobot = companionId === 'robot';
  const isMun = companionId === 'mun';
  const isBeo = companionId === 'beo';
  const isPi = companionId === 'pi';
  const isNam = companionId === 'nam';

  const hair = HAIR_COLOR_MAP[hairColor] || HAIR_COLOR_MAP.dark;
  const cloth = OUTFIT_COLORS[outfit] || OUTFIT_COLORS.explorer_teal;
  const strokeInk = '#3D2B3D';

  const normalizedAngle = ((rotationDeg % 360) + 360) % 360;
  const rad = (normalizedAngle * Math.PI) / 180;
  const cosVal = Math.cos(rad);
  const sinVal = Math.sin(rad);
  const isBackView = cosVal < 0;
  const bodyScaleX = 0.72 + 0.28 * Math.abs(cosVal);
  const frontParallaxX = sinVal * 15;
  const backParallaxX = -sinVal * 15;

  const sizeClass =
    size === 'sm'
      ? 'w-10 h-10'
      : size === 'md'
      ? 'w-16 h-16'
      : size === 'lg'
      ? 'w-28 h-28'
      : size === 'full'
      ? 'w-full h-full'
      : 'w-48 h-48 sm:w-56 sm:h-56';

  const skinId = `skin_${uid}`;
  const robotShellId = `robot_${uid}`;
  const hairGradId = `hair_${uid}`;
  const clothGradId = `cloth_${uid}`;
  const eyeGradId = `eye_${uid}`;
  const blushId = `blush_${uid}`;
  const shadowId = `shadow_${uid}`;

  return (
    <svg
      viewBox={viewBox}
      className={`${sizeClass} select-none ${className}`}
      aria-label={CHARACTER_LABELS[companionId]}
    >
      <defs>
        <radialGradient id={skinId} cx="50%" cy="42%" r="58%">
          <stop offset="0%" stopColor="#FFF0E5" />
          <stop offset="72%" stopColor="#FFE0CC" />
          <stop offset="100%" stopColor="#F9C9AE" />
        </radialGradient>

        <linearGradient id={robotShellId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="70%" stopColor="#F8FAFC" />
          <stop offset="100%" stopColor="#E2E8F0" />
        </linearGradient>

        <linearGradient id={hairGradId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={hair.highlight} />
          <stop offset="45%" stopColor={hair.main} />
          <stop offset="100%" stopColor={hair.dark} />
        </linearGradient>

        <linearGradient id={clothGradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={cloth.main} />
          <stop offset="100%" stopColor={cloth.shade} />
        </linearGradient>

        <linearGradient id={eyeGradId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#1E1630" />
          <stop offset="55%" stopColor={hair.eye} />
          <stop offset="100%" stopColor={hair.eyeLight} />
        </linearGradient>

        <radialGradient id={blushId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FF7597" stopOpacity="0.58" />
          <stop offset="100%" stopColor="#FF7597" stopOpacity="0" />
        </radialGradient>

        <filter id={shadowId} x="-15%" y="-10%" width="130%" height="130%">
          <feDropShadow dx="0" dy="3" stdDeviation="3" floodColor="#2E1A47" floodOpacity="0.16" />
        </filter>
      </defs>

      {/* Soft ground shadow */}
      <ellipse
        cx="100"
        cy="206"
        rx={(isBeo ? 48 : 42) * bodyScaleX}
        ry="8"
        fill="#1E1B4B"
        fillOpacity="0.14"
      />

      <g transform={`translate(100, 0) scale(${bodyScaleX}, 1) translate(-100, 0)`}>
        {/* Back View Hand Accessories */}
        {isBackView && accessory !== 'none' && accessory !== 'rocket_pack' && accessory !== 'cool_glasses' && (
          <g transform={`translate(${backParallaxX * 0.45}, 0) translate(200, 0) scale(-1, 1)`}>
            {accessory === 'magnifier' && (
              <g filter={`url(#${shadowId})`}>
                <line x1="142" y1="157" x2="159" y2="140" stroke="#92400E" strokeWidth="4.5" strokeLinecap="round" />
                <circle cx="166" cy="132" r="12.5" fill="#E0F2FE" fillOpacity="0.82" stroke="#F59E0B" strokeWidth="3" />
              </g>
            )}
            {accessory === 'compass' && (
              <g filter={`url(#${shadowId})`}>
                <circle cx="154" cy="151" r="12" fill="#FBBF24" stroke={strokeInk} strokeWidth="1.8" />
                <circle cx="154" cy="151" r="8.5" fill="#92400E" fillOpacity="0.18" />
              </g>
            )}
            {accessory === 'star_wand' && (
              <g filter={`url(#${shadowId})`}>
                <line x1="142" y1="160" x2="165" y2="122" stroke="#A855F7" strokeWidth="4" strokeLinecap="round" />
                <polygon
                  points="168,106 171.5,114.5 180.5,114.5 173,120 176,128.5 168,123.5 160,128.5 163,120 155.5,114.5 164.5,114.5"
                  fill="#FDE047"
                  stroke={strokeInk}
                  strokeWidth="1.5"
                />
              </g>
            )}
          </g>
        )}

        {/* Rocket jetpack behind shoulders (Front View) */}
        {!isBackView && accessory === 'rocket_pack' && (
          <g filter={`url(#${shadowId})`} transform={`translate(${-frontParallaxX * 0.55}, 0)`}>
            <rect x="48" y="128" width="16" height="42" rx="8" fill="#FB7185" stroke={strokeInk} strokeWidth="1.8" />
            <rect x="136" y="128" width="16" height="42" rx="8" fill="#FB7185" stroke={strokeInk} strokeWidth="1.8" />
            <rect x="51" y="135" width="10" height="6" rx="3" fill="#FDE047" />
            <rect x="139" y="135" width="10" height="6" rx="3" fill="#FDE047" />
            <path d="M50 170 Q56 188 62 170 Z" fill="#FBBF24" />
            <path d="M138 170 Q144 188 150 170 Z" fill="#FBBF24" />
          </g>
        )}

        {/* Mun's signature long hair & high side ponytail behind shoulders */}
        {isMun && (
          <g>
            {/* Flowing long hair behind head/shoulders */}
            <path
              d="M55 72 C46 100, 44 126, 56 136 C64 139, 72 132, 74 122 L126 122 C128 132, 136 139, 144 136 C156 126, 154 100, 145 72 Z"
              fill={hair.dark}
              stroke={strokeInk}
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            {/* High side ponytail on viewer's right (Mun's left side) */}
            <g>
              <path
                d="M138 62 C156 58, 166 78, 162 104 C160 116, 154 124, 148 122 C148 106, 148 86, 136 74 Z"
                fill={`url(#${hairGradId})`}
                stroke={strokeInk}
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
              <path
                d="M150 74 Q157 90 154 112"
                fill="none"
                stroke={hair.highlight}
                strokeOpacity="0.45"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              {/* Cute pink hair tie */}
              <circle cx="139" cy="65" r="5" fill="#F472B6" stroke={strokeInk} strokeWidth="1.4" />
            </g>
          </g>
        )}

        {/* Scholar cape back layer */}
        {!isBackView && outfit === 'scholar_cape' && (
          <path
            d="M66 132 L46 184 Q100 194 154 184 L134 132 Z"
            fill="#6D28D9"
            stroke={strokeInk}
            strokeWidth="1.8"
          />
        )}

        {/* Legs & Footwear */}
        <g>
          {isRobot ? (
            <>
              {/* Khaki shorts + sleek white robot legs & sneakers */}
              <rect x="76" y="164" width="20" height="16" rx="4" fill="#B8A99A" stroke={strokeInk} strokeWidth="1.7" />
              <rect x="104" y="164" width="20" height="16" rx="4" fill="#B8A99A" stroke={strokeInk} strokeWidth="1.7" />
              <rect x="79" y="177" width="13" height="14" rx="4" fill="#FFFFFF" stroke={strokeInk} strokeWidth="1.6" />
              <rect x="108" y="177" width="13" height="14" rx="4" fill="#FFFFFF" stroke={strokeInk} strokeWidth="1.6" />
              <path d="M72 190 C72 185, 95 185, 95 194 L95 199 C95 201, 72 201, 72 197 Z" fill="#FFFFFF" stroke={strokeInk} strokeWidth="1.8" />
              <path d="M105 190 C105 185, 128 185, 128 197 C128 201, 105 201, 105 199 Z" fill="#FFFFFF" stroke={strokeInk} strokeWidth="1.8" />
            </>
          ) : isMun ? (
            <>
              {/* Khaki shorts + legs + bright orange sneakers */}
              <rect x="77" y="164" width="19" height="14" rx="4" fill="#B8A38F" stroke={strokeInk} strokeWidth="1.6" />
              <rect x="104" y="164" width="19" height="14" rx="4" fill="#B8A38F" stroke={strokeInk} strokeWidth="1.6" />
              <rect x="80" y="176" width="12" height="16" rx="5" fill={`url(#${skinId})`} stroke={strokeInk} strokeWidth="1.5" />
              <rect x="108" y="176" width="12" height="16" rx="5" fill={`url(#${skinId})`} stroke={strokeInk} strokeWidth="1.5" />
              <path d="M74 190 C74 185, 94 185, 94 193 L94 198 C94 201, 74 201, 74 196 Z" fill="#EA580C" stroke={strokeInk} strokeWidth="1.8" />
              <path d="M106 190 C106 185, 126 185, 126 196 C126 201, 106 201, 106 198 Z" fill="#EA580C" stroke={strokeInk} strokeWidth="1.8" />
              <rect x="75" y="196" width="18" height="3.5" rx="1.7" fill="#FFFFFF" />
              <rect x="107" y="196" width="18" height="3.5" rx="1.7" fill="#FFFFFF" />
            </>
          ) : isBeo ? (
            <>
              {/* Navy shorts + legs + red/white/blue sneakers */}
              <rect x="73" y="163" width="23" height="17" rx="5" fill="#1E3A5F" stroke={strokeInk} strokeWidth="1.8" />
              <rect x="104" y="163" width="23" height="17" rx="5" fill="#1E3A5F" stroke={strokeInk} strokeWidth="1.8" />
              <rect x="77" y="178" width="15" height="13" rx="5" fill={`url(#${skinId})`} stroke={strokeInk} strokeWidth="1.6" />
              <rect x="108" y="178" width="15" height="13" rx="5" fill={`url(#${skinId})`} stroke={strokeInk} strokeWidth="1.6" />
              <path d="M70 189 C70 184, 95 184, 95 193 L95 199 C95 201, 70 201, 70 197 Z" fill="#E11D48" stroke={strokeInk} strokeWidth="1.8" />
              <path d="M105 189 C105 184, 130 184, 130 197 C130 201, 105 201, 105 199 Z" fill="#E11D48" stroke={strokeInk} strokeWidth="1.8" />
              <rect x="72" y="195" width="22" height="4" rx="2" fill="#FFFFFF" />
              <rect x="106" y="195" width="22" height="4" rx="2" fill="#FFFFFF" />
            </>
          ) : isNam ? (
            <>
              {/* Dark slate sporty shorts + amber-white sneakers */}
              <rect x="76" y="164" width="20" height="16" rx="4" fill="#475569" stroke={strokeInk} strokeWidth="1.7" />
              <rect x="104" y="164" width="20" height="16" rx="4" fill="#475569" stroke={strokeInk} strokeWidth="1.7" />
              <rect x="79" y="178" width="13" height="14" rx="5" fill={`url(#${skinId})`} stroke={strokeInk} strokeWidth="1.5" />
              <rect x="108" y="178" width="13" height="14" rx="5" fill={`url(#${skinId})`} stroke={strokeInk} strokeWidth="1.5" />
              <path d="M72 190 C72 185, 95 185, 95 193 L95 199 C95 201, 72 201, 72 197 Z" fill="#F59E0B" stroke={strokeInk} strokeWidth="1.8" />
              <path d="M105 190 C105 185, 128 185, 128 197 C128 201, 105 201, 105 199 Z" fill="#F59E0B" stroke={strokeInk} strokeWidth="1.8" />
              <rect x="73" y="196" width="21" height="4" rx="2" fill="#FFFFFF" />
              <rect x="106" y="196" width="21" height="4" rx="2" fill="#FFFFFF" />
            </>
          ) : (
            <>
              {/* Pi's dark navy cuffed pants + sneakers */}
              <rect x="77" y="165" width="17" height="25" rx="6" fill="#1E3A5F" stroke={strokeInk} strokeWidth="1.8" />
              <rect x="106" y="165" width="17" height="25" rx="6" fill="#1E3A5F" stroke={strokeInk} strokeWidth="1.8" />
              <path d="M72 189 C72 184, 95 184, 95 193 L95 199 C95 201, 72 201, 72 197 Z" fill="#1E293B" stroke={strokeInk} strokeWidth="1.8" />
              <path d="M105 189 C105 184, 128 184, 128 197 C128 201, 105 201, 105 199 Z" fill="#1E293B" stroke={strokeInk} strokeWidth="1.8" />
              <rect x="73" y="196" width="21" height="4" rx="2" fill="#FFFFFF" />
              <rect x="106" y="196" width="21" height="4" rx="2" fill="#FFFFFF" />
            </>
          )}
        </g>

        {/* Arms */}
        <g>
          {isRobot ? (
            <>
              {/* White articulated robot arms */}
              <path
                d="M72 132 C55 138, 51 154, 58 160 C63 164, 71 154, 75 144"
                fill={`url(#${robotShellId})`}
                stroke={strokeInk}
                strokeWidth="1.8"
                strokeLinecap="round"
              />
              <circle cx="58" cy="159" r="6" fill="#FFFFFF" stroke={strokeInk} strokeWidth="1.6" />
              <path
                d="M128 132 C145 138, 149 154, 142 160 C137 164, 129 154, 125 144"
                fill={`url(#${robotShellId})`}
                stroke={strokeInk}
                strokeWidth="1.8"
                strokeLinecap="round"
              />
              <circle cx="142" cy="159" r="6" fill="#FFFFFF" stroke={strokeInk} strokeWidth="1.6" />
            </>
          ) : isBeo ? (
            <>
              {/* Beo's wider arms */}
              <path
                d="M66 132 C50 139, 46 155, 53 161 C58 165, 67 154, 70 144"
                fill={`url(#${clothGradId})`}
                stroke={strokeInk}
                strokeWidth="1.8"
                strokeLinecap="round"
              />
              <circle cx="52" cy="160" r="6.5" fill={`url(#${skinId})`} stroke={strokeInk} strokeWidth="1.6" />
              <path
                d="M134 132 C150 139, 154 155, 147 161 C142 165, 133 154, 130 144"
                fill={`url(#${clothGradId})`}
                stroke={strokeInk}
                strokeWidth="1.8"
                strokeLinecap="round"
              />
              <circle cx="148" cy="160" r="6.5" fill={`url(#${skinId})`} stroke={strokeInk} strokeWidth="1.6" />
            </>
          ) : (
            <>
              <path
                d="M72 132 C56 138, 52 154, 59 160 C64 164, 72 154, 75 144"
                fill={`url(#${clothGradId})`}
                stroke={strokeInk}
                strokeWidth="1.8"
                strokeLinecap="round"
              />
              <circle cx="58" cy="159" r="6" fill={`url(#${skinId})`} stroke={strokeInk} strokeWidth="1.6" />
              <path
                d="M128 132 C144 138, 148 154, 141 160 C136 164, 128 154, 125 144"
                fill={`url(#${clothGradId})`}
                stroke={strokeInk}
                strokeWidth="1.8"
                strokeLinecap="round"
              />
              <circle cx="142" cy="159" r="6" fill={`url(#${skinId})`} stroke={strokeInk} strokeWidth="1.6" />
            </>
          )}
        </g>

        {/* Torso / Outfit Body */}
        <g filter={`url(#${shadowId})`}>
          {isBeo ? (
            <>
              {/* Beo's rounder chubby torso */}
              <path
                d="M66 128 C66 123, 134 123, 134 128 C140 148, 139 165, 134 168 L66 168 C61 165, 60 148, 66 128 Z"
                fill={`url(#${clothGradId})`}
                stroke={strokeInk}
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
              <line x1="100" y1="134" x2="100" y2="167" stroke="#FFFFFF" strokeOpacity="0.6" strokeWidth="1.6" />
              <circle cx="100" cy="143" r="1.8" fill="#FFFFFF" />
              <circle cx="100" cy="153" r="1.8" fill="#FFFFFF" />
            </>
          ) : isMun ? (
            <>
              <path
                d="M75 127 C75 124, 125 124, 125 127 L129 166 C129 170, 71 170, 71 166 Z"
                fill={`url(#${clothGradId})`}
                stroke={strokeInk}
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
              <rect x="72" y="149" width="56" height="5.5" rx="2.75" fill={cloth.scarf} stroke={strokeInk} strokeWidth="1.3" />
              <circle cx="100" cy="151.7" r="3.6" fill={cloth.accent} stroke={strokeInk} strokeWidth="1.2" />
            </>
          ) : (
            <>
              <path
                d="M72 127 C72 124, 128 124, 128 127 L131 166 C131 170, 69 170, 69 166 Z"
                fill={`url(#${clothGradId})`}
                stroke={strokeInk}
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
              <line x1="100" y1="134" x2="100" y2="168" stroke="#FFFFFF" strokeOpacity="0.65" strokeWidth="1.8" />
              <rect x="75" y="152" width="16" height="10" rx="3" fill={cloth.shade} stroke={strokeInk} strokeWidth="1.3" />
              <rect x="109" y="152" width="16" height="10" rx="3" fill={cloth.shade} stroke={strokeInk} strokeWidth="1.3" />
            </>
          )}

          {isBackView ? (
            <>
              <path
                d="M84 125 Q100 131 116 125 L112 133 Q100 137 88 133 Z"
                fill="#FFFFFF"
                stroke={strokeInk}
                strokeWidth="1.5"
              />
              {outfit === 'scholar_cape' && (
                <g transform={`translate(${backParallaxX * 0.45}, 0)`}>
                  <path
                    d="M68 128 L44 185 Q100 196 156 185 L132 128 Q100 136 68 128 Z"
                    fill="#7C3AED"
                    stroke={strokeInk}
                    strokeWidth="1.8"
                  />
                  <polygon
                    points="100,148 103,155 110.5,155 104.5,159.5 106.8,167 100,162.5 93.2,167 95.5,159.5 89.5,155 97,155"
                    fill="#FDE047"
                    stroke={strokeInk}
                    strokeWidth="1.2"
                  />
                </g>
              )}
              {accessory === 'rocket_pack' && (
                <g transform={`translate(${backParallaxX * 0.5}, 0)`}>
                  <path d="M77 127 L83 137 M123 127 L117 137" stroke="#334155" strokeWidth="4" strokeLinecap="round" />
                  <rect x="77" y="133" width="18" height="40" rx="8" fill="#FB7185" stroke={strokeInk} strokeWidth="1.8" />
                  <rect x="105" y="133" width="18" height="40" rx="8" fill="#FB7185" stroke={strokeInk} strokeWidth="1.8" />
                  <rect x="81" y="140" width="10" height="6" rx="3" fill="#FDE047" />
                  <rect x="109" y="140" width="10" height="6" rx="3" fill="#FDE047" />
                  <path d="M80 173 Q86 190 92 173 Z" fill="#FBBF24" />
                  <path d="M108 173 Q114 190 120 173 Z" fill="#FBBF24" />
                </g>
              )}
            </>
          ) : (
            <g transform={`translate(${frontParallaxX * 0.38}, 0)`}>
              {/* Collar */}
              <path
                d="M84 125 Q100 137 116 125 L112 135 Q100 140 88 135 Z"
                fill="#FFFFFF"
                stroke={strokeInk}
                strokeWidth="1.5"
              />
              {!isRobot && (
                <path
                  d="M88 127 Q100 135 112 127 L107 136 L100 132 L93 136 Z"
                  fill={cloth.scarf}
                  stroke={strokeInk}
                  strokeWidth="1.2"
                />
              )}
              {isRobot && (
                /* Cute sleeping-penguin-inspired badge on Robot's shirt */
                <g>
                  <circle cx="100" cy="150" r="8.5" fill="#EFF6FF" stroke="#3B82F6" strokeWidth="1.3" />
                  <ellipse cx="100" cy="151" rx="4.5" ry="5.5" fill="#1D4ED8" />
                  <ellipse cx="100" cy="152" rx="2.8" ry="3.6" fill="#FFFFFF" />
                  <circle cx="100" cy="147.5" r="1.4" fill="#FBBF24" />
                </g>
              )}
              {!isRobot && outfit === 'beach_shirt' && (
                <g>
                  <path d="M76 144 Q88 139 100 144 T124 144" fill="none" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
                  <path d="M74 157 Q87 152 100 157 T126 157" fill="none" stroke="#FDE047" strokeWidth="1.8" strokeLinecap="round" />
                </g>
              )}
              {!isRobot && outfit === 'space_suit' && (
                <g>
                  <rect x="88" y="138" width="24" height="10" rx="3" fill="#38BDF8" stroke={strokeInk} strokeWidth="1.4" />
                  <circle cx="94" cy="143" r="2" fill="#FDE047" />
                  <circle cx="101" cy="143" r="2" fill="#FB7185" />
                  <rect x="106" y="141" width="4" height="4" rx="1" fill="#FFFFFF" />
                </g>
              )}
              {!isRobot && outfit === 'scholar_cape' && (
                <polygon
                  points="85,138 86.5,141.5 90,141.5 87.2,143.8 88.2,147 85,145 81.8,147 82.8,143.8 80,141.5 83.5,141.5"
                  fill="#FDE047"
                  stroke={strokeInk}
                  strokeWidth="1"
                />
              )}
              {!isRobot && outfit === 'hero_jacket' && (
                <g>
                  <polygon
                    points="85,137 86.5,141 90.5,141 87.2,143.5 88.5,147.5 85,145 81.5,147.5 82.8,143.5 79.5,141 83.5,141"
                    fill="#FDE047"
                    stroke={strokeInk}
                    strokeWidth="1.1"
                  />
                  <line x1="72" y1="160" x2="128" y2="160" stroke="#FDE047" strokeWidth="2.2" />
                </g>
              )}
            </g>
          )}
        </g>

        {/* Neck */}
        <rect
          x="93"
          y="116"
          width="14"
          height="13"
          rx="6"
          fill={isRobot ? '#E2E8F0' : `url(#${skinId})`}
        />

        {/* Ears (Robot ear pods vs Human ears) */}
        {isRobot ? (
          <g>
            <rect x="44" y="71" width="11" height="24" rx="5" fill="#FFFFFF" stroke={strokeInk} strokeWidth="1.8" />
            <rect x="145" y="71" width="11" height="24" rx="5" fill="#FFFFFF" stroke={strokeInk} strokeWidth="1.8" />
            <line x1="47" y1="77" x2="52" y2="77" stroke="#94A3B8" strokeWidth="1.6" strokeLinecap="round" />
            <line x1="148" y1="77" x2="153" y2="77" stroke="#94A3B8" strokeWidth="1.6" strokeLinecap="round" />
          </g>
        ) : (
          <g>
            <ellipse cx={isBeo ? 52 : 56} cy="88" rx="6.5" ry="8.5" fill="#F9C9AE" stroke={strokeInk} strokeWidth="1.7" />
            <ellipse cx={isBeo ? 148 : 144} cy="88" rx="6.5" ry="8.5" fill="#F9C9AE" stroke={strokeInk} strokeWidth="1.7" />
            <path d={`M${isBeo ? 51 : 55} 85 Q${isBeo ? 54 : 58} 88 ${isBeo ? 51 : 55} 91`} fill="none" stroke="#E09F87" strokeWidth="1.4" strokeLinecap="round" />
            <path d={`M${isBeo ? 149 : 145} 85 Q${isBeo ? 146 : 142} 88 ${isBeo ? 149 : 145} 91`} fill="none" stroke="#E09F87" strokeWidth="1.4" strokeLinecap="round" />
          </g>
        )}

        {/* Head & Face */}
        {isRobot ? (
          <g>
            {/* Cute Chibi White Robot Head */}
            <path
              d="M52 80 C52 44, 72 34, 100 34 C128 34, 148 44, 148 80 C148 106, 128 120, 100 120 C72 120, 52 106, 52 80 Z"
              fill={`url(#${robotShellId})`}
              stroke={strokeInk}
              strokeWidth="2"
              filter={`url(#${shadowId})`}
            />
            {isBackView ? (
              <g transform={`translate(${backParallaxX * 0.4}, 0)`}>
                <rect x="82" y="64" width="36" height="22" rx="6" fill="#E2E8F0" stroke={strokeInk} strokeWidth="1.4" />
                <circle cx="92" cy="75" r="3" fill="#10B981" />
                <circle cx="108" cy="75" r="3" fill="#38BDF8" />
              </g>
            ) : (
              <g transform={`translate(${frontParallaxX * 0.5}, 0)`}>
                {/* Forehead vertical seams & side horizontal seams */}
                <line x1="82" y1="36" x2="82" y2="66" stroke="#64748B" strokeWidth="1.4" strokeLinecap="round" />
                <line x1="118" y1="36" x2="118" y2="66" stroke="#64748B" strokeWidth="1.4" strokeLinecap="round" />
                <line x1="53" y1="80" x2="72" y2="80" stroke="#64748B" strokeWidth="1.3" />
                <line x1="128" y1="80" x2="147" y2="80" stroke="#64748B" strokeWidth="1.3" />

                {/* Big Oval Black Robot Eyes */}
                <ellipse cx="81" cy="80" rx="7.2" ry="10.5" fill="#18181B" />
                <ellipse cx="119" cy="80" rx="7.2" ry="10.5" fill="#18181B" />
                <circle cx="78.5" cy="75.5" r="2.6" fill="#FFFFFF" />
                <circle cx="116.5" cy="75.5" r="2.6" fill="#FFFFFF" />

                {/* Happy Open Mouth */}
                <path
                  d="M89 96 Q100 94 111 96 Q110 109 100 109 Q90 109 89 96 Z"
                  fill="#18181B"
                  stroke={strokeInk}
                  strokeWidth="1.4"
                  strokeLinejoin="round"
                />
                <path d="M94 104 Q100 100 106 104 Q100 108 94 104 Z" fill="#FB7185" />
              </g>
            )}
          </g>
        ) : isBackView ? (
          <g>
            <path
              d="M55 82 C55 46, 75 35, 100 35 C125 35, 145 46, 145 82 C145 106, 128 121, 100 121 C72 121, 55 106, 55 82 Z"
              fill={`url(#${hairGradId})`}
              stroke={strokeInk}
              strokeWidth="1.9"
              filter={`url(#${shadowId})`}
            />
            <g transform={`translate(${backParallaxX * 0.45}, 0)`}>
              <path d="M72 52 Q100 45 128 52" fill="none" stroke="#FFFFFF" strokeOpacity="0.4" strokeWidth="3.2" strokeLinecap="round" />
            </g>
          </g>
        ) : (
          <>
            {/* Human Head Silhouette (Beo slightly rounder cheeks) */}
            <path
              d={
                isBeo
                  ? 'M52 82 C52 50, 73 39, 100 39 C127 39, 148 50, 148 82 C148 110, 128 124, 100 124 C72 124, 52 110, 52 82 Z'
                  : 'M57 82 C57 52, 75 40, 100 40 C125 40, 143 52, 143 82 C143 106, 125 123, 100 123 C75 123, 57 106, 57 82 Z'
              }
              fill={`url(#${skinId})`}
              stroke={strokeInk}
              strokeWidth="1.9"
              filter={`url(#${shadowId})`}
            />

            <g transform={`translate(${frontParallaxX * 0.55}, 0)`}>
              {/* Rosy Cheeks */}
              <ellipse cx={isBeo ? 68 : 70} cy="96" rx="10" ry="6" fill={`url(#${blushId})`} />
              <ellipse cx={isBeo ? 132 : 130} cy="96" rx="10" ry="6" fill={`url(#${blushId})`} />

              {/* Thick cute eyebrows for Beo, clean brows for others */}
              <path
                d="M72 71 Q80 68 88 71"
                fill="none"
                stroke={hair.dark}
                strokeWidth={isBeo ? '3.4' : '2.2'}
                strokeLinecap="round"
              />
              <path
                d="M112 71 Q120 68 128 71"
                fill="none"
                stroke={hair.dark}
                strokeWidth={isBeo ? '3.4' : '2.2'}
                strokeLinecap="round"
              />

              {/* Big Sparkly Eyes */}
              <g>
                <ellipse cx="80" cy="84" rx="8.8" ry="10" fill="#FFFFFF" stroke={strokeInk} strokeWidth="1.5" />
                <ellipse cx="80.5" cy="84.5" rx="6.8" ry="8.5" fill={`url(#${eyeGradId})`} />
                <circle cx="80.5" cy="85" r="3.4" fill="#181024" />
                {isMun && <path d="M69 78 Q80 72 90 78" fill="none" stroke={strokeInk} strokeWidth="2.6" strokeLinecap="round" />}
                <circle cx="77.5" cy="80.5" r="2.9" fill="#FFFFFF" />
                <circle cx="83.5" cy="88.5" r="1.5" fill="#FFFFFF" />

                <ellipse cx="120" cy="84" rx="8.8" ry="10" fill="#FFFFFF" stroke={strokeInk} strokeWidth="1.5" />
                <ellipse cx="119.5" cy="84.5" rx="6.8" ry="8.5" fill={`url(#${eyeGradId})`} />
                <circle cx="119.5" cy="85" r="3.4" fill="#181024" />
                {isMun && <path d="M110 78 Q120 72 131 78" fill="none" stroke={strokeInk} strokeWidth="2.6" strokeLinecap="round" />}
                <circle cx="116.5" cy="80.5" r="2.9" fill="#FFFFFF" />
                <circle cx="122.5" cy="88.5" r="1.5" fill="#FFFFFF" />
              </g>

              {/* Tiny Nose & Cheerful Open Smile */}
              <circle cx="100" cy="94" r="1.2" fill="#E5A287" />
              <path
                d="M91 100 Q100 98 109 100 Q108 109 100 109 Q92 109 91 100 Z"
                fill="#7F1D1D"
                stroke={strokeInk}
                strokeWidth="1.4"
                strokeLinejoin="round"
              />
              <path d="M95 106 Q100 103 105 106 Q100 109 95 106 Z" fill="#FB7185" />

              {accessory === 'cool_glasses' && (
                <g>
                  <rect x="66" y="75" width="28" height="19" rx="7" fill="#1E1B4B" fillOpacity="0.82" stroke="#38BDF8" strokeWidth="2.2" />
                  <rect x="106" y="75" width="28" height="19" rx="7" fill="#1E1B4B" fillOpacity="0.82" stroke="#38BDF8" strokeWidth="2.2" />
                  <line x1="94" y1="83" x2="106" y2="83" stroke="#38BDF8" strokeWidth="2.2" />
                </g>
              )}
            </g>

            {/* Character-specific Front Hairstyles */}
            {isMun && (
              <g>
                {/* Cheek-framing side locks */}
                <path
                  d="M55 74 C52 90, 56 105, 63 109 C61 96, 61 82, 65 70 Z"
                  fill={`url(#${hairGradId})`}
                  stroke={strokeInk}
                  strokeWidth="1.6"
                />
                <path
                  d="M145 74 C148 90, 144 105, 137 109 C139 96, 139 82, 135 70 Z"
                  fill={`url(#${hairGradId})`}
                  stroke={strokeInk}
                  strokeWidth="1.6"
                />
                {/* Soft parted rounded bangs */}
                <path
                  d="M54 76 C54 42, 77 35, 100 35 C123 35, 146 42, 146 76 C138 68, 128 65, 118 66 C110 60, 102 62, 96 67 C85 62, 68 65, 54 76 Z"
                  fill={`url(#${hairGradId})`}
                  stroke={strokeInk}
                  strokeWidth="1.9"
                  strokeLinejoin="round"
                />
                <path d="M72 50 Q100 44 128 50" fill="none" stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="3" strokeLinecap="round" />
              </g>
            )}

            {isBeo && (
              <g>
                {/* Short fluffy curly hair crown */}
                <path
                  d="M52 74 C49 62, 54 50, 62 46 C66 36, 78 31, 90 34 C98 28, 110 30, 116 36 C128 33, 140 40, 142 50 C149 56, 150 67, 147 75 C140 65, 130 62, 119 64 C110 61, 100 61, 90 64 C78 61, 63 63, 52 74 Z"
                  fill={`url(#${hairGradId})`}
                  stroke={strokeInk}
                  strokeWidth="1.9"
                  strokeLinejoin="round"
                />
                <path d="M74 47 Q100 41 126 47" fill="none" stroke="#FFFFFF" strokeOpacity="0.35" strokeWidth="2.8" strokeLinecap="round" />
              </g>
            )}

            {isNam && (
              <g>
                {/* Neat short side-parted hair matching Nam illustration */}
                <path
                  d="M54 76 C53 42, 76 34, 102 34 C126 34, 147 43, 146 76 C141 68, 133 64, 125 63 C112 52, 98 62, 83 68 C73 64, 62 67, 54 76 Z"
                  fill={`url(#${hairGradId})`}
                  stroke={strokeInk}
                  strokeWidth="1.9"
                  strokeLinejoin="round"
                />
                <path d="M114 36 Q116 48 111 58" fill="none" stroke={hair.dark} strokeOpacity="0.5" strokeWidth="1.5" strokeLinecap="round" />
                <path d="M72 49 Q98 43 124 49" fill="none" stroke="#FFFFFF" strokeOpacity="0.4" strokeWidth="3" strokeLinecap="round" />
              </g>
            )}

            {isPi && (
              <g>
                {/* Pi's fluffy wavy hair with cute right-side cowlick */}
                <path
                  d="M53 77 C52 42, 74 33, 100 34 C124 34, 147 42, 146 77 C138 66, 128 62, 120 71 C114 58, 103 57, 97 72 C91 58, 79 60, 72 72 C65 64, 58 68, 53 77 Z"
                  fill={`url(#${hairGradId})`}
                  stroke={strokeInk}
                  strokeWidth="1.9"
                  strokeLinejoin="round"
                />
                {/* Signature right-side cowlick tufts */}
                <path
                  d="M128 39 Q145 32 152 38 Q144 43 139 45 Q148 47 150 52 Q140 52 134 48"
                  fill={hair.main}
                  stroke={strokeInk}
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                />
                <path d="M72 50 Q100 44 126 50" fill="none" stroke="#FFFFFF" strokeOpacity="0.4" strokeWidth="3" strokeLinecap="round" />
              </g>
            )}
          </>
        )}

        {/* Cute Hats & Headwear */}
        {hat === 'explorer_cap' && (
          <g filter={`url(#${shadowId})`}>
            <path d="M58 52 C62 24, 138 24, 142 52 Z" fill="#F59E0B" stroke={strokeInk} strokeWidth="1.9" />
            {isBackView ? (
              <g transform={`translate(${backParallaxX * 0.4}, 0)`}>
                <path d="M82 51 A18 11 0 0 1 118 51 Z" fill="#FFE0CC" stroke={strokeInk} strokeWidth="1.4" />
                <rect x="83" y="44" width="34" height="5" rx="2.5" fill="#D97706" stroke={strokeInk} strokeWidth="1.3" />
              </g>
            ) : (
              <g transform={`translate(${frontParallaxX * 0.45}, 0)`}>
                <path d="M48 52 Q100 44 154 53 Q100 61 48 52 Z" fill="#D97706" stroke={strokeInk} strokeWidth="1.8" />
                <circle cx="100" cy="38" r="7.5" fill="#FEF3C7" stroke={strokeInk} strokeWidth="1.5" />
                <polygon points="100,32 102.5,38 100,44 97.5,38" fill="#14B8A6" />
              </g>
            )}
          </g>
        )}

        {hat === 'straw_hat' && (
          <g filter={`url(#${shadowId})`}>
            <ellipse cx="100" cy="50" rx="60" ry="12" fill="#FDE047" stroke={strokeInk} strokeWidth="1.8" />
            <path d="M66 48 C68 23, 132 23, 134 48 Z" fill="#FACC15" stroke={strokeInk} strokeWidth="1.9" />
            <path d="M67 44 Q100 49 133 44" fill="none" stroke="#FB7185" strokeWidth="4.5" />
            {!isBackView && (
              <circle cx={131 + frontParallaxX * 0.3} cy="44" r="4" fill="#FB7185" stroke={strokeInk} strokeWidth="1.2" />
            )}
          </g>
        )}

        {hat === 'astronaut_helmet' && (
          <g>
            <circle cx="100" cy="80" r="56" fill="#38BDF8" fillOpacity={isBackView ? 0.22 : 0.14} stroke="#E2E8F0" strokeWidth="3.5" />
            <circle cx="100" cy="80" r="54" fill="none" stroke="#7DD3FC" strokeOpacity="0.55" strokeWidth="1.5" />
            <path d="M64 48 Q82 34 110 40" fill="none" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" strokeOpacity="0.75" />
          </g>
        )}

        {hat === 'wizard_hat' && (
          <g filter={`url(#${shadowId})`}>
            <ellipse cx="100" cy="50" rx="54" ry="10" fill="#7C3AED" stroke={strokeInk} strokeWidth="1.8" />
            <path d="M66 48 Q96 16 112 4 Q116 28 134 48 Z" fill="#8B5CF6" stroke={strokeInk} strokeWidth="1.9" strokeLinejoin="round" />
            <path d="M67 45 Q100 50 133 45" fill="none" stroke="#FBBF24" strokeWidth="3.5" />
            {!isBackView && (
              <polygon
                transform={`translate(${frontParallaxX * 0.35}, 0)`}
                points="100,22 102.5,28 109,28 104,32 106,38 100,34.5 94,38 96,32 91,28 97.5,28"
                fill="#FDE047"
              />
            )}
          </g>
        )}

        {hat === 'bunny_ears' && (
          <g filter={`url(#${shadowId})`}>
            <path d="M62 48 Q100 36 138 48" fill="none" stroke="#F472B6" strokeWidth="5.5" strokeLinecap="round" />
            <ellipse cx="77" cy="24" rx="10" ry="22" transform="rotate(-12 77 24)" fill="#FBCFE8" stroke={strokeInk} strokeWidth="1.8" />
            {!isBackView && <ellipse cx="77" cy="26" rx="5" ry="14" transform="rotate(-12 77 26)" fill="#FB7185" fillOpacity="0.55" />}
            <ellipse cx="123" cy="24" rx="10" ry="22" transform="rotate(12 123 24)" fill="#FBCFE8" stroke={strokeInk} strokeWidth="1.8" />
            {!isBackView && <ellipse cx="123" cy="26" rx="5" ry="14" transform="rotate(12 123 26)" fill="#FB7185" fillOpacity="0.55" />}
          </g>
        )}

        {hat === 'crown' && (
          <g filter={`url(#${shadowId})`}>
            <path
              d="M68 46 L74 22 L88 35 L100 16 L112 35 L126 22 L132 46 Z"
              fill="#FBBF24"
              stroke={strokeInk}
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            {!isBackView && (
              <g transform={`translate(${frontParallaxX * 0.3}, 0)`}>
                <circle cx="100" cy="36" r="3.8" fill="#FB7185" />
                <circle cx="81" cy="38" r="2.8" fill="#38BDF8" />
                <circle cx="119" cy="38" r="2.8" fill="#34D399" />
              </g>
            )}
          </g>
        )}

        {/* Hand Accessories (Front View) */}
        {!isBackView && accessory === 'magnifier' && (
          <g filter={`url(#${shadowId})`} transform={`translate(${frontParallaxX * 0.3}, 0)`}>
            <line x1="142" y1="157" x2="159" y2="140" stroke="#92400E" strokeWidth="4.5" strokeLinecap="round" />
            <circle cx="166" cy="132" r="12.5" fill="#E0F2FE" fillOpacity="0.82" stroke="#F59E0B" strokeWidth="3" />
            <path d="M160 127 Q165 123 170 126" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
          </g>
        )}

        {!isBackView && accessory === 'compass' && (
          <g filter={`url(#${shadowId})`} transform={`translate(${frontParallaxX * 0.3}, 0)`}>
            <circle cx="154" cy="151" r="12" fill="#FBBF24" stroke={strokeInk} strokeWidth="1.8" />
            <circle cx="154" cy="151" r="8.5" fill="#FFFBEB" />
            <polygon points="154,144 156.5,151 154,158 151.5,151" fill="#FB7185" />
          </g>
        )}

        {!isBackView && accessory === 'star_wand' && (
          <g filter={`url(#${shadowId})`} transform={`translate(${frontParallaxX * 0.3}, 0)`}>
            <line x1="142" y1="160" x2="165" y2="122" stroke="#A855F7" strokeWidth="4" strokeLinecap="round" />
            <polygon
              points="168,106 171.5,114.5 180.5,114.5 173,120 176,128.5 168,123.5 160,128.5 163,120 155.5,114.5 164.5,114.5"
              fill="#FDE047"
              stroke={strokeInk}
              strokeWidth="1.5"
            />
          </g>
        )}
      </g>
    </svg>
  );
};
