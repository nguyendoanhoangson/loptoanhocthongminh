import React from 'react';

interface DiamondIconProps {
  className?: string;
  label?: string;
}

export const DiamondIcon: React.FC<DiamondIconProps> = ({
  className = 'w-4 h-4',
  label
}) => {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`inline-block shrink-0 ${className}`}
      aria-hidden={label ? undefined : true}
      aria-label={label}
      role={label ? 'img' : undefined}
    >
      {/* Top Crown Facets */}
      <polygon points="6.2,4 17.8,4 22,9.5 2,9.5" fill="#7DD3FC" />
      <polygon points="6.2,4 12,4 9,9.5 2,9.5" fill="#BAE6FD" />
      <polygon points="9,9.5 12,4 15,9.5" fill="#E0F2FE" />
      <polygon points="15,9.5 12,4 17.8,4 22,9.5" fill="#38BDF8" />

      {/* Bottom Pavilion Facets */}
      <polygon points="2,9.5 9,9.5 12,21" fill="#0EA5E9" />
      <polygon points="9,9.5 15,9.5 12,21" fill="#38BDF8" />
      <polygon points="15,9.5 22,9.5 12,21" fill="#0284C7" />

      {/* Crisp Edge & Internal Facet Lines */}
      <polygon
        points="6.2,4 17.8,4 22,9.5 12,21 2,9.5"
        stroke="#0369A1"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <line x1="2" y1="9.5" x2="22" y2="9.5" stroke="#0369A1" strokeWidth="1" />
      <line x1="9" y1="9.5" x2="12" y2="21" stroke="#0284C7" strokeWidth="0.9" />
      <line x1="15" y1="9.5" x2="12" y2="21" stroke="#0369A1" strokeWidth="0.9" />
      <line x1="9" y1="9.5" x2="12" y2="4" stroke="#7DD3FC" strokeWidth="0.8" />
      <line x1="15" y1="9.5" x2="12" y2="4" stroke="#38BDF8" strokeWidth="0.8" />

      {/* Subtle Specular Sparkle */}
      <path
        d="M17.5 5.2L18 6.4L19.2 6.9L18 7.4L17.5 8.6L17 7.4L15.8 6.9L17 6.4L17.5 5.2Z"
        fill="#FFFFFF"
      />
    </svg>
  );
};
