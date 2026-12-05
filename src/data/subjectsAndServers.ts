import {
  SubjectDefinition,
  ServerBackground,
  GameServerRoom,
  WardrobeOption,
  WorldMetadata,
  MiniGameId,
  CompanionCharacterId,
  CompanionCharacterMeta,
  CharacterGender
} from '../types/game';
import { WORLDS } from './worlds';

export const COMPANION_CHARACTERS: CompanionCharacterMeta[] = [
  {
    id: 'pi',
    name: 'Pi',
    imageUrl: '/assets/aistudio/image_5f515849.png',
    accentColor: '#F97316',
    ringClass: 'ring-orange-400',
    bgGradient: 'from-amber-100 to-sky-100',
    imageClassName: 'object-cover object-[47%_52%] scale-[1.15]'
  },
  {
    id: 'robot',
    name: 'Robot',
    imageUrl: '/assets/aistudio/image_861462c8.png',
    accentColor: '#10B981',
    ringClass: 'ring-emerald-400',
    bgGradient: 'from-teal-100 to-cyan-100',
    imageClassName: 'object-cover object-[45%_54%] scale-[1.12]'
  },
  {
    id: 'mun',
    name: 'Mun',
    imageUrl: '/assets/aistudio/image_840c7737.png',
    accentColor: '#EC4899',
    ringClass: 'ring-pink-400',
    bgGradient: 'from-pink-100 to-rose-100',
    imageClassName: 'object-cover object-[47%_52%] scale-[1.14]'
  },
  {
    id: 'beo',
    name: 'Beo',
    imageUrl: '/assets/aistudio/image_0150151a.png',
    accentColor: '#22C55E',
    ringClass: 'ring-lime-400',
    bgGradient: 'from-emerald-100 to-amber-100',
    imageClassName: 'object-cover object-[46%_52%] scale-[1.13]'
  },
  {
    id: 'nam',
    name: 'Nam',
    imageUrl: '/src/assets/images/companion_nam_character_1796386419150.jpg',
    accentColor: '#F59E0B',
    ringClass: 'ring-amber-400',
    bgGradient: 'from-amber-50 to-orange-100',
    imageClassName: 'object-cover object-center'
  }
];

export function normalizeCompanionCharacter(value?: CharacterGender | string | null): CompanionCharacterId {
  if (value === 'pi' || value === 'robot' || value === 'mun' || value === 'beo' || value === 'nam') {
    return value;
  }
  if (value === 'girl') {
    return 'mun';
  }
  return 'pi';
}

export function getCompanionMeta(value?: CharacterGender | string | null): CompanionCharacterMeta {
  const id = normalizeCompanionCharacter(value);
  return COMPANION_CHARACTERS.find((c) => c.id === id) || COMPANION_CHARACTERS[0];
}

export const MATH_BG_LIGHT_IMAGE = '/src/assets/images/math_bg_light_1796229120528.jpg';
export const MATH_BG_DARK_IMAGE = '/src/assets/images/math_bg_dark_1796229121975.jpg';
export const MATH_BG_MODERN_IMAGE = '/src/assets/images/math_bg_modern_1796229122662.jpg';
export const BG_MATH_WONDERLAND_IMAGE = MATH_BG_LIGHT_IMAGE;
export const BG_OCEAN_IMAGE = '/src/assets/images/server_bg_ocean_1796049696133.jpg';
export const BG_FOREST_IMAGE = '/src/assets/images/server_bg_forest_1796049697815.jpg';
export const BG_SPACE_IMAGE = '/src/assets/images/server_bg_space_1796049698553.jpg';
export const BG_CLOUD_IMAGE = '/src/assets/images/server_bg_cloud_1796049697496.jpg';

export const SUBJECTS: SubjectDefinition[] = [
  {
    id: 'math',
    name: 'Toán học',
    shortName: 'Toán học',
    tagline: 'Chinh phục Số học, Đại số, Hình học & Xác suất',
    description:
      '10 vùng đất Toán học với 100 màn chơi và 1.000 câu hỏi trắc nghiệm từ cơ bản đến nâng cao.',
    accentColor: '#F59E0B',
    iconName: 'Calculator',
    worldCountLabel: '10 Vùng đất · 100 Màn'
  }
];

