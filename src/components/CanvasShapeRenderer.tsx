import React from 'react';
import {
  CanvasElement,
  CanvasShapeElement,
  CanvasShapeKind,
  CanvasTextElement,
} from '../types/cv';

export const SHAPE_PALETTE_ITEMS: {
  shape: CanvasShapeKind;
  label: string;
  category: 'Temel' | 'Dekoratif' | 'Çizgi & Çerçeve';
  defaultW: number;
  defaultH: number;
}[] = [
  { shape: 'rect', label: 'Dikdörtgen Blok', category: 'Temel', defaultW: 240, defaultH: 140 },
  { shape: 'rounded-rect', label: 'Yuvarlak Kart', category: 'Temel', defaultW: 220, defaultH: 120 },
  { shape: 'circle', label: 'Daire', category: 'Temel', defaultW: 140, defaultH: 140 },
  { shape: 'pill', label: 'Kapsül Rozet', category: 'Temel', defaultW: 180, defaultH: 46 },
  { shape: 'arch-top', label: 'Kemer Form (Modern)', category: 'Dekoratif', defaultW: 180, defaultH: 230 },
  { shape: 'triangle', label: 'Üçgen', category: 'Temel', defaultW: 130, defaultH: 120 },
  { shape: 'diamond', label: 'Baklava / Elmas', category: 'Temel', defaultW: 130, defaultH: 130 },
  { shape: 'hexagon', label: 'Altıgen', category: 'Temel', defaultW: 140, defaultH: 130 },
  { shape: 'star', label: 'Yıldız', category: 'Dekoratif', defaultW: 90, defaultH: 90 },
  { shape: 'diagonal-banner', label: 'Çapraz Şerit', category: 'Dekoratif', defaultW: 320, defaultH: 120 },
  { shape: 'corner-ribbon', label: 'Köşe Üçgeni', category: 'Dekoratif', defaultW: 180, defaultH: 180 },
  { shape: 'wave-top', label: 'Üst Dalga Başlık', category: 'Dekoratif', defaultW: 794, defaultH: 130 },
  { shape: 'wave-bottom', label: 'Alt Dalga Şerit', category: 'Dekoratif', defaultW: 794, defaultH: 110 },
  { shape: 'dots-grid', label: 'Nokta Deseni', category: 'Dekoratif', defaultW: 150, defaultH: 120 },
  { shape: 'blob', label: 'Organik Form', category: 'Dekoratif', defaultW: 180, defaultH: 160 },
  { shape: 'arrow-ribbon', label: 'Ok / İlerleme Şeridi', category: 'Dekoratif', defaultW: 260, defaultH: 54 },
  { shape: 'line-divider', label: 'Yatay Çizgi', category: 'Çizgi & Çerçeve', defaultW: 360, defaultH: 16 },
  { shape: 'vertical-accent', label: 'Dikey Vurgu Çubuğu', category: 'Çizgi & Çerçeve', defaultW: 14, defaultH: 280 },
  { shape: 'ring-outline', label: 'Halka Çerçeve', category: 'Çizgi & Çerçeve', defaultW: 150, defaultH: 150 },
  { shape: 'bracket-frame', label: 'Köşe Çerçevesi', category: 'Çizgi & Çerçeve', defaultW: 240, defaultH: 160 },
];

