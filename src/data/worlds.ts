import {
  WorldMetadata,
  PlayerRank,
  BadgeDefinition,
  QuestDefinition,
  DifficultyLevel,
} from '../types/game';

export const HERO_IMAGE_URL = '/src/assets/images/math_bg_light_1796229120528.jpg';
export const MATH_NUMBERS_IMAGE = '/src/assets/images/world_math_numbers_1796225587108.jpg';
export const MATH_GEOMETRY_IMAGE = '/src/assets/images/world_math_geometry_1796225586337.jpg';
export const MATH_SPACE_IMAGE = '/src/assets/images/world_math_space_1796225587732.jpg';

export const WORLDS: WorldMetadata[] = [
  {
    id: 1,
    name: 'Đảo Số Nguyên & Phép Tính',
    subtitle: 'Nền tảng số học & lũy thừa',
    topic: 'Số nguyên, lũy thừa và phép tính nhanh',
    domain: 'arithmetic',
    description:
      'Chinh phục các phép toán cộng, trừ, nhân, chia số nguyên, tính chất kết hợp, phân phối và quy tắc lũy thừa với số mũ tự nhiên.',
    accentColor: '#14B8A6',
    bgGradient: 'from-teal-500/15 to-cyan-500/5',
    imageUrl: MATH_NUMBERS_IMAGE,
    iconName: 'Calculator',
    startLevelId: 1,
    endLevelId: 10,
  },
  {
    id: 2,
    name: 'Thành Phố Phân Số & Số Hữu Tỉ',
    subtitle: 'Rút gọn, quy đồng & so sánh',
    topic: 'Phân số, số thập phân và số hữu tỉ',
    domain: 'arithmetic',
    description:
      'Làm chủ phép tính phân số, hỗn số, số thập phân âm dương và chuyển đổi linh hoạt giữa các dạng biểu diễn số hữu tỉ.',
    accentColor: '#06B6D4',
    bgGradient: 'from-cyan-500/15 to-sky-500/5',
    imageUrl: MATH_NUMBERS_IMAGE,
    iconName: 'Divide',
    startLevelId: 11,
    endLevelId: 20,
  },
  {
    id: 3,
    name: 'Vương Quốc Tỉ Lệ & Phần Trăm',
    subtitle: 'Tỉ lệ thức & bài toán thực tế',
    topic: 'Tỉ số, phần trăm và đại lượng tỉ lệ',
    domain: 'arithmetic',
    description:
      'Giải mã bài toán phần trăm giảm giá, lãi suất, tỉ lệ thuận - tỉ lệ nghịch và tính chất dãy tỉ số bằng nhau.',
    accentColor: '#F59E0B',
    bgGradient: 'from-amber-500/15 to-yellow-500/5',
    imageUrl: MATH_NUMBERS_IMAGE,
    iconName: 'Percent',
    startLevelId: 21,
    endLevelId: 30,
  },
  {
    id: 4,
    name: 'Thung Lũng Biểu Thức & Tìm x',
    subtitle: 'Đại số cơ bản & phương trình',
    topic: 'Biểu thức đại số, đa thức và tìm x',
    domain: 'algebra',
    description:
      'Rút gọn biểu thức chứa ẩn, tính giá trị biểu thức, cộng trừ đa thức một biến và giải nhanh các bài toán tìm x.',
    accentColor: '#8B5CF6',
    bgGradient: 'from-violet-500/15 to-purple-500/5',
    imageUrl: MATH_SPACE_IMAGE,
    iconName: 'Variable',
    startLevelId: 31,
    endLevelId: 40,
  },
  {
    id: 5,
    name: 'Đỉnh Cao Dãy Số & Quy Luật',
    subtitle: 'Phân tích mẫu số & logic',
    topic: 'Dãy số có quy luật và suy luận số học',
    domain: 'algebra',
    description:
      'Tìm số hạng tiếp theo của dãy cấp số, dãy Fibonacci, dãy quy luật phân số và bài toán tổng dãy số có quy luật.',
    accentColor: '#EC4899',
    bgGradient: 'from-pink-500/15 to-rose-500/5',
    imageUrl: MATH_SPACE_IMAGE,
    iconName: 'Sigma',
    startLevelId: 41,
    endLevelId: 50,
  },
  {
    id: 6,
    name: 'Tháp Góc & Đường Thẳng',
    subtitle: 'Góc đối đỉnh, kề bù & song song',
    topic: 'Góc, hai đường thẳng song song và vuông góc',
    domain: 'geometry',
    description:
      'Khám phá góc nhọn, góc tù, góc kề bù, hai góc đối đỉnh, tia phân giác và tính chất hai đường thẳng song song.',
    accentColor: '#3B82F6',
    bgGradient: 'from-blue-500/15 to-indigo-500/5',
    imageUrl: MATH_GEOMETRY_IMAGE,
    iconName: 'Compass',
    startLevelId: 51,
    endLevelId: 60,
  },
  {
    id: 7,
    name: 'Đảo Tam Giác & Hình Phẳng',
    subtitle: 'Định lý góc, chu vi & diện tích',
    topic: 'Tam giác, tứ giác, chu vi và diện tích',
    domain: 'geometry',
    description:
      'Vận dụng tổng ba góc trong tam giác, tam giác cân, định lý Pythagoras, chu vi và diện tích các hình phẳng quen thuộc.',
    accentColor: '#10B981',
    bgGradient: 'from-emerald-500/15 to-teal-500/5',
    imageUrl: MATH_GEOMETRY_IMAGE,
    iconName: 'Triangle',
    startLevelId: 61,
    endLevelId: 70,
  },
  {
    id: 8,
    name: 'Lâu Đài Hình Khối Không Gian',
    subtitle: 'Diện tích xung quanh & thể tích',
    topic: 'Hình hộp chữ nhật, lập phương, lăng trụ và thể tích',
    domain: 'geometry',
    description:
      'Tính số mặt, đỉnh, cạnh, diện tích xung quanh, diện tích toàn phần và thể tích của hình hộp chữ nhật, hình lập phương, lăng trụ đứng.',
    accentColor: '#0EA5E9',
    bgGradient: 'from-sky-500/15 to-cyan-500/5',
    imageUrl: MATH_GEOMETRY_IMAGE,
    iconName: 'Box',
    startLevelId: 71,
    endLevelId: 80,
  },
  {
    id: 9,
    name: 'Trạm Thống Kê & Xác Suất',
    subtitle: 'Biểu đồ, trung bình & cơ hội',
    topic: 'Bảng số liệu, trung bình cộng và xác suất thực nghiệm',
    domain: 'applied',
    description:
      'Đọc hiểu bảng thống kê, biểu đồ cột/quạt, tính trung bình cộng, mốt và xác suất xuất hiện của biến cố ngẫu nhiên.',
    accentColor: '#22C55E',
    bgGradient: 'from-green-500/15 to-emerald-500/5',
    imageUrl: MATH_SPACE_IMAGE,
    iconName: 'BarChart3',
    startLevelId: 81,
    endLevelId: 90,
  },
  {
    id: 10,
    name: 'Thành Trì Toán Đố Tổng Hợp',
    subtitle: 'Chuyển động, năng suất & thử thách đỉnh cao',
    topic: 'Toán đố chuyển động, năng suất và tư duy tổng hợp',
    domain: 'applied',
    description:
      'Chinh phục đỉnh cao Toán học với các bài toán chuyển động đều, công việc chung, bài toán tuổi và tư duy liên chuyên đề.',
    accentColor: '#F43F5E',
    bgGradient: 'from-rose-500/15 to-amber-500/5',
    imageUrl: HERO_IMAGE_URL,
    iconName: 'Crown',
    startLevelId: 91,
    endLevelId: 100,
  },
];

