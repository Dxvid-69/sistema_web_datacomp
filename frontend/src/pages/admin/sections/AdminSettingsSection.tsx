import React, { useState, useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { adminApi } from '@/entities/admin/api/admin.api';
import { ConfiguracionTienda } from '@/shared/types';

const DEFAULT_STORE_CONFIG: ConfiguracionTienda = {
  id: 1,
  nombre: 'Datacomp E-Commerce Perú',
  slug: 'datacomp-pe',
  razon_social: 'DATACOMP PERU S.A.C.',
  ruc: '20601248911',
  email_contacto: 'contacto@datacomp.pe',
  telefono: '+51 1 424-8900',
  direccion: 'Av. Garcilaso de la Vega 1348, Cyberplaza Int. 2B-108, Lima',
  moneda: 'PEN',
  zona_horaria: 'America/Lima',
  porcentaje_impuesto: 18,
  estado: 'ACTIVA'
};

const DEFAULT_STORE_SETTINGS = {
  storeName: 'Datacomp E-Commerce Perú',
  legalName: 'DATACOMP PERU S.A.C.',
  ruc: '20601248911',
  address: 'Av. Garcilaso de la Vega 1348, Cyberplaza Int. 2B-108, Lima',
  supportPhone: '+51 1 424-8900',
  supportEmail: 'contacto@datacomp.pe',
  billingEmail: 'facturacion@datacomp.pe',
  freeShippingMinAmount: 199,
  expressShippingCost: 25,
  taxRate: 18,
  activeCurrency: 'PEN (S/)',
  enableYapePlin: true,
  enableCardPayments: true,
  enableBankTransfer: true
};
import { useShop } from '@/context/ShopContext';
import {
  Building2,
  Truck,
  CreditCard,
  Save,
  CheckCircle2,
  Percent,
  MapPin,
  Phone,
  Mail,
  Globe,
  Clock,
  ShieldCheck,
  AlertTriangle
} from 'lucide-react';

export const AdminSettingsSection: React.FC = () => {
  const { addToast } = useShop();
  const queryClient = useQueryClient();
  const [isSaving, setIsSaving] = useState(false);

  const { data: serverSettings } = useQuery({
    queryKey: ['settings'],
    queryFn: () => adminApi.getSettings(),
  });

  const [config, setConfig] = useState<ConfiguracionTienda>(DEFAULT_STORE_CONFIG);
  const [settings, setSettings] = useState(DEFAULT_STORE_SETTINGS);

  useEffect(() => {
    if (serverSettings) {
      setConfig((prev) => ({
        ...prev,
        nombre: serverSettings.name || prev.nombre,
        razon_social: serverSettings.businessName || prev.razon_social,
        ruc: serverSettings.ruc || prev.ruc,
        email_contacto: serverSettings.contactEmail || prev.email_contacto,
        telefono: serverSettings.phone || prev.telefono,
        direccion: serverSettings.address || prev.direccion,
        porcentaje_impuesto: serverSettings.taxPercentage || prev.porcentaje_impuesto,
      }));
      setSettings((prev) => ({
        ...prev,
        storeName: serverSettings.name || prev.storeName,
        legalName: serverSettings.businessName || prev.legalName,
        ruc: serverSettings.ruc || prev.ruc,
        address: serverSettings.address || prev.address,
        supportPhone: serverSettings.phone || prev.supportPhone,
        supportEmail: serverSettings.contactEmail || prev.supportEmail,
      }));
    }
  }, [serverSettings]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (config.ruc && !/^[0-9]{11}$/.test(config.ruc)) {
      addToast('Error RUC', 'El RUC debe tener exactamente 11 dígitos numéricos.', 'error');
      return;
    }

    setIsSaving(true);
    try {
      await adminApi.updateSettings({
        name: config.nombre,
        businessName: config.razon_social,
        ruc: config.ruc,
        contactEmail: config.email_contacto,
        phone: config.telefono,
        address: config.direccion,
        taxPercentage: Number(config.porcentaje_impuesto),
        status: config.estado,
      });
      await queryClient.invalidateQueries({ queryKey: ['settings'] });
      addToast(
        'Configuración Actualizada',
        'Configuración de la tienda guardada en base de datos.',
        'success'
      );
    } catch (err: any) {
      addToast(
        'Error al Guardar',
        err?.response?.data?.message || 'No se pudo actualizar la configuración.',
        'error'
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 w-full font-sans">
      {/* 1. Datos Fiscales y Parámetros SQL configuracion_tienda */}
      <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs">
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-red-50 text-[#FF2D1A] flex items-center justify-center">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-slate-900">
                Datos de la Empresa
              </h3>
              <p className="text-xs text-slate-400">
                Información comercial, datos fiscales y contacto
              </p>
            </div>
          </div>

          <span
            className={`text-[10px] font-black px-3 py-1 rounded-full ${
              config.estado === 'ACTIVA'
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                : 'bg-amber-50 text-amber-700 border border-amber-200'
            }`}
          >
            ESTADO: {config.estado}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Nombre Comercial
            </label>
            <input
              type="text"
              required
              value={config.nombre}
              onChange={(e) => setConfig({ ...config, nombre: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:border-[#FF2D1A] outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Razón Social
            </label>
            <input
              type="text"
              required
              value={config.razon_social || ''}
              onChange={(e) => setConfig({ ...config, razon_social: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:border-[#FF2D1A] outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              RUC
            </label>
            <input
              type="text"
              required
              maxLength={11}
              value={config.ruc || ''}
              onChange={(e) => setConfig({ ...config, ruc: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold focus:bg-white focus:border-[#FF2D1A] outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Dirección Fiscal
            </label>
            <input
              type="text"
              required
              value={config.direccion || ''}
              onChange={(e) => setConfig({ ...config, direccion: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:border-[#FF2D1A] outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Email de Contacto
            </label>
            <input
              type="email"
              required
              value={config.email_contacto || ''}
              onChange={(e) => setConfig({ ...config, email_contacto: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:border-[#FF2D1A] outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Teléfono Oficial
            </label>
            <input
              type="text"
              required
              value={config.telefono || ''}
              onChange={(e) => setConfig({ ...config, telefono: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:border-[#FF2D1A] outline-none"
            />
          </div>

          <div className="grid grid-cols-3 gap-3 sm:col-span-2">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Moneda
              </label>
              <input
                type="text"
                readOnly
                value={config.moneda}
                className="w-full px-3 py-2 bg-slate-100 border border-slate-200 rounded-xl text-xs font-bold text-slate-600 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Zona Horaria
              </label>
              <input
                type="text"
                readOnly
                value={config.zona_horaria}
                className="w-full px-3 py-2 bg-slate-100 border border-slate-200 rounded-xl text-xs text-slate-600 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                IGV (%)
              </label>
              <input
                type="number"
                min={0}
                max={30}
                value={config.porcentaje_impuesto}
                onChange={(e) =>
                  setConfig({ ...config, porcentaje_impuesto: parseFloat(e.target.value) || 18 })
                }
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold focus:border-[#FF2D1A] outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Estado de la Plataforma
            </label>
            <select
              value={config.estado}
              onChange={(e) =>
                setConfig({ ...config, estado: e.target.value as 'ACTIVA' | 'MANTENIMIENTO' })
              }
              className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold focus:border-[#FF2D1A] outline-none"
            >
              <option value="ACTIVA">ACTIVA (Tienda pública operativa)</option>
              <option value="MANTENIMIENTO">MANTENIMIENTO (Acceso restringido a admin)</option>
            </select>
          </div>
        </div>
      </div>

      {/* 2. Parámetros de Envíos */}
      <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs">
        <div className="flex items-center gap-2.5 pb-3 mb-4 border-b border-slate-100">
          <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <Truck className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-extrabold text-slate-900">
              Reglas Logísticas y Tarifas
            </h3>
            <p className="text-xs text-slate-400">
              Tarifas y condiciones para despachos locales e interprovinciales
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Monto Mínimo para Envío Gratis (S/)
            </label>
            <input
              type="number"
              min={0}
              value={settings.freeShippingMinAmount}
              onChange={(e) =>
                setSettings({ ...settings, freeShippingMinAmount: Number(e.target.value) })
              }
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:border-[#FF2D1A] outline-none"
            />
            <span className="text-[10px] text-slate-400 mt-1 block">
              Pedidos que superen este monto aplican a envío gratuito
            </span>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Costo Estándar de Envío Express (S/)
            </label>
            <input
              type="number"
              min={0}
              value={settings.expressShippingCost}
              onChange={(e) =>
                setSettings({ ...settings, expressShippingCost: Number(e.target.value) })
              }
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:border-[#FF2D1A] outline-none"
            />
          </div>
        </div>
      </div>

      <div className="flex justify-end pt-2">
        <button
          type="submit"
          className="bg-[#FF2D1A] hover:bg-[#e02614] text-white font-bold text-xs px-6 py-3 rounded-xl shadow-md transition-all flex items-center gap-2 cursor-pointer"
        >
          <Save className="w-4 h-4" />
          <span>Guardar Configuración</span>
        </button>
      </div>
    </form>
  );
};

export const AdminConfiguracionTiendaSection = AdminSettingsSection;
