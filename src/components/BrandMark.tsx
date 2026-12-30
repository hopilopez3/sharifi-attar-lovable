import React from 'react';

interface Props {
  size?: number;
  gradId?: string;
  className?: string;
}

export const BrandMark: React.FC<Props> = ({ size = 34, gradId = 'shMark', className }) => {
  const height = Math.round(size * (186 / 200));
  const maskId = `${gradId}-mask`;
  return (
    <svg
      width={size}
      height={height}
      viewBox="0 0 200 186"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient id={gradId} x1="18%" y1="0%" x2="82%" y2="100%">
          <stop offset="0%" stopColor="#f8e6b0" />
          <stop offset="38%" stopColor="#dfba69" />
          <stop offset="72%" stopColor="#b98a35" />
          <stop offset="100%" stopColor="#f2d588" />
        </linearGradient>
        <mask id={maskId}>
          <rect width="200" height="186" fill="#fff" />
          <text
            x="100"
            y="153"
            textAnchor="middle"
            fontFamily="Georgia, 'Times New Roman', serif"
            fontSize="86"
            fill="#000"
          >
            S
          </text>
        </mask>
      </defs>
      <path
        d="M100 31C83 51 51 67 40 102C35 119 35 138 35 172H165C165 138 165 119 160 102C149 67 117 51 100 31Z"
        stroke={`url(#${gradId})`}
        strokeWidth="6"
        fill="none"
      />
      <polygon
        points="100,10.5 102.76,20.35 111.67,15.33 106.65,24.24 116.5,27 106.65,29.76 111.67,38.67 102.76,33.65 100,43.5 97.24,33.65 88.33,38.67 93.35,29.76 83.5,27 93.35,24.24 88.33,15.33 97.24,20.35"
        fill={`url(#${gradId})`}
      />
      <path
        d="M100 49C100 49 144 97 144 129C144 153 124.5 169.5 100 169.5C75.5 169.5 56 153 56 129C56 97 100 49 100 49Z"
        fill={`url(#${gradId})`}
        mask={`url(#${maskId})`}
      />
    </svg>
  );
};
