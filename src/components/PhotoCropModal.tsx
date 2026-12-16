import React, { useEffect, useRef, useState } from 'react';
import { Check, Move, RotateCcw, Upload, X, ZoomIn } from 'lucide-react';

interface PhotoCropModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentPhotoUrl?: string;
  currentShape: 'circle' | 'rounded' | 'square';
  onSavePhoto: (croppedDataUrl: string, shape: 'circle' | 'rounded' | 'square') => void;
}

export const PhotoCropModal: React.FC<PhotoCropModalProps> = ({
  isOpen,
  onClose,
  currentPhotoUrl,
  currentShape,
  onSavePhoto,
}) => {
  const [sourceUrl, setSourceUrl] = useState<string | null>(currentPhotoUrl || null);
  const [scale, setScale] = useState<number>(1.1);
  const [offsetX, setOffsetX] = useState<number>(0);
  const [offsetY, setOffsetY] = useState<number>(0);
  const [shape, setShape] = useState<'circle' | 'rounded' | 'square'>(currentShape);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [photoError, setPhotoError] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      setSourceUrl(currentPhotoUrl || null);
      setShape(currentShape);
      setScale(1.1);
      setOffsetX(0);
      setOffsetY(0);
      setPhotoError(null);
    }
  }, [isOpen, currentPhotoUrl, currentShape]);

  useEffect(() => {
    if (!sourceUrl) return;
    let cancelled = false;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (cancelled) return;
      if (!img.width || !img.height) {
        setPhotoError('Görsel boyutları okunamadı. Lütfen başka bir fotoğraf seçin.');
        return;
      }
      setPhotoError(null);
      imageRef.current = img;
      requestAnimationFrame(() => drawPreview());
    };
    img.onerror = () => {
      if (cancelled) return;
      imageRef.current = null;
      setPhotoError('Fotoğraf yüklenemedi. Lütfen geçerli bir görsel dosyası seçin.');
    };
    img.src = sourceUrl;
    return () => {
      cancelled = true;
    };
  }, [sourceUrl]);

  useEffect(() => {
    const id = requestAnimationFrame(() => drawPreview());
    return () => cancelAnimationFrame(id);
  }, [scale, offsetX, offsetY, shape, sourceUrl]);

  const drawPreview = () => {
    const canvas = canvasRef.current;
    const img = imageRef.current;
    if (!canvas || !img) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = 320;
    canvas.width = size;
    canvas.height = size;

    ctx.clearRect(0, 0, size, size);
    ctx.save();

    // Draw background
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, size, size);

    // Compute aspect-fit base dimensions
    if (!img.width || !img.height) return;
    const imgAspect = img.width / img.height;
    let drawW = size;
    let drawH = size;
    if (imgAspect > 1) {
      drawH = size;
      drawW = size * imgAspect;
    } else {
      drawW = size;
      drawH = size / imgAspect;
    }

    drawW *= scale;
    drawH *= scale;

    const centerX = size / 2 + offsetX;
    const centerY = size / 2 + offsetY;

    ctx.drawImage(img, centerX - drawW / 2, centerY - drawH / 2, drawW, drawH);
    ctx.restore();
  };

  if (!isOpen) return null;

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setPhotoError('Lütfen yalnızca görsel (JPG, PNG, WebP) dosyası seçin.');
      e.target.value = '';
      return;
    }
    if (file.size > 12 * 1024 * 1024) {
      setPhotoError('Fotoğraf boyutu 12 MB sınırını aşıyor. Daha küçük bir dosya seçin.');
      e.target.value = '';
      return;
    }
    setPhotoError(null);
    const reader = new FileReader();
    reader.onerror = () => {
      setPhotoError('Dosya okunurken bir hata oluştu. Lütfen tekrar deneyin.');
    };
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setSourceUrl(reader.result);
        setScale(1.05);
        setOffsetX(0);
        setOffsetY(0);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX - offsetX, y: e.clientY - offsetY });
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDragging) return;
    setOffsetX(e.clientX - dragStart.x);
    setOffsetY(e.clientY - dragStart.y);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleSave = () => {
    const canvas = canvasRef.current;
    if (!canvas || !sourceUrl) return;
    try {
      const croppedDataUrl = canvas.toDataURL('image/jpeg', 0.92);
      onSavePhoto(croppedDataUrl, shape);
      onClose();
    } catch {
      // Cross-origin image fallback without crashing
      onSavePhoto(sourceUrl, shape);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-5 max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-slate-200 pb-3.5">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Profil Fotoğrafı Yükle & Kırp
            </h3>
            <p className="text-xs text-slate-500">
              Türkiye CV standartlarına uygun yuvarlak veya kare profil fotoğrafı hazırlayın
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* File Upload Trigger */}
        <div className="flex items-center justify-between gap-2">
          <label className="flex-1 py-2.5 px-4 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-semibold rounded-xl cursor-pointer flex items-center justify-center gap-2 transition-colors">
            <Upload className="w-4 h-4" />
            {sourceUrl ? 'Başka Fotoğraf Seç' : 'Bilgisayardan Fotoğraf Seç'}
            <input
              type="file"
              accept="image/*"
              onChange={handleFileSelect}
              className="hidden"
            />
          </label>
          {sourceUrl && (
            <button
              onClick={() => {
                setScale(1.05);
                setOffsetX(0);
                setOffsetY(0);
              }}
              className="px-3 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl flex items-center gap-1"
              title="Hizalamayı Sıfırla"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Ortala
            </button>
          )}
        </div>

        {photoError && (
          <div className="px-3 py-2 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
            {photoError}
          </div>
        )}

        {/* Interactive Crop Canvas */}
        {sourceUrl ? (
          <div className="space-y-4">
            <div className="relative flex flex-col items-center justify-center bg-slate-100 rounded-2xl p-4">
              <div
                className={`relative overflow-hidden border-4 border-blue-600 shadow-md cursor-move ${
                  shape === 'circle'
                    ? 'rounded-full'
                    : shape === 'rounded'
                    ? 'rounded-2xl'
                    : 'rounded-none'
                }`}
                style={{ width: 220, height: 220 }}
              >
                <canvas
                  ref={canvasRef}
                  onMouseDown={handleMouseDown}
                  onMouseMove={handleMouseMove}
                  onMouseUp={handleMouseUp}
                  onMouseLeave={handleMouseUp}
                  className="w-full h-full block"
                />
              </div>
              <p className="text-[11px] text-slate-500 mt-2 flex items-center gap-1">
                <Move className="w-3 h-3" />
                Fotoğrafı fareyle sürükleyerek yüzünüzü tam merkeze hizalayın
              </p>
            </div>

            {/* Zoom & Shape Controls */}
            <div className="space-y-3">
              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="font-medium text-slate-600 flex items-center gap-1">
                    <ZoomIn className="w-3.5 h-3.5" />
                    Yakınlaştırma (Zoom)
                  </span>
                  <span className="font-mono font-semibold tabular-nums">
                    %{Math.round(scale * 100)}
                  </span>
                </div>
                <input
                  type="range"
                  min={0.8}
                  max={2.6}
                  step={0.04}
                  value={scale}
                  onChange={(e) => setScale(parseFloat(e.target.value))}
                  className="w-full accent-blue-600"
                />
              </div>

              <div className="space-y-1.5">
                <span className="block text-xs font-medium text-slate-600">
                  Fotoğraf Kesim Çerçevesi
                </span>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setShape('circle')}
                    className={`py-2 rounded-lg text-xs font-semibold border transition-colors ${
                      shape === 'circle'
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-white text-slate-700 border-slate-200'
                    }`}
                  >
                    Yuvarlak (Önerilen)
                  </button>
                  <button
                    type="button"
                    onClick={() => setShape('rounded')}
                    className={`py-2 rounded-lg text-xs font-semibold border transition-colors ${
                      shape === 'rounded'
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-white text-slate-700 border-slate-200'
                    }`}
                  >
                    Yumuşak Köşe
                  </button>
                  <button
                    type="button"
                    onClick={() => setShape('square')}
                    className={`py-2 rounded-lg text-xs font-semibold border transition-colors ${
                      shape === 'square'
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-white text-slate-700 border-slate-200'
                    }`}
                  >
                    Klasik Kare
                  </button>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200">
              <button
                onClick={onClose}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900"
              >
                Vazgeç
              </button>
              <button
                onClick={handleSave}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5"
              >
                <Check className="w-4 h-4" />
                Kırp ve CV&apos;ye Uygula
              </button>
            </div>
          </div>
        ) : (
          <div className="p-8 rounded-2xl border-2 border-dashed border-slate-200 text-center space-y-2">
            <p className="text-xs font-semibold text-slate-700">
              Henüz bir profil fotoğrafı seçilmedi
            </p>
            <p className="text-[11px] text-slate-500">
              JPG, PNG veya WEBP formatında aydınlık ve sade arka planlı bir fotoğraf yükleyin.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
