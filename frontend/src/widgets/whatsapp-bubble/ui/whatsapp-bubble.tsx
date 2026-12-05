import React from 'react';
import { apiConfig } from '@/shared/config/api.config';

interface WhatsAppBubbleProps {
  phoneNumber?: string;
  defaultMessage?: string;
}

export const WhatsAppBubble: React.FC<WhatsAppBubbleProps> = ({
  phoneNumber,
  defaultMessage = 'Hola DataComp, deseo información sobre sus productos.',
}) => {
  const rawPhone = (phoneNumber ?? apiConfig.whatsappNumber ?? '').replace(/[^\d]/g, '');
  const href = rawPhone
    ? `https://wa.me/${rawPhone}?text=${encodeURIComponent(defaultMessage)}`
    : undefined;

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!href) {
      e.preventDefault();
    }
  };

  return (
    <a
      href={href || '#whatsapp'}
      target={href ? '_blank' : undefined}
      rel={href ? 'noopener noreferrer' : undefined}
      onClick={handleClick}
      aria-label="Contactar por WhatsApp"
      title="Chatea con nosotros por WhatsApp"
      className="fixed bottom-5 right-5 z-40 group flex items-center gap-2.5 bg-[#25D366] hover:bg-[#1ebe5d] text-white rounded-full p-3.5 sm:px-4 sm:py-3 shadow-lg shadow-emerald-600/30 transition-all duration-200 hover:scale-105 active:scale-95"
    >
      <svg className="w-6 h-6 shrink-0 fill-current" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.46 0 .09 5.37.09 11.97c0 2.11.55 4.17 1.6 5.98L0 24l6.22-1.63a11.94 11.94 0 0 0 5.84 1.5h.01c6.6 0 11.97-5.37 11.97-11.97 0-3.2-1.25-6.2-3.52-8.42ZM12.06 21.86h-.01a9.89 9.89 0 0 1-5.04-1.38l-.36-.21-3.69.97.99-3.6-.24-.37a9.88 9.88 0 0 1-1.52-5.3c0-5.46 4.44-9.9 9.9-9.9 2.64 0 5.13 1.03 7 2.9a9.84 9.84 0 0 1 2.9 7c0 5.46-4.44 9.9-9.93 9.9Zm5.43-7.42c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.22 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.22 1.36.19 1.87.11.57-.08 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35Z" />
      </svg>
      <span className="hidden sm:inline text-xs font-bold tracking-wide pr-0.5">
        WhatsApp
      </span>
    </a>
  );
};