export const ShapeSVG: React.FC<{
  shape: CanvasShapeKind;
  fillColor: string;
  strokeColor?: string;
  strokeWidth?: number;
}> = ({ shape, fillColor, strokeColor = 'none', strokeWidth = 0 }) => {
  switch (shape) {
    case 'rect':
      return (
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="w-full h-full">
          <rect
            x="0"
            y="0"
            width="100"
            height="100"
            fill={fillColor}
            stroke={strokeColor}
            strokeWidth={strokeWidth}
          />
        </svg>
      );
    case 'rounded-rect':
      return (
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="w-full h-full">
          <rect
            x="1"
            y="1"
            width="98"
            height="98"
            rx="14"
            ry="14"
            fill={fillColor}
            stroke={strokeColor}
            strokeWidth={strokeWidth}
          />
        </svg>
      );
    case 'circle':
      return (
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="w-full h-full">
          <ellipse
            cx="50"
            cy="50"
            rx="49"
            ry="49"
            fill={fillColor}
            stroke={strokeColor}
            strokeWidth={strokeWidth}
          />
        </svg>
      );
    case 'pill':
      return (
        <svg viewBox="0 0 200 60" preserveAspectRatio="none" className="w-full h-full">
          <rect
            x="2"
            y="2"
            width="196"
            height="56"
            rx="28"
            ry="28"
            fill={fillColor}
            stroke={strokeColor}
            strokeWidth={strokeWidth}
          />
        </svg>
      );
    case 'arch-top':
      return (
        <svg viewBox="0 0 100 130" preserveAspectRatio="none" className="w-full h-full">
          <path
            d="M0,50 A50,50 0 0,1 100,50 L100,130 L0,130 Z"
            fill={fillColor}
            stroke={strokeColor}
            strokeWidth={strokeWidth}
          />
        </svg>
      );
    case 'triangle':
      return (
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="w-full h-full">
          <polygon
            points="50,3 97,97 3,97"
            fill={fillColor}
            stroke={strokeColor}
            strokeWidth={strokeWidth}
          />
        </svg>
      );
    case 'diamond':
      return (
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="w-full h-full">
          <polygon
            points="50,2 98,50 50,98 2,50"
            fill={fillColor}
            stroke={strokeColor}
            strokeWidth={strokeWidth}
          />
        </svg>
      );
    case 'hexagon':
      return (
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="w-full h-full">
          <polygon
            points="50,2 94,26 94,74 50,98 6,74 6,26"
            fill={fillColor}
            stroke={strokeColor}
            strokeWidth={strokeWidth}
          />
        </svg>
      );
    case 'star':
      return (
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="w-full h-full">
          <polygon
            points="50,4 63,36 97,38 70,60 79,94 50,75 21,94 30,60 3,38 37,36"
            fill={fillColor}
            stroke={strokeColor}
            strokeWidth={strokeWidth}
          />
        </svg>
      );
    case 'diagonal-banner':
      return (
        <svg viewBox="0 0 200 100" preserveAspectRatio="none" className="w-full h-full">
          <polygon points="0,0 200,0 165,100 0,100" fill={fillColor} />
        </svg>
      );
    case 'corner-ribbon':
      return (
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="w-full h-full">
          <polygon points="0,0 100,0 0,100" fill={fillColor} />
        </svg>
      );
    case 'wave-top':
      return (
        <svg viewBox="0 0 400 100" preserveAspectRatio="none" className="w-full h-full">
          <path
            d="M0,0 L400,0 L400,68 Q300,105 200,72 Q100,40 0,78 Z"
            fill={fillColor}
          />
        </svg>
      );
    case 'wave-bottom':
      return (
        <svg viewBox="0 0 400 100" preserveAspectRatio="none" className="w-full h-full">
          <path
            d="M0,100 L400,100 L400,28 Q300,-5 200,32 Q100,68 0,24 Z"
            fill={fillColor}
          />
        </svg>
      );
    case 'dots-grid':
      return (
        <svg viewBox="0 0 100 80" className="w-full h-full">
          {[12, 31, 50, 69, 88].map((cx) =>
            [12, 31, 50, 69].map((cy) => (
              <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="4.5" fill={fillColor} />
            ))
          )}
        </svg>
      );
    case 'blob':
      return (
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="w-full h-full">
          <path
            d="M46,6 C71,4 92,22 95,48 C98,74 79,95 52,95 C25,95 6,78 5,50 C4,22 21,8 46,6 Z"
            fill={fillColor}
          />
        </svg>
      );
    case 'arrow-ribbon':
      return (
        <svg viewBox="0 0 200 60" preserveAspectRatio="none" className="w-full h-full">
          <polygon points="0,0 175,0 200,30 175,60 0,60 18,30" fill={fillColor} />
        </svg>
      );
    case 'line-divider':
      return (
        <svg viewBox="0 0 200 10" preserveAspectRatio="none" className="w-full h-full">
          <rect x="0" y="3" width="200" height="4" rx="2" fill={fillColor} />
        </svg>
      );
    case 'vertical-accent':
      return (
        <svg viewBox="0 0 10 200" preserveAspectRatio="none" className="w-full h-full">
          <rect x="2" y="0" width="6" height="200" rx="3" fill={fillColor} />
        </svg>
      );
    case 'ring-outline':
      return (
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="w-full h-full">
          <circle
            cx="50"
            cy="50"
            r="43"
            fill="none"
            stroke={fillColor}
            strokeWidth="8"
          />
        </svg>
      );
    case 'bracket-frame':
      return (
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="w-full h-full">
          <path
            d="M20,4 L4,4 L4,22 M80,4 L96,4 L96,22 M4,78 L4,96 L20,96 M96,78 L96,96 L80,96"
            fill="none"
            stroke={fillColor}
            strokeWidth="6"
            strokeLinecap="round"
          />
        </svg>
      );
    default:
      return null;
  }
};

