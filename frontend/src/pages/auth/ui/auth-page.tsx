import React, { useState, useEffect, useMemo } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useShop } from '@/context/ShopContext';
import { authApi } from '@/features/auth/api/auth.api';
import { DataCompLogo } from '@/shared/ui';
import { GoogleSignInButton } from '@/features/auth/ui/google-sign-in-button';
import { motion, AnimatePresence } from 'motion/react';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  AlertCircle,
  Check,
  X
} from 'lucide-react';
import setupBg from '@/assets/login-setup-clean.png';

interface AuthViewProps {
  initialMode?: 'login' | 'register';
}

export const AuthView: React.FC<AuthViewProps> = ({ initialMode = 'login' }) => {
  const { login, loginWithGoogle, register } = useAuth();
  const { navigateTo, addToast, activeView } = useShop();

  const [mode, setMode] = useState<'login' | 'register' | 'forgot'>(
    activeView === 'register' || initialMode === 'register' ? 'register' : 'login'
  );

  // Recovery states (solo cuentas nativas)
  const [recoveryStep, setRecoveryStep] = useState<'email' | 'code' | 'password'>('email');
  const [recoveryEmail, setRecoveryEmail] = useState('');
  const [recoveryCode, setRecoveryCode] = useState('');
  const [recoveryNewPassword, setRecoveryNewPassword] = useState('');
  const [recoveryConfirmPassword, setRecoveryConfirmPassword] = useState('');

  useEffect(() => {
    if (activeView === 'register') {
      setMode('register');
    } else if (activeView === 'login') {
      setMode('login');
    }
  }, [activeView]);

  // Form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  useEffect(() => {
    setEmail('');
    setPassword('');
  }, []);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  // Register fields
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [documentType, setDocumentType] = useState<'DNI' | 'CE' | 'RUC'>('DNI');
  const [documentNumber, setDocumentNumber] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showRegisterPassword, setShowRegisterPassword] = useState(false);
  const [showRegisterConfirmPassword, setShowRegisterConfirmPassword] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(true);

  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Password Security Analysis for Register Mode
  const passwordAnalysis = useMemo(() => {
    const hasMinLength = password.length >= 8;
    const hasUpper = /[A-Z]/.test(password);
    const hasLower = /[a-z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    const hasSpecial = /[^A-Za-z0-9]/.test(password);

    const criteriaPassed = [
      hasMinLength,
      (hasUpper && hasLower),
      hasNumber,
      hasSpecial
    ].filter(Boolean).length;

    if (password.length === 0) {
      return {
        score: 0,
        label: 'Sin ingresar',
        textColor: 'text-slate-400',
        badgeBg: 'bg-slate-100 text-slate-500 border border-slate-200',
        barColor: 'bg-slate-200',
        requirements: {
          hasMinLength: false,
          hasUpper: false,
          hasNumber: false,
          hasSpecial: false
        }
      };
    }

    if (password.length < 6 || criteriaPassed <= 1) {
      return {
        score: 1,
        label: 'Débil',
        textColor: 'text-rose-600',
        badgeBg: 'bg-rose-50 text-rose-600 border border-rose-200',
        barColor: 'bg-rose-500',
        requirements: {
          hasMinLength,
          hasUpper,
          hasNumber,
          hasSpecial
        }
      };
    }

    if (criteriaPassed === 2) {
      return {
        score: 2,
        label: 'Media',
        textColor: 'text-amber-600',
        badgeBg: 'bg-amber-50 text-amber-600 border border-amber-200',
        barColor: 'bg-amber-500',
        requirements: {
          hasMinLength,
          hasUpper,
          hasNumber,
          hasSpecial
        }
      };
    }

    if (criteriaPassed === 3) {
      return {
        score: 3,
        label: 'Buena',
        textColor: 'text-blue-600',
        badgeBg: 'bg-blue-50 text-blue-600 border border-blue-200',
        barColor: 'bg-blue-500',
        requirements: {
          hasMinLength,
          hasUpper,
          hasNumber,
          hasSpecial
        }
      };
    }

    return {
      score: 4,
      label: 'Excelente',
      textColor: 'text-emerald-600',
      badgeBg: 'bg-emerald-50 text-emerald-600 border border-emerald-200',
      barColor: 'bg-emerald-500',
      requirements: {
        hasMinLength,
        hasUpper,
        hasNumber,
        hasSpecial
      }
    };
  }, [password]);

  const handleForgotRequestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setIsLoading(true);
    try {
      const res = await authApi.forgotPassword(recoveryEmail.trim());
      if (!res?.ok) {
        setErrorMessage(res?.message || 'No se pudo enviar el código de verificación.');
        return;
      }
      setRecoveryCode('');
      setRecoveryStep('code');
      addToast('Código enviado', res.message, 'info');
    } catch (err: any) {
      setErrorMessage(
        err?.response?.data?.message ||
          err?.detail ||
          err?.message ||
          'No se pudo enviar el código de verificación.',
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyResetCodeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setIsLoading(true);
    try {
      const res = await authApi.verifyResetCode({
        email: recoveryEmail.trim(),
        code: recoveryCode.trim(),
      });
      if (!res?.ok) {
        setErrorMessage(res?.message || 'El código de verificación es incorrecto.');
        return;
      }
      setRecoveryNewPassword('');
      setRecoveryConfirmPassword('');
      setRecoveryStep('password');
      addToast('Código verificado', res.message, 'success');
    } catch (err: any) {
      setErrorMessage(
        err?.response?.data?.message ||
          err?.detail ||
          err?.message ||
          'El código de verificación es incorrecto.',
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    if (recoveryNewPassword.length < 6) {
      setErrorMessage('La nueva contraseña debe tener al menos 6 caracteres.');
      return;
    }
    if (recoveryNewPassword !== recoveryConfirmPassword) {
      setErrorMessage('Las contraseñas no coinciden.');
      return;
    }
    setIsLoading(true);
    try {
      const res = await authApi.resetPassword({
        email: recoveryEmail.trim(),
        code: recoveryCode.trim(),
        newPassword: recoveryNewPassword,
      });
      addToast('Contraseña actualizada', res.message, 'success');
      setEmail(recoveryEmail.trim());
      setPassword('');
      setRecoveryCode('');
      setRecoveryNewPassword('');
      setRecoveryConfirmPassword('');
      setRecoveryStep('email');
      setMode('login');
    } catch (err: any) {
      setErrorMessage(
        err?.response?.data?.message ||
          err?.message ||
          'No se pudo restablecer la contraseña.',
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setIsLoading(true);

    const result = await login(email, password);
    setIsLoading(false);

    if (result.success) {
      addToast(
        '¡Bienvenido de vuelta!',
        'Has iniciado sesión correctamente en DataComp.',
        'success'
      );
      navigateTo('home');
    } else {
      setErrorMessage(result.error || 'Ocurrió un error al iniciar sesión.');
    }
  };

  const handleGoogleCredential = async (credential: string) => {
    setErrorMessage('');
    setIsGoogleLoading(true);
    const result = await loginWithGoogle(credential);
    setIsGoogleLoading(false);

    if (result.success) {
      const displayName = result.user?.firstName || result.user?.name || 'Cliente';
      addToast(
        mode === 'register' ? '¡Cuenta Vinculada con Google!' : '¡Bienvenido a DataComp!',
        `Hola ${displayName}, has ingresado correctamente con tu cuenta de Google.`,
        'success'
      );
      navigateTo('home');
    } else {
      setErrorMessage(result.error || 'No se pudo iniciar sesión con Google.');
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (password.length < 6) {
      setErrorMessage('La contraseña debe contener al menos 6 caracteres.');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage('Las contraseñas no coinciden. Por favor verifícalas.');
      return;
    }

    if (!acceptTerms) {
      setErrorMessage('Debes aceptar las políticas de privacidad y términos para continuar.');
      return;
    }

    setIsLoading(true);
    const result = await register({
      firstName,
      lastName,
      email,
      phone,
      documentType,
      documentNumber,
      password
    });
    setIsLoading(false);

    if (result.success) {
      addToast(
        '¡Cuenta Creada Exitosamente!',
        `Bienvenido a DataComp, ${firstName}. Ya puedes realizar tus compras y hacer seguimiento de tus pedidos.`,
        'success'
      );
      navigateTo('home');
    } else {
      setErrorMessage(result.error || 'Ocurrió un error al registrar tu cuenta.');
    }
  };

  return (
    <div className="h-screen max-h-screen w-full flex flex-col lg:flex-row bg-[#F8FAFC] overflow-hidden select-none">
      {/* ============================================================== */}
      {/* MITAD IZQUIERDA: VISUAL SETUP & HARDWARE (AMPLIADO 58% - 60%)  */}
      {/* ============================================================== */}
      <div className="lg:w-[58%] xl:w-[60%] relative h-full flex flex-col justify-between p-6 sm:p-8 lg:p-10 xl:p-12 overflow-hidden bg-slate-100 order-2 lg:order-1">
        {/* Background Image: Clean High-Resolution Gaming Setup Photography */}
        <div
          className="absolute inset-0 bg-cover bg-center transition-transform duration-700"
          style={{
            backgroundImage: `url(${setupBg})`
          }}
        />

        {/* Subtle white lighting gradient to ensure text readability */}
        <div className="absolute inset-0 bg-gradient-to-r from-white/95 via-white/75 to-transparent lg:w-4/5 pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-t from-white/80 via-transparent to-transparent lg:hidden pointer-events-none" />

        {/* Top brand logo badge */}
        <div className="relative z-10 shrink-0">
          <button
            onClick={() => navigateTo('home')}
            className="inline-flex items-center text-left transition-transform hover:scale-[1.02] cursor-pointer"
          >
            <DataCompLogo size="md" variant="dark" />
          </button>
        </div>

        {/* Center / Left Headline Content matching the user design */}
        <div className="relative z-10 max-w-lg my-auto py-3">
          <span className="text-[10px] sm:text-xs font-bold text-slate-500 tracking-[0.2em] uppercase block mb-2">
            TU ALIADO EN TECNOLOGÍA
          </span>

          <h1 className="text-2xl sm:text-3xl lg:text-[36px] xl:text-[42px] font-black text-slate-900 tracking-tight leading-[1.12] mb-3">
            Hardware de<br />
            Alto Rendimiento,<br />
            <span className="text-[#FF2D1A]">Precisión & Confianza.</span>
          </h1>

          <p className="text-xs sm:text-sm text-slate-600 max-w-md leading-relaxed font-normal">
            Laptops gamer, tarjetas gráficas NVIDIA RTX Serie 50, procesadores y componentes con garantía directa de fábrica.
          </p>
        </div>

        {/* Bottom Partner Brand Badges */}
        <div className="relative z-10 shrink-0 pt-2">
          <div className="flex flex-wrap items-center gap-2.5">
            {/* ASUS ROG & TUF */}
            <div className="bg-white/95 backdrop-blur-sm px-3.5 py-1.5 rounded-xl border border-slate-200/90 shadow-2xs flex items-center gap-1.5 text-xs font-bold text-slate-800">
              <span className="text-[#FF2D1A] font-black">🔥</span>
              <span>ASUS ROG & TUF</span>
            </div>

            {/* NVIDIA RTX */}
            <div className="bg-white/95 backdrop-blur-sm px-3.5 py-1.5 rounded-xl border border-slate-200/90 shadow-2xs flex items-center gap-1.5 text-xs font-bold text-slate-800">
              <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
              <span>
                <strong className="text-emerald-600 font-black">NVIDIA</strong> RTX
              </span>
            </div>

            {/* AMD Ryzen */}
            <div className="bg-white/95 backdrop-blur-sm px-3.5 py-1.5 rounded-xl border border-slate-200/90 shadow-2xs flex items-center gap-1.5 text-xs font-bold text-slate-800">
              <span className="w-2 h-2 rounded-full bg-orange-500 shrink-0" />
              <span>
                <strong className="text-orange-600 font-black">AMD</strong> Ryzen
              </span>
            </div>

            {/* intel Core Ultra */}
            <div className="bg-white/95 backdrop-blur-sm px-3.5 py-1.5 rounded-xl border border-slate-200/90 shadow-2xs flex items-center gap-1.5 text-xs font-bold text-slate-800">
              <span className="w-2 h-2 rounded-full bg-blue-600 shrink-0" />
              <span>
                <strong className="text-blue-600 font-black">intel</strong> Core Ultra
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* MITAD DERECHA: FORMULARIO (AMPLIO, ESPACIOSO Y GENEROSO)       */}
      {/* ============================================================== */}
      <div className="lg:w-[42%] xl:w-[40%] bg-[#F8FAFC] h-full flex flex-col justify-between p-4 sm:p-6 lg:p-7 order-1 lg:order-2 overflow-y-auto relative">
        {/* Top Header: Aligned with Form Card */}
        <div className="flex items-center justify-between gap-3 mb-2 shrink-0 w-full max-w-[520px] xl:max-w-[550px] mx-auto">
          <button
            onClick={() => navigateTo('home')}
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-slate-700 hover:text-slate-900 bg-white hover:bg-slate-50 px-4 py-2 rounded-full border border-slate-200/80 shadow-2xs transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Volver a la tienda</span>
          </button>

          <div className="text-xs sm:text-sm text-slate-600 text-right">
            <span>
              {mode === 'login' ? '¿No tienes cuenta?' : '¿Ya tienes una cuenta?'}
            </span>{' '}
            <button
              type="button"
              onClick={() => {
                setErrorMessage('');
                setMode(mode === 'login' ? 'register' : 'login');
              }}
              className="font-bold text-[#FF2D1A] hover:text-[#E02416] underline underline-offset-4 ml-1 cursor-pointer transition-colors"
            >
              {mode === 'login' ? 'Regístrate aquí' : 'Inicia Sesión aquí'}
            </button>
          </div>
        </div>

        {/* Central White Form Card: Ampliado, espacioso y con tamaño uniforme */}
        <div className="w-full max-w-[520px] xl:max-w-[550px] mx-auto my-auto shrink-0 py-1">
          <div className="bg-white rounded-[32px] sm:rounded-[36px] p-6 sm:p-7 md:p-8 shadow-xs border border-slate-200/80 min-h-[580px] sm:min-h-[595px] flex flex-col justify-start overflow-hidden">
            {/* Top Area: Switcher Tabs & Title Header */}
            <div className="shrink-0 mb-4 sm:mb-4.5">
              {/* Mode Switcher Tabs */}
              <div className="bg-slate-100/90 p-1.5 rounded-full flex items-center mb-3 sm:mb-4">
                <button
                  type="button"
                  onClick={() => {
                    setErrorMessage('');
                    setMode('login');
                  }}
                  className={`py-2 sm:py-2.5 px-4 text-xs sm:text-sm font-bold rounded-full transition-all duration-200 w-1/2 text-center cursor-pointer ${
                    mode === 'login'
                      ? 'bg-[#FF2D1A] text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Iniciar Sesión
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setErrorMessage('');
                    setMode('register');
                  }}
                  className={`py-2 sm:py-2.5 px-4 text-xs sm:text-sm font-bold rounded-full transition-all duration-200 w-1/2 text-center cursor-pointer ${
                    mode === 'register'
                      ? 'bg-[#FF2D1A] text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Crear Cuenta
                </button>
              </div>

              {/* Title & Subtitle con tipografía más grande */}
              <h2 className="text-xl sm:text-2xl md:text-[26px] font-black text-slate-900 tracking-tight leading-tight mb-1 sm:mb-1.5">
                {mode === 'login' ? 'Bienvenido a DataComp' : 'Crear Cuenta en DataComp'}
              </h2>
              <p className="text-xs sm:text-[13px] text-slate-500 leading-relaxed">
                {mode === 'login'
                  ? 'Gestiona tus pedidos, comprobantes y garantías de hardware.'
                  : 'Crea tu cuenta para compras rápidas y seguimiento de envíos en tiempo real.'}
              </p>

              {/* Error Notification */}
              {errorMessage && (
                <div className="mt-2.5 p-2.5 bg-red-50 border border-red-200 rounded-xl flex items-center gap-2 text-red-700 text-xs">
                  <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
                  <span className="flex-1 text-xs font-medium leading-tight">{errorMessage}</span>
                </div>
              )}
            </div>

            {/* Dynamic Body Area: Campos y textos agrandados con distribución natural */}
            <AnimatePresence mode="wait">
              {mode === 'forgot' ? (
                <motion.div
                  key="forgot-form"
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.15 }}
                  className="space-y-4"
                >
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs text-slate-600 leading-relaxed">
                    La recuperación de contraseña aplica únicamente para cuentas registradas con correo y contraseña. Si ingresas con <strong>Google</strong>, usa el botón de Google.
                  </div>

                  {recoveryStep === 'email' ? (
                    <form onSubmit={handleForgotRequestSubmit} className="space-y-4">
                      <div>
                        <label className="block text-xs sm:text-[13px] font-bold text-slate-800 mb-1.5">
                          Correo Electrónico Registrado
                        </label>
                        <div className="relative">
                          <input
                            type="email"
                            required
                            value={recoveryEmail}
                            onChange={(e) => setRecoveryEmail(e.target.value)}
                            placeholder="Ingresa el correo de tu cuenta"
                            className="w-full pl-11 pr-4 py-2.5 sm:py-3 bg-white border border-slate-200 rounded-2xl text-xs sm:text-sm font-medium text-slate-900 focus:border-[#FF2D1A] focus:ring-2 focus:ring-[#FF2D1A]/10 outline-none transition-all placeholder:text-slate-400"
                          />
                          <Mail className="w-4.5 h-4.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        </div>
                      </div>

                      <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full bg-[#FF2D1A] hover:bg-[#E02416] text-white font-bold py-3 sm:py-3.5 px-6 rounded-full shadow-md shadow-red-500/20 text-xs sm:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
                      >
                        <span>{isLoading ? 'Verificando...' : 'Enviar código de recuperación'}</span>
                        <ArrowRight className="w-4.5 h-4.5" />
                      </button>
                    </form>
                  ) : recoveryStep === 'code' ? (
                    <form onSubmit={handleVerifyResetCodeSubmit} className="space-y-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-800 mb-1.5">
                          Código de Verificación
                        </label>
                        <input
                          type="text"
                          required
                          value={recoveryCode}
                          onChange={(e) => setRecoveryCode(e.target.value)}
                          placeholder="Ingresa el código de 6 dígitos enviado a tu correo"
                          className="w-full px-4 py-2.5 sm:py-3 bg-white border border-slate-200 rounded-2xl text-xs sm:text-sm font-mono font-bold text-slate-900 focus:border-[#FF2D1A] outline-none"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full bg-[#FF2D1A] hover:bg-[#E02416] text-white font-bold py-3 px-6 rounded-full shadow-md shadow-red-500/20 text-xs sm:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
                      >
                        <span>{isLoading ? 'Validando código...' : 'Verificar Código'}</span>
                        <ArrowRight className="w-4.5 h-4.5" />
                      </button>
                    </form>
                  ) : (
                    <form onSubmit={handleResetPasswordSubmit} className="space-y-3.5">
                      <div>
                        <label className="block text-xs font-bold text-slate-800 mb-1">
                          Nueva Contraseña
                        </label>
                        <input
                          type="password"
                          required
                          minLength={6}
                          value={recoveryNewPassword}
                          onChange={(e) => setRecoveryNewPassword(e.target.value)}
                          placeholder="Mínimo 6 caracteres"
                          className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-2xl text-xs sm:text-sm font-medium text-slate-900 focus:border-[#FF2D1A] outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-800 mb-1">
                          Confirmar Nueva Contraseña
                        </label>
                        <input
                          type="password"
                          required
                          minLength={6}
                          value={recoveryConfirmPassword}
                          onChange={(e) => setRecoveryConfirmPassword(e.target.value)}
                          placeholder="Repite la nueva contraseña"
                          className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-2xl text-xs sm:text-sm font-medium text-slate-900 focus:border-[#FF2D1A] outline-none"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full bg-[#FF2D1A] hover:bg-[#E02416] text-white font-bold py-3 px-6 rounded-full shadow-md shadow-red-500/20 text-xs sm:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
                      >
                        <span>{isLoading ? 'Actualizando...' : 'Restablecer Contraseña'}</span>
                        <ArrowRight className="w-4.5 h-4.5" />
                      </button>
                    </form>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      setErrorMessage('');
                      setRecoveryStep('email');
                      setMode('login');
                    }}
                    className="w-full text-center text-xs font-bold text-slate-500 hover:text-slate-900 py-1 cursor-pointer"
                  >
                    ← Volver a Iniciar Sesión
                  </button>
                </motion.div>
              ) : mode === 'login' ? (
                /* =================== LOGIN FORM (AGRANDADO Y ESPACIOSO) =================== */
                <motion.form
                  key="login-form"
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.15 }}
                  onSubmit={handleLoginSubmit}
                  autoComplete="off"
                  className="space-y-3.5 sm:space-y-4"
                >
                  {/* Email Field */}
                  <div>
                    <label className="block text-xs sm:text-[13px] font-bold text-slate-800 mb-1.5">
                      Correo Electrónico
                    </label>
                    <div className="relative">
                      <input
                        type="email"
                        name="customer_login_email_input"
                        autoComplete="off"
                        readOnly
                        onFocus={(e) => e.currentTarget.removeAttribute('readonly')}
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Ingresa tu correo electrónico"
                        className="w-full pl-11 pr-4 py-2.5 sm:py-3 bg-white border border-slate-200 rounded-2xl text-xs sm:text-sm font-medium text-slate-900 focus:border-[#FF2D1A] focus:ring-2 focus:ring-[#FF2D1A]/10 outline-none transition-all placeholder:text-slate-400"
                      />
                      <Mail className="w-4.5 h-4.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                  </div>

                  {/* Password Field */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-xs sm:text-[13px] font-bold text-slate-800">
                        Contraseña
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setErrorMessage('');
                          setRecoveryEmail(email);
                          setRecoveryStep('email');
                          setMode('forgot');
                        }}
                        className="text-xs font-medium text-slate-500 hover:text-[#FF2D1A] transition-colors cursor-pointer"
                      >
                        ¿Olvidaste tu contraseña?
                      </button>
                    </div>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        name="customer_login_password_input"
                        autoComplete="new-password"
                        readOnly
                        onFocus={(e) => e.currentTarget.removeAttribute('readonly')}
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Ingresa tu contraseña"
                        className="w-full pl-11 pr-11 py-2.5 sm:py-3 bg-white border border-slate-200 rounded-2xl text-xs sm:text-sm font-medium text-slate-900 focus:border-[#FF2D1A] focus:ring-2 focus:ring-[#FF2D1A]/10 outline-none transition-all placeholder:text-slate-400"
                      />
                      <Lock className="w-4.5 h-4.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer p-0.5"
                      >
                        {showPassword ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
                      </button>
                    </div>
                  </div>

                  {/* Remember Me Checkbox */}
                  <div className="pt-0.5">
                    <label className="flex items-center gap-2.5 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        className="w-4 h-4 rounded text-[#FF2D1A] focus:ring-[#FF2D1A] border-slate-300 accent-[#FF2D1A] cursor-pointer"
                      />
                      <span className="text-xs sm:text-[13px] font-medium text-slate-700">
                        Recordar mi sesión en este dispositivo
                      </span>
                    </label>
                  </div>

                  {/* Actions & Buttons agrandados */}
                  <div className="space-y-2.5 pt-1.5">
                    <button
                      type="submit"
                      disabled={isLoading}
                      className="w-full bg-[#FF2D1A] hover:bg-[#E02416] text-white font-bold py-3 sm:py-3.5 px-6 rounded-full shadow-md shadow-red-500/20 text-xs sm:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-[0.99]"
                    >
                      <span>{isLoading ? 'Iniciando sesión...' : 'Iniciar Sesión'}</span>
                      <ArrowRight className="w-4.5 h-4.5" />
                    </button>

                    <GoogleSignInButton
                      mode="login"
                      disabled={isLoading || isGoogleLoading}
                      onCredential={handleGoogleCredential}
                      onError={(msg) => setErrorMessage(msg)}
                    />
                  </div>
                </motion.form>
              ) : (
                /* =================== REGISTER FORM (AGRANDADO Y ESPACIOSO) =================== */
                <motion.form
                  key="register-form"
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.15 }}
                  onSubmit={handleRegisterSubmit}
                  className="space-y-2.5 sm:space-y-3"
                >
                  {/* Row 1: Nombres & Apellidos */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-xs sm:text-[13px] font-bold text-slate-800 mb-1">
                        Nombres
                      </label>
                      <input
                        type="text"
                        required
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        placeholder="Ej. Juan David"
                        className="w-full px-3.5 py-2 sm:py-2.5 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm font-medium text-slate-900 focus:border-[#FF2D1A] outline-none transition-colors"
                      />
                    </div>
                    <div>
                      <label className="block text-xs sm:text-[13px] font-bold text-slate-800 mb-1">
                        Apellidos
                      </label>
                      <input
                        type="text"
                        required
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        placeholder="Ej. Hurtado Mendoza"
                        className="w-full px-3.5 py-2 sm:py-2.5 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm font-medium text-slate-900 focus:border-[#FF2D1A] outline-none transition-colors"
                      />
                    </div>
                  </div>

                  {/* Row 2: Documento & Número */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <div>
                      <label className="block text-xs sm:text-[13px] font-bold text-slate-800 mb-1">
                        Documento
                      </label>
                      <select
                        value={documentType}
                        onChange={(e) => setDocumentType(e.target.value as any)}
                        className="w-full px-3 py-2 sm:py-2.5 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm font-semibold text-slate-900 focus:border-[#FF2D1A] outline-none cursor-pointer transition-colors"
                      >
                        <option value="DNI">DNI</option>
                        <option value="CE">Carné Ext.</option>
                        <option value="RUC">RUC</option>
                      </select>
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs sm:text-[13px] font-bold text-slate-800 mb-1">
                        Número de Documento
                      </label>
                      <input
                        type="text"
                        required
                        value={documentNumber}
                        onChange={(e) => setDocumentNumber(e.target.value.replace(/\D/g, ''))}
                        placeholder="72849102"
                        maxLength={11}
                        className="w-full px-3.5 py-2 sm:py-2.5 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm font-medium text-slate-900 focus:border-[#FF2D1A] outline-none transition-colors"
                      />
                    </div>
                  </div>

                  {/* Row 3: Correo Electrónico & Teléfono */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-xs sm:text-[13px] font-bold text-slate-800 mb-1">
                        Correo Electrónico
                      </label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="correo@ejemplo.com"
                        className="w-full px-3.5 py-2 sm:py-2.5 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm font-medium text-slate-900 focus:border-[#FF2D1A] outline-none transition-colors"
                      />
                    </div>
                    <div>
                      <label className="block text-xs sm:text-[13px] font-bold text-slate-800 mb-1">
                        Teléfono Móvil
                      </label>
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="987 654 321"
                        className="w-full px-3.5 py-2 sm:py-2.5 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm font-medium text-slate-900 focus:border-[#FF2D1A] outline-none transition-colors"
                      />
                    </div>
                  </div>

                  {/* Row 4: Contraseña & Confirmar Clave */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-xs sm:text-[13px] font-bold text-slate-800 mb-1">
                        Contraseña
                      </label>
                      <div className="relative">
                        <input
                          type={showRegisterPassword ? 'text' : 'password'}
                          required
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Mínimo 8 caracteres"
                          className="w-full pl-3.5 pr-9 py-2 sm:py-2.5 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm font-medium text-slate-900 focus:border-[#FF2D1A] outline-none transition-colors"
                        />
                        <button
                          type="button"
                          onClick={() => setShowRegisterPassword(!showRegisterPassword)}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer p-0.5"
                        >
                          {showRegisterPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="block text-xs sm:text-[13px] font-bold text-slate-800">
                          Confirmar Clave
                        </label>
                        {confirmPassword.length > 0 && (
                          <span
                            className={`text-xs font-bold flex items-center gap-0.5 ${
                              password === confirmPassword ? 'text-emerald-600' : 'text-rose-500'
                            }`}
                          >
                            {password === confirmPassword ? (
                              <>
                                <Check className="w-3 h-3" />
                                <span>Coinciden</span>
                              </>
                            ) : (
                              <>
                                <X className="w-3 h-3" />
                                <span>No coinciden</span>
                              </>
                            )}
                          </span>
                        )}
                      </div>
                      <div className="relative">
                        <input
                          type={showRegisterConfirmPassword ? 'text' : 'password'}
                          required
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          placeholder="Repite tu contraseña"
                          className={`w-full pl-3.5 pr-9 py-2 sm:py-2.5 bg-white border rounded-xl text-xs sm:text-sm font-medium text-slate-900 outline-none transition-colors ${
                            confirmPassword.length > 0
                              ? password === confirmPassword
                                ? 'border-emerald-300 focus:border-emerald-500'
                                : 'border-rose-300 focus:border-rose-500'
                              : 'border-slate-200 focus:border-[#FF2D1A]'
                          }`}
                        />
                        <button
                          type="button"
                          onClick={() => setShowRegisterConfirmPassword(!showRegisterConfirmPassword)}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer p-0.5"
                        >
                          {showRegisterConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* INDICADORES DE SEGURIDAD (SÓLO SI password.length > 0) */}
                  <AnimatePresence>
                    {password.length > 0 && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.18 }}
                        className="overflow-hidden"
                      >
                        <div className="bg-slate-50/90 rounded-2xl p-2.5 sm:p-3 border border-slate-200/80 my-1">
                          {/* Security Header: Label + Dynamic badge */}
                          <div className="flex items-center justify-between text-xs mb-1.5">
                            <span className="font-bold text-slate-700">
                              Seguridad de contraseña:
                            </span>
                            <span
                              className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full transition-colors ${passwordAnalysis.badgeBg}`}
                            >
                              {passwordAnalysis.label}
                            </span>
                          </div>

                          {/* 4-Bar Segmented Progress Bar */}
                          <div className="grid grid-cols-4 gap-2 h-2 w-full mb-2">
                            {[1, 2, 3, 4].map((seg) => (
                              <div
                                key={seg}
                                className={`h-full rounded-full transition-all duration-300 ${
                                  passwordAnalysis.score >= seg
                                    ? passwordAnalysis.barColor
                                    : 'bg-slate-200'
                                }`}
                              />
                            ))}
                          </div>

                          {/* Interactive Requirement Check Pills */}
                          <div className="grid grid-cols-4 gap-1.5 text-[11px]">
                            {/* Min 8 Chars */}
                            <div
                              className={`flex items-center justify-center gap-1 py-1 px-1.5 rounded-lg border transition-colors ${
                                passwordAnalysis.requirements.hasMinLength
                                  ? 'text-emerald-700 bg-emerald-50 border-emerald-200/80 font-bold'
                                  : 'text-slate-500 bg-white/70 border-slate-200/60'
                              }`}
                            >
                              {passwordAnalysis.requirements.hasMinLength ? (
                                <Check className="w-3 h-3 text-emerald-600 shrink-0" />
                              ) : (
                                <span className="w-1.5 h-1.5 rounded-full bg-slate-300 shrink-0" />
                              )}
                              <span className="truncate">8+ car.</span>
                            </div>

                            {/* Uppercase */}
                            <div
                              className={`flex items-center justify-center gap-1 py-1 px-1.5 rounded-lg border transition-colors ${
                                passwordAnalysis.requirements.hasUpper
                                  ? 'text-emerald-700 bg-emerald-50 border-emerald-200/80 font-bold'
                                  : 'text-slate-500 bg-white/70 border-slate-200/60'
                              }`}
                            >
                              {passwordAnalysis.requirements.hasUpper ? (
                                <Check className="w-3 h-3 text-emerald-600 shrink-0" />
                              ) : (
                                <span className="w-1.5 h-1.5 rounded-full bg-slate-300 shrink-0" />
                              )}
                              <span className="truncate">Mayús.</span>
                            </div>

                            {/* Number */}
                            <div
                              className={`flex items-center justify-center gap-1 py-1 px-1.5 rounded-lg border transition-colors ${
                                passwordAnalysis.requirements.hasNumber
                                  ? 'text-emerald-700 bg-emerald-50 border-emerald-200/80 font-bold'
                                  : 'text-slate-500 bg-white/70 border-slate-200/60'
                              }`}
                            >
                              {passwordAnalysis.requirements.hasNumber ? (
                                <Check className="w-3 h-3 text-emerald-600 shrink-0" />
                              ) : (
                                <span className="w-1.5 h-1.5 rounded-full bg-slate-300 shrink-0" />
                              )}
                              <span className="truncate">Número</span>
                            </div>

                            {/* Special Symbol */}
                            <div
                              className={`flex items-center justify-center gap-1 py-1 px-1.5 rounded-lg border transition-colors ${
                                passwordAnalysis.requirements.hasSpecial
                                  ? 'text-emerald-700 bg-emerald-50 border-emerald-200/80 font-bold'
                                  : 'text-slate-500 bg-white/70 border-slate-200/60'
                              }`}
                            >
                              {passwordAnalysis.requirements.hasSpecial ? (
                                <Check className="w-3 h-3 text-emerald-600 shrink-0" />
                              ) : (
                                <span className="w-1.5 h-1.5 rounded-full bg-slate-300 shrink-0" />
                              )}
                              <span className="truncate">Símbolo</span>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Terms & Conditions */}
                  <div className="pt-0.5">
                    <label className="flex items-center gap-2.5 cursor-pointer text-xs sm:text-[13px] text-slate-600 select-none">
                      <input
                        type="checkbox"
                        checked={acceptTerms}
                        onChange={(e) => setAcceptTerms(e.target.checked)}
                        className="w-4 h-4 rounded text-[#FF2D1A] focus:ring-[#FF2D1A] border-slate-300 accent-[#FF2D1A] cursor-pointer"
                      />
                      <span>
                        Acepto las políticas de privacidad y los términos de servicio.
                      </span>
                    </label>
                  </div>

                  {/* Submit Button */}
                  <div className="space-y-2 pt-1">
                    <button
                      type="submit"
                      disabled={isLoading || isGoogleLoading}
                      className="w-full bg-[#FF2D1A] hover:bg-[#E02416] text-white font-bold py-3 sm:py-3.5 px-6 rounded-full shadow-md shadow-red-500/20 text-xs sm:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-[0.99] disabled:opacity-60"
                    >
                      <span>{isLoading ? 'Creando cuenta...' : 'Crear mi cuenta'}</span>
                      <ArrowRight className="w-4.5 h-4.5" />
                    </button>

                    <GoogleSignInButton
                      mode="register"
                      disabled={isLoading || isGoogleLoading}
                      onCredential={handleGoogleCredential}
                      onError={(msg) => setErrorMessage(msg)}
                    />
                  </div>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center pt-2 text-xs text-slate-400 shrink-0 w-full max-w-[520px] xl:max-w-[550px] mx-auto">
          Todos los derechos reservados © {new Date().getFullYear()} DataComp
        </div>
      </div>
    </div>
  );
};
