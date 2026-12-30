import React from 'react';
import { LangKey } from '../data/catalog';

const LABELS: Record<LangKey, string[]> = {
  en: ['Oud', 'Spice', 'Rose', 'Citrus', 'Amber', 'Musk'],
  bn: ['উদ', 'মসলা', 'গোলাপ', 'সাইট্রাস', 'আম্বর', 'মাস্ক'],
};

interface Props {
  values: [number, number, number, number, number, number];
  overlayValues?: [number, number, number, number, number, number] | null;
  size?: number;
  lang?: LangKey;
}

export const RadarChart: React.FC<Props> = ({
  values,
  overlayValues = null,
  size = 148,
  lang = 'en',
}) => {
  const cx = 80;
  const cy = 76;
  const R = 52;
  const pt = (r: number, i: number): [number, number] => {
    const a = (Math.PI * 2 * i) / 6 - Math.PI / 2;
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  };
  const poly = (arr: number[]) =>
    arr.map((v, i) => pt((R * v) / 100, i).map((n) => n.toFixed(1)).join(',')).join(' ');
  const labels = LABELS[lang] || LABELS.en;

  return (
    <svg viewBox="0 0 160 152" width={size} style={{ margin: '0 auto', display: 'block' }} role="img" aria-label={lang === 'bn' ? '৬-অক্ষের ঘ্রাণ চার্ট' : '6-axis olfactory radar chart'}>
      {[0.35, 0.68, 1].map((f) => (
        <polygon
          key={f}
          points={Array.from({ length: 6 }, (_, i) =>
            pt(R * f, i).map((n) => n.toFixed(1)).join(',')
          ).join(' ')}
          fill="none"
          stroke="rgba(247,241,229,.12)"
          strokeWidth=".8"
        />
      ))}
      {labels.map((label, i) => {
        const [x, y] = pt(R, i);
        const [lx, ly] = pt(R + 15, i);
        return (
          <g key={label}>
            <line
              x1={cx}
              y1={cy}
              x2={x.toFixed(1)}
              y2={y.toFixed(1)}
              stroke="rgba(247,241,229,.1)"
              strokeWidth=".8"
            />
            <text
              x={lx.toFixed(1)}
              y={(ly + 3).toFixed(1)}
              textAnchor="middle"
              fill="#cfc7b7"
              fontSize={lang === 'bn' ? '8.6' : '8.2'}
              fontFamily={lang === 'bn' ? '"Hind Siliguri","Noto Sans Bengali",system-ui,sans-serif' : '"Plus Jakarta Sans",system-ui,sans-serif'}
              letterSpacing={lang === 'bn' ? '0' : '.04em'}
            >
              {label}
            </text>
          </g>
        );
      })}
      {overlayValues && (
        <polygon
          points={poly(overlayValues)}
          fill="rgba(201,76,98,.26)"
          stroke="#eb768c"
          strokeWidth="1.4"
        />
      )}
      <polygon
        points={poly(values)}
        fill="rgba(216,176,91,.3)"
        stroke="#f7df9f"
        strokeWidth="1.8"
      />
    </svg>
  );
};
