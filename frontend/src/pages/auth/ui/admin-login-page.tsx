import React, { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useShop } from '@/context/ShopContext';
import { motion, AnimatePresence } from 'motion/react';
import {
  Lock,
  Mail,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  AlertCircle
} from 'lucide-react';
import adminLoginBg from '@/assets/admin-login-bg.jpg';
import logoDark from '@/assets/datacomp-logo-dark.png';

export const AdminLoginView: React.FC = () => {
  const { loginAdmin, isAdmin } = useAuth();
  const { navigateTo, addToast } = useShop();

  React.useEffect(() => {
    if (isAdmin) {
      navigateTo('admin');
    }
  }, [isAdmin]);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  React.useEffect(() => {
    setEmail('');
    setPassword('');
  }, []);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleAdminSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    const inputEmail = email.trim();
    const inputPassword = password;

    if (!inputEmail || !inputPassword) {
      setErrorMessage('Por favor ingresa tu correo electrónico y contraseña.');
      return;
    }

    setIsLoading(true);
    const result = await loginAdmin(inputEmail, inputPassword);
    setIsLoading(false);

    if (result.success && result.user?.role === 'admin') {
      addToast(
        'Acceso Concedido a Administración',
        'Bienvenido al Panel de Control de DataComp.',
        'success'
      );
      navigateTo('admin');
    } else if (result.success && result.user?.role !== 'admin') {
      setErrorMessage(
        'La cuenta ingresada no cuenta con privilegios de Administrador. Accede con credenciales autorizadas.'
      );
    } else {
      setErrorMessage(
        result.error || 'Credenciales inválidas. Verifica tu correo y contraseña.'
      );
    }
  };

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center p-4 sm:p-6 overflow-hidden font-sans select-none selection:bg-[#FF2D1A] selection:text-white">
      {/* ============================================================== */}
      {/* FONDO ABSTRACTO 3D VIDRIO & ESFERAS ROJAS (IDÉNTICO A LA FOTO) */}
      {/* ============================================================== */}
      <div
        className="absolute inset-0 bg-cover bg-center transition-transform duration-1000 scale-[1.01]"
        style={{
          backgroundImage: `url(${adminLoginBg})`
        }}
      />

      {/* Sutil halo ambiental suave */}
      <div className="absolute inset-0 bg-radial-gradient from-white/20 via-transparent to-slate-900/10 pointer-events-none" />

      {/* Botón sutil flotante superior: Volver a la tienda */}
      <button
        type="button"
        onClick={() => navigateTo('home')}
        className="absolute top-4 left-4 sm:top-6 sm:left-6 inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900 bg-white/70 hover:bg-white/95 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-white/80 shadow-2xs transition-all cursor-pointer z-20 active:scale-95"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Volver a la tienda</span>
      </button>

      {/* ============================================================== */}
      {/* CARD CENTRAL DE LOGIN ADMINISTRATIVO (ESTRUCTURA IDÉNTICA)     */}
      {/* ============================================================== */}
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 w-full max-w-[420px] sm:max-w-[430px]"
      >
        <div className="bg-white/85 sm:bg-white/90 backdrop-blur-2xl rounded-[32px] sm:rounded-[36px] p-7 sm:p-9 md:p-10 shadow-[0_25px_60px_-15px_rgba(255,45,26,0.12),0_15px_35px_-5px_rgba(15,23,42,0.08),0_0_0_1px_rgba(255,255,255,0.9)] border border-white/80">
          {/* Logo DataComp (DC con esfera roja en la C y texto inferior) */}
          <div className="flex justify-center mb-3 sm:mb-4">
            <img
              src={logoDark}
              alt="DataComp"
              className="h-14 sm:h-16 w-auto object-contain"
            />
          </div>

          {/* Título de Acceso */}
          <h1 className="text-xl sm:text-[22px] font-black text-slate-900 tracking-tight text-center mb-1">
            Acceso administrativo
          </h1>

          {/* Subtítulo descriptivo de 2 líneas */}
          <p className="text-xs sm:text-[13px] text-slate-500 text-center leading-relaxed mb-5 sm:mb-6 font-normal">
            Ingresa tus credenciales para acceder<br className="hidden sm:inline" /> al sistema de administración.
          </p>

          {/* Notificación de Error (si ocurre) */}
          <AnimatePresence>
            {errorMessage && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden mb-4"
              >
                <div className="p-2.5 sm:p-3 bg-red-50/90 border border-red-200/80 rounded-2xl flex items-center gap-2 text-red-700 text-xs">
                  <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
                  <span className="flex-1 font-medium leading-tight">{errorMessage}</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Formulario de Inicio de Sesión */}
          <form onSubmit={handleAdminSubmit} autoComplete="off" className="space-y-4">
            {/* Campo 1: Correo electrónico */}
            <div>
              <label className="block text-xs sm:text-[12.5px] font-bold text-slate-800 mb-1.5">
                Correo electrónico
              </label>
              <div className="relative">
                <Mail className="w-4.5 h-4.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="email"
                  name="admin_email_input"
                  autoComplete="off"
                  readOnly
                  onFocus={(e) => e.currentTarget.removeAttribute('readonly')}
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Ingresa tu correo electrónico"
                  className="w-full pl-10 pr-4 py-2.5 sm:py-3 bg-white/90 border border-slate-200/90 rounded-2xl text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#FF2D1A] focus:ring-2 focus:ring-[#FF2D1A]/10 outline-none transition-all shadow-2xs"
                />
              </div>
            </div>

            {/* Campo 2: Contraseña */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs sm:text-[12.5px] font-bold text-slate-800">
                  Contraseña
                </label>
                <button
                  type="button"
                  onClick={() =>
                    addToast(
                      'Recuperación de credenciales',
                      'Por protocolos de seguridad corporativa, contacta al administrador de infraestructura para restablecer tu clave.',
                      'info'
                    )
                  }
                  className="text-xs sm:text-[11.5px] font-semibold text-[#FF2D1A] hover:text-[#E02416] transition-colors cursor-pointer"
                >
                  ¿Olvidaste tu contraseña?
                </button>
              </div>
              <div className="relative">
                <Lock className="w-4.5 h-4.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="admin_password_input"
                  autoComplete="new-password"
                  readOnly
                  onFocus={(e) => e.currentTarget.removeAttribute('readonly')}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Ingresa tu contraseña"
                  className="w-full pl-10 pr-10 py-2.5 sm:py-3 bg-white/90 border border-slate-200/90 rounded-2xl text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#FF2D1A] focus:ring-2 focus:ring-[#FF2D1A]/10 outline-none transition-all shadow-2xs"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer p-0.5"
                  tabIndex={-1}
                  aria-label={showPassword ? 'Ocultar contraseña' : 'Ver contraseña'}
                >
                  {showPassword ? (
                    <EyeOff className="w-4.5 h-4.5" />
                  ) : (
                    <Eye className="w-4.5 h-4.5" />
                  )}
                </button>
              </div>
            </div>

            {/* Checkbox: Recordar mi sesión */}
            <div className="pt-0.5">
              <label className="flex items-center gap-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded text-[#FF2D1A] focus:ring-[#FF2D1A] border-slate-300 accent-[#FF2D1A] cursor-pointer"
                />
                <span className="text-xs sm:text-[12.5px] font-medium text-slate-700">
                  Recordar mi sesión en este dispositivo
                </span>
              </label>
            </div>

            {/* Botón de Envío: Ingresar al panel → */}
            <div className="pt-1">
              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-[#FF2D1A] hover:bg-[#E02416] active:scale-[0.99] text-white font-bold py-3 sm:py-3.5 px-6 rounded-full shadow-lg shadow-red-500/25 hover:shadow-red-500/35 text-xs sm:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <span>{isLoading ? 'Ingresando...' : 'Ingresar al panel'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>
        </div>
      </motion.div>
    </div>
  );
};
