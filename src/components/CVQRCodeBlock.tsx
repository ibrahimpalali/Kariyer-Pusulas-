import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { CVQRCodeConfig } from '../types/cv';

interface CVQRCodeBlockProps {
  config: CVQRCodeConfig;
  primaryColor: string;
  textColor?: string;
  compact?: boolean;
  onDarkBackground?: boolean;
}

export function normalizeQRUrl(raw: string): string {
  const trimmed = (raw || '').trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed) || /^mailto:/i.test(trimmed)) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

export const CVQRCodeBlock: React.FC<CVQRCodeBlockProps> = ({
  config,
  primaryColor,
  textColor = '#0f172a',
  compact = false,
  onDarkBackground = false,
}) => {
  const [dataUrl, setDataUrl] = useState<string>('');
  const normalizedUrl = normalizeQRUrl(config.url);
  const safeSize = Math.max(44, Math.min(110, config.sizePx || 64));

  useEffect(() => {
    let active = true;
    if (!config.enabled || !normalizedUrl) {
      setDataUrl('');
      return;
    }

    QRCode.toDataURL(normalizedUrl, {
      width: Math.round(safeSize * 3),
      margin: 1,
      errorCorrectionLevel: 'M',
      color: {
        dark: primaryColor && /^#[0-9a-fA-F]{6}$/.test(primaryColor) ? primaryColor : '#0f172a',
        light: '#ffffff',
      },
    })
      .then((url) => {
        if (active) setDataUrl(url);
      })
      .catch(() => {
        if (active) setDataUrl('');
      });

    return () => {
      active = false;
    };
  }, [config.enabled, normalizedUrl, primaryColor, safeSize]);

  if (!config.enabled || !normalizedUrl || !dataUrl) {
    return null;
  }

  return (
    <div
      className={`inline-flex flex-col items-center justify-center rounded-lg shrink-0 ${
        compact ? 'p-1' : 'p-1.5'
      }`}
      style={{
        backgroundColor: onDarkBackground ? '#FFFFFF' : 'rgba(255,255,255,0.96)',
        border: `1px solid ${onDarkBackground ? 'rgba(255,255,255,0.4)' : `${primaryColor}33`}`,
        boxShadow: '0 2px 6px rgba(15, 23, 42, 0.08)',
      }}
      title={normalizedUrl}
    >
      <img
        src={dataUrl}
        alt={config.label || 'Dijital Portfolyo QR Kodu'}
        style={{
          width: `${safeSize}px`,
          height: `${safeSize}px`,
          display: 'block',
        }}
      />
      {config.label?.trim() && (
        <span
          className="mt-0.5 font-semibold text-center leading-tight max-w-[96px] truncate"
          style={{
            fontSize: compact ? '7.5px' : '8px',
            color: onDarkBackground ? primaryColor : textColor,
          }}
        >
          {config.label.trim()}
        </span>
      )}
    </div>
  );
};