export const SERVER_BACKGROUNDS: ServerBackground[] = [
  {
    id: 'math_wonderland',
    name: 'Thung Lũng Toán Học',
    subtitle: 'Đảo bầu trời sắc màu với hình khối & phép tính kỳ diệu',
    imageUrl: BG_MATH_WONDERLAND_IMAGE,
    gradientClass: 'from-amber-400/35 via-sky-400/25 to-emerald-400/30',
    accentColor: '#F59E0B',
    badgeText: 'Mặc định Mathquiz'
  },
  {
    id: 'ocean',
    name: 'Bãi Biển San Hô',
    subtitle: 'Nắng vàng, sóng biếc và cầu gỗ thám hiểm',
    imageUrl: BG_OCEAN_IMAGE,
    gradientClass: 'from-amber-400/35 via-rose-400/25 to-cyan-400/35',
    accentColor: '#0EA5E9',
    badgeText: 'Biển nắng vàng'
  },
  {
    id: 'forest',
    name: 'Rừng Rậm Kỳ Thú',
    subtitle: 'Nhà trên cây ấm áp và đom đóm phát sáng',
    imageUrl: BG_FOREST_IMAGE,
    gradientClass: 'from-lime-400/35 via-emerald-400/25 to-amber-300/35',
    accentColor: '#10B981',
    badgeText: 'Rừng xanh rực rỡ'
  },
  {
    id: 'space',
    name: 'Trạm Vũ Trụ Ngôi Sao',
    subtitle: 'Đài thiên văn và những hành tinh vui nhộn',
    imageUrl: BG_SPACE_IMAGE,
    gradientClass: 'from-fuchsia-500/40 via-violet-500/35 to-amber-400/30',
    accentColor: '#EC4899',
    badgeText: 'Vũ trụ cầu vồng'
  },
  {
    id: 'cloud',
    name: 'Lâu Đài Trên Mây',
    subtitle: 'Cầu vồng bảy sắc và tòa tháp bình minh',
    imageUrl: BG_CLOUD_IMAGE,
    gradientClass: 'from-pink-400/35 via-amber-300/30 to-violet-400/35',
    accentColor: '#F43F5E',
    badgeText: 'Cầu vồng rực rỡ'
  },
  {
    id: 'meadow',
    name: 'Thảo Nguyên Hướng Dương',
    subtitle: 'Đồi cỏ xanh mướt ngập tràn ánh nắng ban mai',
    gradientClass: 'from-amber-400/40 via-lime-400/35 to-pink-400/30',
    accentColor: '#22C55E',
    badgeText: 'Thảo nguyên hoa'
  },
  {
    id: 'crystal',
    name: 'Hang Động Pha Lê',
    subtitle: 'Tinh thể đa diện lấp lánh dưới ánh đèn thám hiểm',
    gradientClass: 'from-fuchsia-500/40 via-purple-500/35 to-amber-400/30',
    accentColor: '#A855F7',
    badgeText: 'Pha lê sắc màu'
  },
  {
    id: 'sunset',
    name: 'Hoàng Hôn Nhiệt Đới',
    subtitle: 'Bầu trời cam đào, ánh nắng vàng và sóng lấp lánh',
    gradientClass: 'from-orange-500/40 via-rose-500/35 to-amber-300/35',
    accentColor: '#F97316',
    badgeText: 'Hoàng hôn rực rỡ'
  },
  {
    id: 'candy',
    name: 'Vương Quốc Kẹo Ngọt',
    subtitle: 'Cầu vồng kẹo bông, sắc hồng dâu và xanh bạc hà',
    gradientClass: 'from-pink-400/40 via-rose-300/35 to-teal-300/35',
    accentColor: '#EC4899',
    badgeText: 'Kẹo ngọt vui tươi'
  },
  {
    id: 'sakura',
    name: 'Vườn Hoa Anh Đào',
    subtitle: 'Cánh hoa hồng phấn bay nhẹ dưới bầu trời xuân',
    gradientClass: 'from-rose-400/35 via-pink-300/35 to-sky-300/30',
    accentColor: '#F43F5E',
    badgeText: 'Mùa xuân anh đào'
  },
  {
    id: 'aurora',
    name: 'Cực Quang Kỳ Ảo',
    subtitle: 'Dải sáng xanh ngọc và tím hồng lung linh rực sáng',
    gradientClass: 'from-teal-400/40 via-cyan-400/35 to-violet-500/35',
    accentColor: '#06B6D4',
    badgeText: 'Cực quang lung linh'
  }
];