export const PLAYER_RANKS: PlayerRank[] = [
  {
    id: 'rookie',
    title: 'Tân binh Toán học',
    minXp: 0,
    maxXp: 499,
    description: 'Bắt đầu hành trình khám phá những con số và phép tính đầu tiên.',
    badgeColor: '#64748B',
  },
  {
    id: 'explorer',
    title: 'Nhà thám hiểm Số học',
    minXp: 500,
    maxXp: 1499,
    description: 'Đã vượt qua các thử thách nền tảng và làm chủ phép tính cơ bản.',
    badgeColor: '#14B8A6',
  },
  {
    id: 'researcher',
    title: 'Kiến trúc sư Hình học',
    minXp: 1500,
    maxXp: 2999,
    description: 'Có tư duy logic sắc bén và giải quyết tốt các bài toán suy luận.',
    badgeColor: '#3B82F6',
  },
  {
    id: 'expert',
    title: 'Chuyên gia Giải thuật',
    minXp: 3000,
    maxXp: 4999,
    description: 'Thành thạo từ Số học, Đại số đến Hình học không gian và Xác suất.',
    badgeColor: '#8B5CF6',
  },
  {
    id: 'master',
    title: 'Bậc thầy Toán học',
    minXp: 5000,
    maxXp: 7999,
    description: 'Chinh phục hầu hết các vùng đất Toán học với điểm số xuất sắc.',
    badgeColor: '#F59E0B',
  },
  {
    id: 'legend',
    title: 'Huyền thoại Mathquiz',
    minXp: 8000,
    maxXp: null,
    description: 'Đỉnh cao tư duy toán học, tấm gương sáng của thế giới Mathquiz.',
    badgeColor: '#EC4899',
  },
];

