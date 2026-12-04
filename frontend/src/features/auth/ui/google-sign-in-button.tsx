import React, { useEffect, useRef, useState } from 'react';
import { authApi } from '@/features/auth/api/auth.api';
import {
  isValidGoogleClientId,
  loadGoogleIdentityScript,
} from '@/features/auth/lib/google-oauth';
import { apiConfig } from '@/shared/config/api.config';

interface GoogleSignInButtonProps {
  mode: 'login' | 'register';
  disabled?: boolean;
  onCredential: (credential: string) => void;
  onError: (message: string) => void;
}

let cachedResolvedClientId: string | null | undefined;

async function resolveGoogleClientId(): Promise<string | null> {
  if (isValidGoogleClientId(apiConfig.googleClientId)) {
    return apiConfig.googleClientId.trim();
  }
  if (cachedResolvedClientId !== undefined) {
    return cachedResolvedClientId;
  }
  try {
    const cfg = await authApi.getGoogleConfig();
    cachedResolvedClientId =
      cfg.enabled && isValidGoogleClientId(cfg.clientId) ? cfg.clientId.trim() : null;
    return cachedResolvedClientId;
  } catch {
    return null;
  }
}

export const GoogleSignInButton: React.FC<GoogleSignInButtonProps> = ({
  mode,
  disabled = false,
  onCredential,
  onError,
}) => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const buttonHostRef = useRef<HTMLDivElement>(null);
  const onCredentialRef = useRef(onCredential);
  const onErrorRef = useRef(onError);

  onCredentialRef.current = onCredential;
  onErrorRef.current = onError;

  const [status, setStatus] = useState<'loading' | 'ready' | 'unconfigured' | 'error'>('loading');

  useEffect(() => {
    let cancelled = false;

    const mountGoogleButton = async () => {
      const clientId = await resolveGoogleClientId();
      if (cancelled) return;

      if (!clientId) {
        setStatus('unconfigured');
        return;
      }

      try {
        await loadGoogleIdentityScript();
        if (cancelled) return;

        const googleId = window.google?.accounts?.id;
        const host = buttonHostRef.current;
        if (!googleId || !host) {
          setStatus('error');
          return;
        }

        host.innerHTML = '';

        googleId.initialize({
          client_id: clientId,
          callback: (response) => {
            if (response.credential) {
              onCredentialRef.current(response.credential);
            } else {
              onErrorRef.current('Google no devolvió una credencial válida. Intenta nuevamente.');
            }
          },
          auto_select: false,
          cancel_on_tap_outside: true,
          use_fedcm_for_prompt: true,
          use_fedcm_for_button: true,
        });

        const containerWidth = wrapperRef.current?.offsetWidth || 380;
        const buttonWidth = Math.max(240, Math.min(400, containerWidth));

        googleId.renderButton(host, {
          type: 'standard',
          theme: 'outline',
          size: 'large',
          shape: 'pill',
          text: mode === 'register' ? 'continue_with' : 'signin_with',
          logo_alignment: 'center',
          width: buttonWidth,
          locale: 'es',
        });

        setStatus('ready');
      } catch {
        if (!cancelled) {
          setStatus('error');
        }
      }
    };

    mountGoogleButton();

    return () => {
      cancelled = true;
    };
  }, [mode]);

  return (
    <div ref={wrapperRef} className="relative w-full">
      {/* Botón visual con exactamente las mismas dimensiones que el botón principal */}
      <button
        type="button"
        disabled={disabled || status === 'loading'}
        onClick={() => {
          if (status === 'unconfigured') {
            onError(
              'El acceso con Google aún no está configurado. Agrega tu Google Client ID en GOOGLE_CLIENT_ID (backend/.env) y VITE_GOOGLE_CLIENT_ID (frontend/.env).'
            );
          } else if (status === 'error') {
            onError('No se pudo cargar el botón de Google. Recarga la página e intenta nuevamente.');
          }
        }}
        className="w-full bg-white hover:bg-slate-50 text-slate-800 font-bold py-3 sm:py-3.5 px-6 rounded-full border border-slate-200 shadow-2xs text-xs sm:text-sm flex items-center justify-center gap-2.5 transition-all cursor-pointer active:scale-[0.99] disabled:opacity-60"
      >
        <svg className="w-4.5 h-4.5 shrink-0" viewBox="0 0 24 24">
          <path
            fill="#4285F4"
            d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
          />
          <path
            fill="#34A853"
            d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.34 24 12 24z"
          />
          <path
            fill="#FBBC05"
            d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.99 0 12s.45 3.82 1.25 5.42l4.03-3.15z"
          />
          <path
            fill="#EA4335"
            d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.34 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
          />
        </svg>
        <span>
          {status === 'loading'
            ? 'Cargando Google...'
            : mode === 'register'
            ? 'Continuar con Google'
            : 'Acceder con Google'}
        </span>
      </button>

      {/* Capa interactiva oficial de Google GIS (FedCM / iframe sin polling window.closed) */}
      <div
        ref={buttonHostRef}
        className={`absolute inset-0 overflow-hidden rounded-full flex items-center justify-center opacity-[0.001] ${
          status === 'ready' && !disabled ? 'pointer-events-auto cursor-pointer' : 'pointer-events-none hidden'
        }`}
        style={{ transform: 'scale(1.25)' }}
      />
    </div>
  );
};