export const DEFAULT_SERVER_ROOMS: GameServerRoom[] = [
  {
    id: 'srv_math_wonderland',
    name: 'Thung Lũng Toán Học · Số Học',
    subjectId: 'math',
    backgroundId: 'math_wonderland',
    playersOnlineLabel: 'Phòng Phiêu Lưu Chính'
  },
  {
    id: 'srv_ocean_geometry',
    name: 'Đảo San Hô · Hình Học Phẳng',
    subjectId: 'math',
    backgroundId: 'ocean',
    playersOnlineLabel: 'Phòng Góc & Tam Giác'
  },
  {
    id: 'srv_forest_algebra',
    name: 'Rừng Rậm · Biểu Thức & Tìm x',
    subjectId: 'math',
    backgroundId: 'forest',
    playersOnlineLabel: 'Phòng Đại Số Sáng Tạo'
  },
  {
    id: 'srv_space_sequences',
    name: 'Trạm Vũ Trụ · Dãy Số & Xác Suất',
    subjectId: 'math',
    backgroundId: 'space',
    playersOnlineLabel: 'Phòng Quy Luật & Thống Kê'
  },
  {
    id: 'srv_cloud_problems',
    name: 'Lâu Đài Mây · Toán Đố Đỉnh Cao',
    subjectId: 'math',
    backgroundId: 'cloud',
    playersOnlineLabel: 'Phòng Đấu Trường Toán Đố'
  }
];

