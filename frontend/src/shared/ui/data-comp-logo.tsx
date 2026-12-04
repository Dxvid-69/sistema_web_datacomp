import React from 'react';
import logoDark from '@/assets/datacomp-logo-dark.png';
import logoLight from '@/assets/datacomp-logo-light.png';

interface DataCompLogoProps {
  className?: string;
  variant?: 'dark' | 'light';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showSubtitle?: boolean;
  showTagline?: boolean;
}

export const DataCompLogo: React.FC<DataCompLogoProps> = ({
  className = '',
  variant = 'dark',
  size = 'md',
  showSubtitle = false,
  showTagline = false
}) => {
  const isLight = variant === 'light';

  const logoHeight = {
    sm: 'h-8 sm:h-9',
    md: 'h-10 sm:h-11',
    lg: 'h-14 sm:h-16',
    xl: 'h-20 sm:h-24'
  }[size];

  return (
    <div className={`inline-flex flex-col select-none group transition-transform duration-300 hover:scale-102 ${className}`}>
      <img
        src={isLight ? logoLight : logoDark}
        alt="DataComp - Venta de Computadoras y Servicio Técnico"
        className={`${logoHeight} w-auto object-contain shrink-0`}
      />
      {showSubtitle && (
        <span className={`text-[8.5px] font-black tracking-widest uppercase mt-0.5 ${isLight ? 'text-zinc-400' : 'text-zinc-600'}`}>
          Distribuidor Autorizado
        </span>
      )}
      {showTagline && (
        <span className={`text-[8px] font-semibold tracking-wider ${isLight ? 'text-red-400' : 'text-red-600'}`}>
          Hardware Certificado & Soporte Oficial
        </span>
      )}
    </div>
  );
};