export function getPlayerRank(xp: number): PlayerRank {
  for (let i = PLAYER_RANKS.length - 1; i >= 0; i--) {
    if (xp >= PLAYER_RANKS[i].minXp) {
      return PLAYER_RANKS[i];
    }
  }
  return PLAYER_RANKS[0];
}

export function getNextPlayerRank(xp: number): PlayerRank | null {
  for (let i = 0; i < PLAYER_RANKS.length; i++) {
    if (xp < PLAYER_RANKS[i].minXp) {
      return PLAYER_RANKS[i];
    }
  }
  return null;
}

export const BADGES: BadgeDefinition[] = [
  {
    id: 'first_step',
    title: 'Bước chân đầu tiên',
    description: 'Hoàn thành vượt ải màn chơi Toán học đầu tiên (đạt từ 7/10 câu đúng trở lên).',
    iconName: 'Footprints',
    category: 'milestone',
    checkUnlocked: (_profile, levels) =>
      Object.values(levels).some((l) => l.completed),
  },
  {
    id: 'number_master',
    title: 'Bậc thầy Số học',
    description: 'Hoàn thành toàn bộ 30 màn chơi Số học & Tỉ lệ (Vùng đất 1, 2 và 3).',
    iconName: 'Calculator',
    category: 'domain',
    checkUnlocked: (_profile, levels) => {
      for (let id = 1; id <= 30; id++) {
        if (!levels[id]?.completed) return false;
      }
      return true;
    },
  },
  {
    id: 'algebra_wizard',
    title: 'Phù thủy Đại số',
    description: 'Hoàn thành toàn bộ 20 màn chơi Biểu thức & Quy luật (Vùng đất 4 và 5).',
    iconName: 'Sigma',
    category: 'domain',
    checkUnlocked: (_profile, levels) => {
      for (let id = 31; id <= 50; id++) {
        if (!levels[id]?.completed) return false;
      }
      return true;
    },
  },
  {
    id: 'geometry_architect',
    title: 'Kiến trúc sư Hình học',
    description: 'Hoàn thành toàn bộ 30 màn chơi Hình học phẳng & không gian (Vùng đất 6, 7 và 8).',
    iconName: 'Triangle',
    category: 'domain',
    checkUnlocked: (_profile, levels) => {
      for (let id = 51; id <= 80; id++) {
        if (!levels[id]?.completed) return false;
      }
      return true;
    },
  },
  {
    id: 'streak_10',
    title: 'Chuỗi 10 câu đúng',
    description: 'Đạt chuỗi trả lời đúng 10 câu hỏi Toán liên tiếp trong một lượt thử thách.',
    iconName: 'Flame',
    category: 'streak',
    checkUnlocked: (profile) => profile.bestStreak >= 10,
  },
  {
    id: 'complete_10_levels',
    title: 'Hoàn thành 10 màn chơi',
    description: 'Vượt qua ít nhất 10 màn chơi khác nhau trên bản đồ Mathquiz.',
    iconName: 'Trophy',
    category: 'milestone',
    checkUnlocked: (_profile, levels) =>
      Object.values(levels).filter((l) => l.completed).length >= 10,
  },
  {
    id: 'conquer_all_map',
    title: 'Chinh phục toàn bộ bản đồ',
    description: 'Hoàn thành cả 100 màn chơi của 10 vùng đất Toán học trong Mathquiz.',
    iconName: 'Crown',
    category: 'mastery',
    checkUnlocked: (_profile, levels) => {
      for (let id = 1; id <= 100; id++) {
        if (!levels[id]?.completed) return false;
      }
      return true;
    },
  },
];