export const WARDROBE_OPTIONS: WardrobeOption[] = [
  // Hats
  {
    id: 'explorer_cap',
    name: 'Mũ Thám Hiểm La Bàn',
    category: 'hat',
    previewColor: '#D97706',
    description: 'Chiếc mũ kaki gắn huy hiệu la bàn truyền thống.'
  },
  {
    id: 'straw_hat',
    name: 'Mũ Rơm Đi Biển',
    category: 'hat',
    previewColor: '#FBBF24',
    description: 'Che nắng rực rỡ khi thám hiểm đảo san hô.'
  },
  {
    id: 'astronaut_helmet',
    name: 'Mũ Phi Hành Gia',
    category: 'hat',
    previewColor: '#38BDF8',
    description: 'Kính chắn trong suốt sẵn sàng du hành vũ trụ.'
  },
  {
    id: 'wizard_hat',
    name: 'Mũ Phù Thủy Số Học',
    category: 'hat',
    previewColor: '#8B5CF6',
    description: 'Đính ngôi sao vàng lấp lánh đầy phép thuật tính nhẩm.'
  },
  {
    id: 'bunny_ears',
    name: 'Băng Đô Tai Thỏ',
    category: 'hat',
    previewColor: '#EC4899',
    description: 'Tai thỏ hồng siêu dễ thương và năng động.'
  },
  {
    id: 'crown',
    name: 'Vương Miện Toán Học',
    category: 'hat',
    previewColor: '#F59E0B',
    description: 'Dành cho nhà vô địch giải toán bản lĩnh.'
  },
  {
    id: 'none',
    name: 'Không đội mũ',
    category: 'hat',
    previewColor: '#64748B',
    description: 'Khoác mái tóc tự nhiên gọn gàng.'
  },

  // Outfits
  {
    id: 'explorer_teal',
    name: 'Áo Gi-lê Thám Hiểm',
    category: 'outfit',
    previewColor: '#14B8A6',
    description: 'Trang phục xanh ngọc nhiều túi đựng bảo bối.'
  },
  {
    id: 'beach_shirt',
    name: 'Áo Sơ Mi Biển Nhiệt Đới',
    category: 'outfit',
    previewColor: '#0EA5E9',
    description: 'Họa tiết sóng biển mát mẻ đầy sức sống.'
  },
  {
    id: 'ranger_green',
    name: 'Bộ Đồ Kiểm Lâm Rừng',
    category: 'outfit',
    previewColor: '#10B981',
    description: 'Thân thiện với thiên nhiên khi băng rừng.'
  },
  {
    id: 'space_suit',
    name: 'Bộ Đồ Du Hành Ngân Hà',
    category: 'outfit',
    previewColor: '#6366F1',
    description: 'Trang phục phi hành gia trắng phối sọc xanh.'
  },
  {
    id: 'scholar_cape',
    name: 'Áo Choàng Học Giả',
    category: 'outfit',
    previewColor: '#8B5CF6',
    description: 'Áo choàng tím hoàng gia thêu ngôi sao vàng.'
  },
  {
    id: 'hero_jacket',
    name: 'Áo Khoác Siêu Nhân Nhí',
    category: 'outfit',
    previewColor: '#F43F5E',
    description: 'Năng lượng bùng nổ giúp vượt mọi bài toán.'
  },

  // Accessories
  {
    id: 'magnifier',
    name: 'Kính Lúp Soi Số',
    category: 'accessory',
    previewColor: '#FBBF24',
    description: 'Soi tìm manh mối quy luật ở mọi màn chơi.'
  },
  {
    id: 'compass',
    name: 'Compa Vàng',
    category: 'accessory',
    previewColor: '#F59E0B',
    description: 'Luôn dựng chuẩn góc và đường tròn hoàn hảo.'
  },
  {
    id: 'rocket_pack',
    name: 'Balo Tên Lửa Mini',
    category: 'accessory',
    previewColor: '#EF4444',
    description: 'Đôi tên lửa nhỏ giúp tăng tốc độ giải đề.'
  },
  {
    id: 'star_wand',
    name: 'Gậy Ngôi Sao',
    category: 'accessory',
    previewColor: '#A855F7',
    description: 'Tỏa ánh sao vàng may mắn mỗi khi trả lời đúng.'
  },
  {
    id: 'cool_glasses',
    name: 'Kính Râm Thời Trang',
    category: 'accessory',
    previewColor: '#06B6D4',
    description: 'Phong cách cực ngầu trên bãi biển nắng vàng.'
  },
  {
    id: 'none',
    name: 'Không phụ kiện',
    category: 'accessory',
    previewColor: '#64748B',
    description: 'Nhẹ nhàng linh hoạt khi di chuyển.'
  },

  // Hair colors
  {
    id: 'dark',
    name: 'Đen Tuyền',
    category: 'hair',
    previewColor: '#1E293B',
    description: 'Màu tóc đen tự nhiên.'
  },
  {
    id: 'chestnut',
    name: 'Nâu Hạt Dẻ',
    category: 'hair',
    previewColor: '#78350F',
    description: 'Nâu ấm áp thân thiện.'
  },
  {
    id: 'golden',
    name: 'Vàng Nắng',
    category: 'hair',
    previewColor: '#D97706',
    description: 'Rực rỡ như tia nắng mai.'
  },
  {
    id: 'ocean',
    name: 'Xanh Đại Dương',
    category: 'hair',
    previewColor: '#0284C7',
    description: 'Phóng khoáng như biển xanh.'
  },
  {
    id: 'violet',
    name: 'Tím Mộng Mơ',
    category: 'hair',
    previewColor: '#7C3AED',
    description: 'Cá tính và sáng tạo.'
  }
];

export function getAllWorlds(): WorldMetadata[] {
  return WORLDS;
}

