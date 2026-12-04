import React from 'react';

interface SectionHeaderProps {
  prefix: string;
  highlight: string;
  suffix?: string;
  subtitle?: string;
  badge?: React.ReactNode;
  action?: React.ReactNode;
  dashColor?: string;
  className?: string;
  level?: 'h1' | 'h2' | 'h3';
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({
  prefix,
  highlight,
  suffix = '',
  subtitle,
  badge,
  action,
  dashColor = '#FF3B1E',
  className = 'mb-6',
  level = 'h2'
}) => {
  const HeadingTag = level;

  return (
    <div className={`flex flex-col sm:flex-row sm:items-end justify-between gap-4 ${className}`}>
      <div>
        <div
          className="w-7 sm:w-8 h-1 rounded-full mb-2.5"
          style={{ backgroundColor: dashColor }}
        />
        <HeadingTag className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight leading-tight">
          {prefix}{' '}
          <span style={{ color: dashColor }}>{highlight}</span>
          {suffix ? ` ${suffix}` : ''}
        </HeadingTag>
        {subtitle && (
          <p className="text-xs sm:text-sm text-slate-500 mt-1 font-normal">
            {subtitle}
          </p>
        )}
      </div>

      {(badge || action) && (
        <div className="flex items-center gap-3">
          {badge}
          {action}
        </div>
      )}
    </div>
  );
};