export const QUESTS: QuestDefinition[] = [
  {
    id: 'quest_complete_1_level',
    title: 'Khởi động tính nhanh',
    description: 'Hoàn thành vượt ải ít nhất 1 màn chơi Toán học bất kỳ trên bản đồ.',
    target: 1,
    rewardText: 'Mở khóa huy hiệu Bước chân đầu tiên',
    getCurrentProgress: (_profile, levels) =>
      Math.min(1, Object.values(levels).filter((l) => l.completed).length),
  },
  {
    id: 'quest_correct_10',
    title: 'Tư duy chuẩn xác',
    description: 'Trả lời đúng tích lũy 10 câu hỏi Toán học.',
    target: 10,
    rewardText: '+100 kim cương tích lũy từ câu trả lời',
    getCurrentProgress: (profile) => Math.min(10, profile.totalCorrect),
  },
  {
    id: 'quest_review_5',
    title: 'Biến sai thành đúng',
    description: 'Ôn tập và nắm vững 5 bài toán từng giải sai trong Sổ tay lỗi sai.',
    target: 5,
    rewardText: 'Nâng cao tỉ lệ chính xác chuyên đề yếu',
    getCurrentProgress: (profile, _levels, mistakes) => {
      const masteredCount = Object.values(mistakes).filter((m) => m.mastered).length;
      return Math.min(5, Math.max(profile.reviewCompletedCount, masteredCount));
    },
  },
  {
    id: 'quest_three_stars',
    title: 'Thử thách hoàn hảo',
    description: 'Đạt tuyệt đối 3 sao (10/10 câu đúng) trong một màn chơi Toán học.',
    target: 1,
    rewardText: '+20 kim cương thưởng 3 sao lần đầu',
    getCurrentProgress: (_profile, levels) =>
      Math.min(1, Object.values(levels).filter((l) => l.stars === 3).length),
  },
];

export function getLevelDifficultyLabel(levelInWorld: number): {
  difficulty: DifficultyLevel;
  label: string;
  description: string;
} {
  if (levelInWorld <= 3) {
    return {
      difficulty: 'nhan_biet',
      label: 'Nhận biết',
      description: 'Củng cố khái niệm, công thức và phép tính toán học cơ bản.',
    };
  }
  if (levelInWorld <= 6) {
    return {
      difficulty: 'thong_hieu',
      label: 'Thông hiểu',
      description: 'Biến đổi biểu thức, phân tích hình vẽ và so sánh quy luật toán học.',
    };
  }
  if (levelInWorld <= 9) {
    return {
      difficulty: 'van_dung',
      label: 'Vận dụng',
      description: 'Giải bài toán tìm x, hình học phẳng và toán đố thực tế.',
    };
  }
  return {
    difficulty: 'van_dung_cao',
    label: 'Thử thách tổng hợp',
    description: 'Tổng hợp và vận dụng nâng cao toàn bộ chuyên đề của vùng đất.',
  };
}

export function getDifficultyDisplayName(diff: DifficultyLevel): string {
  switch (diff) {
    case 'nhan_biet':
      return 'Nhận biết';
    case 'thong_hieu':
      return 'Thông hiểu';
    case 'van_dung':
      return 'Vận dụng';
    case 'van_dung_cao':
      return 'Vận dụng nâng cao';
  }
}

export const AVATAR_OPTIONS = [
  { id: 'chemist', name: 'Nhà Số Học Trẻ', emoji: '🧮' },
  { id: 'physicist', name: 'Kỹ Sư Hình Học', emoji: '📐' },
  { id: 'biologist', name: 'Thợ Săn Quy Luật', emoji: '🔢' },
  { id: 'astronomer', name: 'Nhà Thống Kê', emoji: '📊' },
  { id: 'quantum', name: 'Phù Thủy Đại Số', emoji: '✖️' },
  { id: 'scholar', name: 'Học Giả Mathquiz', emoji: '🦉' },
];
