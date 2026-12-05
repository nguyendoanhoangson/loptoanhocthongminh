import React, { useRef, useState } from 'react';
import { X, Upload, Check, Image as ImageIcon } from 'lucide-react';
import { BRAND_LOGO_PRESETS, BrandLogoBadge } from './BrandLogo';
import { useGame } from '../context/GameContext';
import { getThemePalette } from '../utils/themePalettes';

interface BrandEditorModalProps {
  isOpen: boolean;
  initialGameName: string;
  initialLogoId: string;
  initialCustomAvatar: string | null;
  onClose: () => void;
  onSave: (options: {
    gameName: string;
    gameLogoId: string;
    customAvatarDataUrl: string | null;
  }) => Promise<void>;
}

async function compressAvatarFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Không thể đọc tệp ảnh.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Tệp ảnh không hợp lệ.'));
      img.onload = () => {
        const size = 160;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Trình duyệt không hỗ trợ xử lý ảnh.'));
          return;
        }

        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);

        let dataUrl = canvas.toDataURL('image/jpeg', 0.82);
        if (dataUrl.length > 60000) {
          dataUrl = canvas.toDataURL('image/jpeg', 0.65);
        }
        resolve(dataUrl);
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export const BrandEditorModal: React.FC<BrandEditorModalProps> = ({
  isOpen,
  initialGameName,
  initialLogoId,
  initialCustomAvatar,
  onClose,
  onSave
}) => {
  const { profile } = useGame();
  const palette = getThemePalette(profile.theme);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const displayTitle = initialGameName?.trim() || 'Mathquiz';
  const [logoId, setLogoId] = useState(initialLogoId || 'calculator');
  const [customImage, setCustomImage] = useState<string | null>(initialCustomAvatar);
  const [errorMsg, setErrorMsg] = useState('');
  const [saving, setSaving] = useState(false);

  if (!isOpen) return null;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setErrorMsg('Vui lòng chọn tệp hình ảnh (PNG, JPG, WebP...).');
      return;
    }
    try {
      setErrorMsg('');
      const compressed = await compressAvatarFile(file);
      setCustomImage(compressed);
      setLogoId('custom');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Không thể tải ảnh lên.');
    } finally {
      e.target.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave({
        gameName: displayTitle,
        gameLogoId: logoId === 'custom' && customImage ? 'custom' : logoId,
        customAvatarDataUrl: logoId === 'custom' ? customImage : null
      });
      onClose();
    } catch {
      setErrorMsg('Chưa lưu được thay đổi, bạn thử lại nhé.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className={`w-full max-w-md rounded-3xl shadow-2xl overflow-hidden ${palette.card}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className={`h-1.5 w-full bg-gradient-to-r ${palette.topStripe}`} />

        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className={`font-display font-extrabold text-lg ${palette.headingText}`}>
                Tùy chỉnh Ảnh đại diện / Logo
              </h2>
              <p className={`text-xs ${palette.mutedText}`}>
                Đổi ảnh đại diện và biểu tượng hiển thị theo phong cách của bạn
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng"
              className={`p-1.5 rounded-xl ${palette.inactiveTab} transition-colors cursor-pointer`}
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Live Preview */}
          <div className={`flex items-center gap-3.5 p-3.5 rounded-2xl ${palette.subCard}`}>
            <BrandLogoBadge
              logoId={logoId}
              customImage={customImage}
              size="lg"
              className="transition-transform"
            />
            <div className="min-w-0">
              <div className={`text-[11px] font-bold uppercase tracking-wider ${palette.accentText}`}>
                Xem trước
              </div>
              <div className={`font-display font-extrabold text-xl truncate ${palette.headingText}`}>
                {displayTitle}
              </div>
            </div>
          </div>

          {/* Avatar Image Upload & Quick Icons */}
          <div className="space-y-3">
            <label className={`flex items-center gap-1.5 text-xs font-bold ${palette.bodyText}`}>
              <ImageIcon className="w-3.5 h-3.5 text-rose-500" />
              <span>Ảnh đại diện / Biểu tượng</span>
            </label>

            <div className="flex flex-wrap items-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 hover:brightness-105 text-slate-950 font-bold text-xs shadow-sm cursor-pointer transition-all"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Tải ảnh từ máy</span>
              </button>

              {customImage && (
                <button
                  type="button"
                  onClick={() => {
                    setCustomImage(null);
                    setLogoId('calculator');
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl ${palette.subCard} font-semibold text-xs cursor-pointer transition-colors`}
                >
                  <span>Dùng biểu tượng</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-4 gap-2 pt-1">
              {BRAND_LOGO_PRESETS.map((preset) => {
                const selected = logoId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      setLogoId(preset.id);
                    }}
                    title={preset.label}
                    className={`flex flex-col items-center gap-1 p-2 rounded-xl border transition-all cursor-pointer ${
                      selected
                        ? `${palette.doneSubCard} ring-2 ring-amber-400/60`
                        : `${palette.subCard}`
                    }`}
                  >
                    <BrandLogoBadge logoId={preset.id} size="sm" />
                    <span className={`text-[10px] font-semibold truncate max-w-full ${palette.mutedText}`}>
                      {preset.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {errorMsg && (
            <p className="text-xs font-semibold text-rose-500">{errorMsg}</p>
          )}

          {/* Footer Buttons */}
          <div className="flex items-center justify-end gap-2 pt-2 border-t border-current/10">
            <button
              type="button"
              onClick={onClose}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold ${palette.inactiveTab} transition-colors cursor-pointer`}
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-500 hover:brightness-105 text-slate-950 font-bold text-xs shadow-md shadow-teal-500/20 transition-all cursor-pointer disabled:opacity-60"
            >
              <Check className="w-3.5 h-3.5" />
              <span>{saving ? 'Đang lưu...' : 'Lưu thay đổi'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