export const renderCanvasElementNode = (
  el: CanvasElement,
  options?: {
    interactive?: boolean;
    isSelected?: boolean;
    onPointerDown?: (e: React.PointerEvent) => void;
    onClick?: (e: React.MouseEvent) => void;
  }
) => {
  const commonStyle: React.CSSProperties = {
    position: 'absolute',
    left: `${el.x}px`,
    top: `${el.y}px`,
    width: `${el.width}px`,
    height: `${el.height}px`,
    opacity: el.opacity ?? 1,
    transform: el.rotation ? `rotate(${el.rotation}deg)` : undefined,
    zIndex: el.layer === 'front' ? 20 : 1,
    pointerEvents: options?.interactive ? 'auto' : 'none',
    cursor: options?.interactive ? 'move' : 'default',
    boxSizing: 'border-box',
  };

  if (el.kind === 'shape') {
    const shapeEl = el as CanvasShapeElement;
    return (
      <div
        key={shapeEl.id}
        style={commonStyle}
        onPointerDown={options?.onPointerDown}
        onClick={options?.onClick}
        className={
          options?.isSelected
            ? 'ring-2 ring-blue-500 ring-offset-1 shadow-xs'
            : ''
        }
      >
        <ShapeSVG
          shape={shapeEl.shape}
          fillColor={shapeEl.fillColor}
          strokeColor={shapeEl.strokeColor}
          strokeWidth={shapeEl.strokeWidth}
        />
      </div>
    );
  }

  const textEl = el as CanvasTextElement;
  return (
    <div
      key={textEl.id}
      style={{
        ...commonStyle,
        color: textEl.color,
        backgroundColor: textEl.bgColor || 'transparent',
        fontSize: `${textEl.fontSize}px`,
        fontWeight: textEl.fontWeight,
        fontStyle: textEl.italic ? 'italic' : 'normal',
        textAlign: textEl.align,
        fontFamily: textEl.fontFamily || "'Plus Jakarta Sans', sans-serif",
        lineHeight: 1.25,
        padding: textEl.bgColor ? '4px 8px' : '2px 4px',
        borderRadius: textEl.bgColor ? '6px' : undefined,
        display: 'flex',
        alignItems: 'center',
        justifyContent:
          textEl.align === 'center'
            ? 'center'
            : textEl.align === 'right'
            ? 'flex-end'
            : 'flex-start',
        wordBreak: 'break-word',
        whiteSpace: 'pre-wrap',
      }}
      onPointerDown={options?.onPointerDown}
      onClick={options?.onClick}
      className={
        options?.isSelected
          ? 'ring-2 ring-blue-500 ring-offset-1 rounded'
          : ''
      }
    >
      <span className="w-full">{textEl.text}</span>
    </div>
  );
};
