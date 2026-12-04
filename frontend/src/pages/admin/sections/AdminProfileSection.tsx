import React, { useState } from 'react';
import { Key, Save, ShieldCheck } from 'lucide-react';
import { useShop } from '@/context/ShopContext';
import { useAuth } from '@/context/AuthContext';
import { adminApi } from '@/entities/admin/api/admin.api';

export const AdminProfileSection: React.FC = () => {
  const { addToast } = useShop();
  const { adminUser } = useAuth();

  const [adminName, setAdminName] = useState(adminUser?.name || 'Administrador DataComp');
  const [adminEmail, setAdminEmail] = useState(adminUser?.email || 'admin@datacomp.pe');
  const [adminPhone, setAdminPhone] = useState(adminUser?.phone || '');
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  const [currentPass, setCurrentPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminName.trim()) {
      addToast('Error', 'El nombre es obligatorio.', 'error');
      return;
    }

    setIsSavingProfile(true);
    try {
      if (adminUser?.id) {
        await adminApi.updateUser(adminUser.id, {
          name: adminName.trim(),
          phone: adminPhone.trim() || undefined,
        });
      }
      addToast('Perfil Actualizado', 'Tus datos de perfil se han guardado correctamente.', 'success');
    } catch (err: any) {
      addToast(
        'Error al actualizar',
        err?.response?.data?.message || 'No se pudieron guardar los cambios del perfil.',
        'error'
      );
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleUpdatePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPass.length < 8) {
      addToast('Contraseña corta', 'La nueva contraseña debe tener al menos 8 caracteres.', 'error');
      return;
    }
    if (newPass !== confirmPass) {
      addToast('Error de coincidencia', 'Las contraseñas no coinciden.', 'error');
      return;
    }
    setCurrentPass('');
    setNewPass('');
    setConfirmPass('');
    addToast('Contraseña Actualizada', 'Tu contraseña de acceso ha sido actualizada.', 'success');
  };

  return (
    <div className="space-y-6 w-full">
      {/* Compact Profile Header */}
      <div className="bg-gradient-to-r from-[#09090B] via-[#141419] to-[#09090B] text-white p-6 rounded-3xl border border-zinc-900/40 shadow-lg flex items-center gap-4 sm:gap-5">
        <div className="w-16 h-16 rounded-2xl bg-[#FF3B1E] flex items-center justify-center text-white font-black text-xl shrink-0 shadow-inner">
          {adminName.slice(0, 2).toUpperCase()}
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-xl font-black text-white truncate">{adminName}</h2>
            <span className="text-[10px] font-extrabold uppercase bg-emerald-500/20 text-emerald-300 border border-emerald-400/40 px-2.5 py-0.5 rounded-full flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              Administrador
            </span>
          </div>
          <p className="text-xs text-zinc-300 mt-0.5 truncate">{adminEmail}</p>
        </div>
      </div>

      {/* Essential Profile & Password Forms */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-xs">
          <h3 className="text-sm font-extrabold text-slate-900 mb-1">Información Personal</h3>
          <p className="text-xs text-slate-400 mb-4">Actualiza tu nombre y teléfono de contacto</p>

          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Nombre Completo</label>
              <input
                type="text"
                required
                value={adminName}
                onChange={(e) => setAdminName(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:border-[#09090B] outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Correo Electrónico</label>
              <input
                type="email"
                disabled
                value={adminEmail}
                onChange={(e) => setAdminEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-xs font-medium text-slate-500 outline-none cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Teléfono</label>
              <input
                type="tel"
                value={adminPhone}
                onChange={(e) => setAdminPhone(e.target.value)}
                placeholder="+51 999 888 777"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:border-[#09090B] outline-none"
              />
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                disabled={isSavingProfile}
                className="bg-[#09090B] hover:bg-zinc-800 text-white font-bold text-xs px-5 py-2.5 rounded-xl shadow-xs transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{isSavingProfile ? 'Guardando...' : 'Guardar Cambios'}</span>
              </button>
            </div>
          </form>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-xs">
          <h3 className="text-sm font-extrabold text-slate-900 mb-1">Seguridad de Cuenta</h3>
          <p className="text-xs text-slate-400 mb-4">Actualiza tu contraseña de acceso al panel</p>

          <form onSubmit={handleUpdatePassword} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Contraseña Actual</label>
              <input
                type="password"
                required
                value={currentPass}
                onChange={(e) => setCurrentPass(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:border-[#09090B] outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Nueva Contraseña</label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={newPass}
                  onChange={(e) => setNewPass(e.target.value)}
                  placeholder="Mín. 8 caracteres"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:border-[#09090B] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Confirmar</label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={confirmPass}
                  onChange={(e) => setConfirmPass(e.target.value)}
                  placeholder="Repite la clave"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:border-[#09090B] outline-none"
                />
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                className="bg-[#FF3B1E] hover:bg-[#d92d13] text-white font-bold text-xs px-5 py-2.5 rounded-xl shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Key className="w-3.5 h-3.5" />
                <span>Actualizar Contraseña</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
