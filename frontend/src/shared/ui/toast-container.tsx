import React from 'react';
import { useShop } from '@/context/ShopContext';
import { CheckCircle2, AlertTriangle, XCircle, Info, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useShop();

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0">
      <AnimatePresence>
        {toasts.map((toast) => {
          const iconConfig = {
            success: {
              icon: CheckCircle2,
              border: 'border-emerald-500/20',
              bg: 'bg-[#09090B]/95',
              badgeBg: 'bg-emerald-500/20 text-emerald-400'
            },
            error: {
              icon: XCircle,
              border: 'border-red-500/20',
              bg: 'bg-[#09090B]/95',
              badgeBg: 'bg-[#FF3B1E]/20 text-[#FF3B1E]'
            },
            warning: {
              icon: AlertTriangle,
              border: 'border-amber-500/20',
              bg: 'bg-[#09090B]/95',
              badgeBg: 'bg-amber-500/20 text-amber-400'
            },
            info: {
              icon: Info,
              border: 'border-red-500/20',
              bg: 'bg-[#09090B]/95',
              badgeBg: 'bg-red-500/20 text-zinc-400'
            }
          }[toast.type];

          const IconComponent = iconConfig.icon;

          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 16, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.15 } }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className={`pointer-events-auto flex items-start gap-3 p-3.5 rounded-2xl border ${iconConfig.border} ${iconConfig.bg} text-white shadow-xl shadow-zinc-950/20 backdrop-blur-md`}
            >
              <div className={`p-2 rounded-xl shrink-0 ${iconConfig.badgeBg}`}>
                <IconComponent className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0 pr-1">
                <p className="text-xs font-bold leading-tight">{toast.title}</p>
                <p className="text-xs text-zinc-400 mt-0.5 leading-relaxed">{toast.message}</p>
              </div>
              <button
                type="button"
                onClick={() => removeToast(toast.id)}
                className="text-zinc-500 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors shrink-0"
                aria-label="Cerrar notificación"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
};
