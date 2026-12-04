import React, { useState } from 'react';
import { useShop } from '@/context/ShopContext';
import { DataCompLogo } from '@/shared/ui';
import logoLight from '@/assets/datacomp-logo-light.png';
import { MessageSquare, Phone, BookOpen, ShieldCheck, X, FileText, CheckCircle2, CreditCard } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const Footer: React.FC = () => {
  const { navigateTo, addToast } = useShop();
  const [isClaimsModalOpen, setIsClaimsModalOpen] = useState(false);
  const [claimType, setClaimType] = useState<'queja' | 'reclamo'>('reclamo');
  const [claimSent, setClaimSent] = useState(false);

  const handleSubmitClaim = (e: React.FormEvent) => {
    e.preventDefault();
    setClaimSent(true);
    addToast('Reclamo Registrado', 'Hemos generado tu hoja de reclamación oficial. Te enviaremos copia por correo.', 'success');
    setTimeout(() => {
      setIsClaimsModalOpen(false);
      setClaimSent(false);
    }, 2500);
  };

  return (
    <footer className="bg-[#09090B] text-slate-300 text-xs border-t border-zinc-800 mt-16 relative">
      {/* Main Footer Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
          {/* Col 1: Comunícate con nosotros (4 Cols) */}
          <div className="lg:col-span-4 space-y-6 lg:pr-8 lg:border-r border-zinc-800">
            {/* Title in white */}
            <h3 className="font-black text-white text-base tracking-tight">
              Comunícate con nosotros
            </h3>

            <div className="space-y-5">
              {/* Asistente virtual */}
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white shrink-0 mt-0.5 border border-white/15">
                  <MessageSquare className="w-5 h-5 text-slate-200" />
                </div>
                <div>
                  <h4 className="font-bold text-white text-xs">Asistente virtual</h4>
                  <p className="text-slate-400 text-[11px] mt-0.5 leading-tight">
                    Asistencia técnica y comercial las 24 horas
                  </p>
                </div>
              </div>

              {/* Llámanos */}
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white shrink-0 mt-0.5 border border-white/15">
                  <Phone className="w-5 h-5 text-slate-200" />
                </div>
                <div>
                  <h4 className="font-bold text-white text-xs">Llámanos</h4>
                  <p className="text-slate-400 text-[11px] mt-0.5 leading-relaxed">
                    Centro de servicio al cliente en Lima y provincias:{' '}
                    <strong className="text-white block mt-0.5 text-xs">(511) 0 801-00300</strong>
                  </p>
                </div>
              </div>
            </div>

            {/* Micro branding */}
            <div className="pt-2">
              <span className="text-[11px] text-slate-400">
                Sede Central: Av. Garcilaso de la Vega 1348, Cercado de Lima
              </span>
            </div>
          </div>

          {/* Col 2, 3, 4: Categorías de Información (8 Cols) */}
          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-8">
            {/* Atención al cliente */}
            <div>
              <h4 className="font-black text-white text-xs uppercase tracking-wide mb-4">
                Atención al cliente
              </h4>
              <ul className="space-y-2.5 text-slate-400 text-xs">
                <li>
                  <button
                    onClick={() => navigateTo('catalog')}
                    className="hover:text-white transition-colors cursor-pointer text-left"
                  >
                    Tutorial de compra
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => navigateTo('catalog')}
                    className="hover:text-white transition-colors cursor-pointer text-left"
                  >
                    Horario de atención telefónica
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => navigateTo('catalog')}
                    className="hover:text-white transition-colors cursor-pointer text-left"
                  >
                    Preguntas frecuentes
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => navigateTo('order-confirmation')}
                    className="hover:text-white transition-colors cursor-pointer text-left"
                  >
                    Cambios y devoluciones
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => navigateTo('account')}
                    className="hover:text-white transition-colors cursor-pointer text-left"
                  >
                    Comprobante electrónico
                  </button>
                </li>
              </ul>
            </div>

            {/* Nosotros */}
            <div>
              <h4 className="font-black text-white text-xs uppercase tracking-wide mb-4">
                Nosotros
              </h4>
              <ul className="space-y-2.5 text-slate-400 text-xs">
                <li>
                  <button
                    onClick={() => navigateTo('home')}
                    className="hover:text-white transition-colors cursor-pointer text-left"
                  >
                    Conócenos
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => navigateTo('home')}
                    className="hover:text-white transition-colors cursor-pointer text-left"
                  >
                    Trabaja con nosotros
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => navigateTo('home')}
                    className="hover:text-white transition-colors cursor-pointer text-left"
                  >
                    Responsabilidad social
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => navigateTo('home')}
                    className="hover:text-white transition-colors cursor-pointer text-left"
                  >
                    Ventas corporativas
                  </button>
                </li>
              </ul>
            </div>

            {/* Políticas y condiciones */}
            <div>
              <h4 className="font-black text-white text-xs uppercase tracking-wide mb-4">
                Políticas y condiciones
              </h4>
              <ul className="space-y-2.5 text-slate-400 text-xs">
                <li>
                  <button
                    onClick={() => navigateTo('order-confirmation')}
                    className="hover:text-white transition-colors cursor-pointer text-left"
                  >
                    Términos y condiciones
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => navigateTo('order-confirmation')}
                    className="hover:text-white transition-colors cursor-pointer text-left"
                  >
                    Política de privacidad específica
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => navigateTo('order-confirmation')}
                    className="hover:text-white transition-colors cursor-pointer text-left"
                  >
                    Política de datos personales
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => navigateTo('order-confirmation')}
                    className="hover:text-white transition-colors cursor-pointer text-left"
                  >
                    Derecho ARCO y privacidad
                  </button>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* ========================================================
            BOTTOM BAR (MANDATED LAYOUT):
            - LEFT: Medios de pago (Visa, Yape, Plin con imágenes adjuntas)
            - CENTER: Libro de Reclamaciones (imagen adjunta y accionable)
            - RIGHT: Logo o banner oficial
           ======================================================== */}
        <div className="border-t border-zinc-800 mt-10 pt-8 grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
          {/* IZQUIERDA: Formas de Pago con Imágenes Oficiales */}
          <div className="flex flex-col items-center md:items-start text-center md:text-left space-y-2.5">
            <span className="text-[11px] font-black uppercase text-white tracking-wider block">
              Medios de Pago Aceptados
            </span>
            <div className="flex items-center gap-3 flex-wrap justify-center md:justify-start">
              {/* Visa Badge */}
              <div className="bg-white rounded-xl px-2.5 py-1.5 flex items-center justify-center shadow-xs border border-white/20 h-10 w-16">
                <span className="font-black text-blue-900 italic tracking-tighter text-sm">
                  VISA
                </span>
              </div>

              {/* Yape Image */}
              <div className="rounded-xl overflow-hidden shadow-xs border border-zinc-700 h-10 w-10 bg-[#742384] flex items-center justify-center shrink-0">
                <img
                  src="/assets/yape-logo.png"
                  alt="Yape"
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              </div>

              {/* Plin Image */}
              <div className="rounded-full overflow-hidden shadow-xs border border-teal-500/30 h-10 w-10 bg-[#00BCD4] flex items-center justify-center shrink-0">
                <img
                  src="/assets/plin-logo.jpg"
                  alt="Plin"
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              </div>

              {/* Mastercard Badge */}
              <div className="bg-white rounded-xl px-2.5 py-1.5 flex items-center justify-center gap-0.5 shadow-xs border border-white/20 h-10 w-14">
                <div className="w-3.5 h-3.5 rounded-full bg-red-500 opacity-90" />
                <div className="w-3.5 h-3.5 rounded-full bg-amber-500 -ml-1.5 opacity-90" />
              </div>
            </div>
            <p className="text-[10px] text-slate-400">
              Transferencias, tarjetas y pagos digitales 100% seguros y cifrados.
            </p>
          </div>

          {/* CENTRO: Libro de Reclamaciones con Imagen Adjunta y Accionable */}
          <div className="flex flex-col items-center justify-center text-center space-y-2">
            <button
              onClick={() => setIsClaimsModalOpen(true)}
              className="group flex flex-col items-center cursor-pointer p-2 rounded-2xl hover:bg-white/5 transition-all"
              title="Abrir Libro de Reclamaciones Virtual"
            >
              <div className="bg-white p-2 rounded-2xl shadow-md border border-white/30 group-hover:scale-105 transition-transform duration-200">
                <img
                  src="/assets/libro-reclamaciones.jpg"
                  alt="Libro de Reclamaciones DataComp"
                  className="h-14 sm:h-16 w-auto object-contain"
                  loading="lazy"
                />
              </div>
              <span className="text-[10px] text-white font-bold mt-1.5 group-hover:underline">
                Libro de Reclamaciones Virtual
              </span>
              <span className="text-[9px] text-slate-400">
                Conforme al Código de Protección al Consumidor (Ley N° 29571)
              </span>
            </button>
          </div>

          {/* DERECHA: Logo Oficial Directo (Sin borde ni card, tamaño grande) */}
          <div className="flex flex-col items-center md:items-end text-center md:text-right space-y-2">
            <img
              src={logoLight}
              alt="DataComp - Distribuidor Oficial Autorizado"
              className="h-14 sm:h-18 md:h-22 w-auto object-contain shrink-0 transition-transform duration-300 hover:scale-105 cursor-pointer bg-transparent"
              onClick={() => navigateTo('home')}
              loading="lazy"
            />
            <div className="flex items-center gap-1.5 mt-1">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <span className="text-[11px] font-black uppercase text-zinc-200 tracking-wider">
                Distribuidor Oficial Autorizado
              </span>
            </div>
            <p className="text-[10px] text-slate-400 max-w-xs">
              Hardware certificado con garantía oficial y soporte local en el Perú.
            </p>
          </div>
        </div>
      </div>

      {/* Bottom Copyright Row */}
      <div className="border-t border-zinc-800 py-4 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-slate-400 text-[11px]">
          <p>© 2026 DataComp Perú S.A.C. RUC 20608945123. Todos los derechos reservados.</p>
          <p className="text-slate-400">Despacho seguro nacional vía Shalom Empresarial y recojo en tiendas oficiales.</p>
        </div>
      </div>

      {/* Modal Accionable de Libro de Reclamaciones */}
      <AnimatePresence>
        {isClaimsModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white text-slate-900 rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl border border-slate-200 relative max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <BookOpen className="w-5 h-5 text-[#09090B]" />
                  <h3 className="text-base font-black text-slate-900">
                    Libro de Reclamaciones Virtual
                  </h3>
                </div>
                <button
                  onClick={() => setIsClaimsModalOpen(false)}
                  className="p-1 rounded-full text-slate-400 hover:text-slate-800 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {claimSent ? (
                <div className="py-8 text-center space-y-3">
                  <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <h4 className="text-base font-black text-slate-900">
                    ¡Reclamación Registrada con Éxito!
                  </h4>
                  <p className="text-xs text-slate-500 max-w-sm mx-auto">
                    Código de registro: <strong>REC-2026-00481</strong>. Hemos enviado la constancia legal a tu correo electrónico. Plazo legal de respuesta: máximo 15 días hábiles.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmitClaim} className="space-y-3.5 mt-4 text-xs">
                  <div className="p-2.5 bg-red-50 rounded-xl text-[11px] text-red-900">
                    DATACOMP TECNOLOGÍA DEL PERÚ S.A.C. · RUC 20608945123 · Av. Garcilaso de la Vega 1348, Lima.
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setClaimType('reclamo')}
                      className={`py-2 text-center rounded-xl font-bold border transition-colors cursor-pointer ${
                        claimType === 'reclamo'
                          ? 'bg-[#09090B] text-white border-[#09090B]'
                          : 'bg-slate-50 text-slate-700 border-slate-200'
                      }`}
                    >
                      Reclamo (Disconformidad con producto)
                    </button>
                    <button
                      type="button"
                      onClick={() => setClaimType('queja')}
                      className={`py-2 text-center rounded-xl font-bold border transition-colors cursor-pointer ${
                        claimType === 'queja'
                          ? 'bg-[#09090B] text-white border-[#09090B]'
                          : 'bg-slate-50 text-slate-700 border-slate-200'
                      }`}
                    >
                      Queja (Disconformidad con atención)
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Nombres y Apellidos</label>
                      <input
                        type="text"
                        required
                        placeholder="Juan David Hurtado"
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-[#09090B]"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">DNI / CE</label>
                      <input
                        type="text"
                        required
                        maxLength={9}
                        placeholder="72849102"
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-[#09090B]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Correo Electrónico</label>
                      <input
                        type="email"
                        required
                        placeholder="tu-email@gmail.com"
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-[#09090B]"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Celular de Contacto</label>
                      <input
                        type="tel"
                        required
                        maxLength={9}
                        placeholder="987654321"
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-[#09090B]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Detalle del Reclamo o Queja</label>
                    <textarea
                      required
                      rows={3}
                      placeholder="Describe claramente los hechos ocurridos..."
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-[#09090B] resize-none"
                    />
                  </div>

                  <div className="pt-2 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setIsClaimsModalOpen(false)}
                      className="px-4 py-2 border border-slate-200 rounded-xl font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 bg-[#09090B] hover:bg-[#FF3B1E] text-white rounded-xl font-bold shadow-xs cursor-pointer"
                    >
                      Enviar Reclamación
                    </button>
                  </div>
                </form>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </footer>
  );
};