export function getWorldById(worldId: number): WorldMetadata {
  return WORLDS.find((w) => w.id === worldId) || WORLDS[0];
}

export interface MiniGameMeta {
  id: MiniGameId;
  emoji: string;
  title: string;
  subtitle: string;
  gradient: string;
}

export const FEATURED_MINI_GAMES: MiniGameMeta[] = [
  {
    id: 'obstacle_run',
    emoji: '🏃',
    title: 'Chạy Vượt Chướng Ngại Vật',
    subtitle: 'Trả lời đúng để bật nhảy qua hố lửa, đá tảng & tia laser về đích!',
    gradient: 'from-amber-400 via-orange-500 to-rose-500'
  },
  {
    id: 'rocket_race',
    emoji: '🚀',
    title: 'Đua Tên Lửa Siêu Tốc',
    subtitle: 'Nạp nhiên liệu tri thức để tên lửa bứt tốc vượt Robot Tia Chớp!',
    gradient: 'from-fuchsia-500 via-purple-600 to-amber-400'
  }
];

export const MINI_GAMES: MiniGameMeta[] = [
  {
    id: 'duck_race',
    emoji: '🦆',
    title: 'Đua vịt',
    subtitle: 'Những chú vịt tăng tốc vượt sóng nước về đích!',
    gradient: 'from-sky-400 via-cyan-500 to-blue-600'
  },
  {
    id: 'lucky_wheel',
    emoji: '🎡',
    title: 'Vòng quay may mắn',
    subtitle: 'Quay vòng rực rỡ chọn đáp án chuẩn xác hoặc gọi tên ngẫu nhiên!',
    gradient: 'from-amber-400 via-orange-500 to-rose-500'
  },
  {
    id: 'ufo_beam',
    emoji: '🛸',
    title: 'UFO săn tên',
    subtitle: 'Đĩa bay chiếu tia sáng thần tốc xuống mục tiêu!',
    gradient: 'from-indigo-600 via-violet-600 to-cyan-500'
  },
  {
    id: 'passing_bomb',
    emoji: '💣',
    title: 'Bom nổ chuyền tay',
    subtitle: 'Quả bom tích tắc chuyền tay đầy kịch tính!',
    gradient: 'from-rose-500 via-red-600 to-orange-500'
  },
  {
    id: 'balloon_pop',
    emoji: '🎈',
    title: 'Bong bóng',
    subtitle: 'Bong bóng sắc màu bay cao và nổ tung bất ngờ!',
    gradient: 'from-pink-500 via-rose-400 to-amber-400'
  },
  {
    id: 'spotlight_scan',
    emoji: '🎯',
    title: 'Đèn sân khấu quét lớp',
    subtitle: 'Ánh đèn rọi quét khắp khán phòng trước khi dừng lại!',
    gradient: 'from-amber-500 via-yellow-500 to-orange-600'
  },
  {
    id: 'basketball_shot',
    emoji: '🏀',
    title: 'Ném bóng vào rổ',
    subtitle: 'Cú ném vòng cung ghi điểm 3 điểm cực chất!',
    gradient: 'from-orange-500 via-amber-500 to-rose-600'
  },
  {
    id: 'mystery_eggs',
    emoji: '🥚',
    title: 'Ấp trứng bất ngờ',
    subtitle: 'Đập vỏ trứng phép thuật để mở ra phần thưởng bí mật!',
    gradient: 'from-emerald-400 via-teal-500 to-lime-500'
  },
  {
    id: 'secret_vault',
    emoji: '🔐',
    title: 'Mở két bí mật',
    subtitle: 'Giải mật mã két sắt bảo mật để mở kho báu tri thức!',
    gradient: 'from-teal-500 via-emerald-600 to-cyan-600'
  },
  {
    id: 'claw_machine',
    emoji: '🕹️',
    title: 'Máy gắp thú',
    subtitle: 'Điều khiển cần gắp arcade gắp trúng viên nang may mắn!',
    gradient: 'from-fuchsia-500 via-purple-600 to-indigo-600'
  }
];
