import React, { useState } from 'react';
import { Envio, EnvioEstado, EnvioModalidad } from '@/shared/types';
import {
  Truck,
  Store,
  Phone,
  Search,
  Save,
  X,
  Edit2,
  FileCheck,
  CheckCircle2
} from 'lucide-react';
import { useShop } from '@/context/ShopContext';
import { motion, AnimatePresence } from 'motion/react';
import { AdminPagination, useAdminPagination } from '@/shared/ui';

interface AdminEnviosSectionProps {
  shipments: Envio[];
  onUpdateShipmentStatus: (pedido_id: string | number, updates: Partial<Envio>) => void;
}

export const AdminEnviosSection: React.FC<AdminEnviosSectionProps> = ({
  shipments,
  onUpdateShipmentStatus
}) => {
  const { addToast } = useShop();

  const [search, setSearch] = useState('');
  const [filterModalidad, setFilterModalidad] = useState<'all' | EnvioModalidad>('all');
  const [filterEstado, setFilterEstado] = useState<string>('all');

  // Modal para despachar / actualizar envío
  const [selectedShipment, setSelectedShipment] = useState<Envio | null>(null);
  const [modalEstado, setModalEstado] = useState<EnvioEstado>('PENDIENTE');
  const [shalomOrden, setShalomOrden] = useState('');
  const [shalomCodigo, setShalomCodigo] = useState('');
  const [observacionEntrega, setObservacionEntrega] = useState('');
  const [evidenciaUrl, setEvidenciaUrl] = useState('');

  const filteredShipments = shipments.filter((s) => {
    const isRetiro = s.modalidad === 'RETIRO' || s.modalidad === 'RETIRO_TIENDA';
    const isEnvio = s.modalidad === 'ENVIO' || s.modalidad === 'SHALOM_AGENCIA';
    const matchesModalidad =
      filterModalidad === 'all'
        ? true
        : filterModalidad === 'RETIRO'
        ? isRetiro
        : isEnvio;
    const matchesEstado = filterEstado === 'all' ? true : s.estado === filterEstado;
    const q = search.toLowerCase();
    const orderId = String(s.pedido_id).toLowerCase();
    const destName = (s.destino_nombre || '').toLowerCase();
    const shalomOrd = (s.shalom_numero_orden || '').toLowerCase();
    const shalomCod = (s.shalom_codigo || '').toLowerCase();
    const matchesSearch =
      orderId.includes(q) || destName.includes(q) || shalomOrd.includes(q) || shalomCod.includes(q);
    return matchesModalidad && matchesEstado && matchesSearch;
  });

  const {
    currentPage,
    setCurrentPage,
    totalPages,
    totalItems,
    paginatedItems: paginatedShipments,
  } = useAdminPagination(filteredShipments, 15, [search, filterModalidad, filterEstado]);

  const isRetiroShipment = (s?: Envio | null) =>
    s?.modalidad === 'RETIRO' || s?.modalidad === 'RETIRO_TIENDA';

  const getEstadoLabel = (estado: EnvioEstado | string, modalidad?: string) => {
    const isRetiro = modalidad === 'RETIRO' || modalidad === 'RETIRO_TIENDA';
    switch (estado) {
      case 'PENDIENTE':
        return 'Pendiente';
      case 'PREPARANDO':
        return 'Preparando';
      case 'LISTO_DESPACHO':
        return isRetiro ? 'Listo para retiro' : 'Listo para despacho';
      case 'ENTREGADO_A_SHALOM':
        return 'Entregado a Shalom';
      case 'ENTREGADO':
      case 'ENTREGADO_CLIENTE':
      case 'RETIRADO_TIENDA':
        return isRetiro ? 'Retirado en sede' : 'Entregado al cliente';
      case 'CANCELADO':
        return 'Cancelado';
      default:
        return estado;
    }
  };

  const getEstadoBadge = (estado: EnvioEstado) => {
    switch (estado) {
      case 'PENDIENTE':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'PREPARANDO':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'LISTO_DESPACHO':
        return 'bg-indigo-50 text-indigo-700 border-indigo-200';
      case 'ENTREGADO_A_SHALOM':
        return 'bg-purple-50 text-purple-700 border-purple-200';
      case 'ENTREGADO':
      case 'ENTREGADO_CLIENTE':
      case 'RETIRADO_TIENDA':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'CANCELADO':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      default:
        return 'bg-slate-100 text-slate-700';
    }
  };

  const handleOpenEdit = (shipment: Envio) => {
    setSelectedShipment(shipment);
    setModalEstado(shipment.estado);
    setShalomOrden(shipment.shalom_numero_orden || '');
    setShalomCodigo(shipment.shalom_codigo || '');
    setObservacionEntrega(shipment.observacion_entrega || '');
    setEvidenciaUrl(shipment.evidencia_entrega_url || '');
  };

  const handleSaveShipment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedShipment) return;

    if (modalEstado === 'ENTREGADO_A_SHALOM' && (!shalomOrden.trim() || !shalomCodigo.trim())) {
      addToast(
        'Datos requeridos',
        'Ingresa el número de orden y código entregados por Shalom.',
        'error',
      );
      return;
    }

    const updates: Partial<Envio> = {
      estado: modalEstado,
      shalom_numero_orden: shalomOrden.trim() || undefined,
      shalom_codigo: shalomCodigo.trim() || undefined,
      observacion_entrega: observacionEntrega.trim() || undefined,
      evidencia_entrega_url: evidenciaUrl.trim() || undefined
    };

    const now = new Date().toISOString();

    if (modalEstado === 'ENTREGADO_A_SHALOM' && !selectedShipment.fecha_entrega_agencia) {
      updates.fecha_entrega_agencia = now;
    }
    if (
      (modalEstado === 'ENTREGADO' ||
        modalEstado === 'ENTREGADO_CLIENTE' ||
        modalEstado === 'RETIRADO_TIENDA') &&
      !selectedShipment.fecha_entrega_cliente
    ) {
      updates.fecha_entrega_cliente = now;
      updates.fecha_retiro_tienda = now;
    }

    onUpdateShipmentStatus(selectedShipment.pedido_id, updates);
    setSelectedShipment(null);
  };

  return (
    <div className="space-y-5 font-sans">
      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-3xl border border-slate-200/90 shadow-2xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por ID de pedido, consignatario, guía o código..."
            className="w-full pl-10 pr-4 py-2 bg-slate-50/70 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-[#FF2D1A] transition-colors"
          />
        </div>

        <div className="flex items-center gap-2">
          <select
            value={filterModalidad}
            onChange={(e) => {
              setFilterModalidad(e.target.value as any);
              setFilterEstado('all');
            }}
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none bg-white text-slate-700 font-medium"
          >
            <option value="all">Todas las Modalidades</option>
            <option value="RETIRO">RETIRO</option>
            <option value="ENVIO">ENVÍO</option>
          </select>

          <select
            value={filterEstado}
            onChange={(e) => setFilterEstado(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none bg-white text-slate-700 font-medium"
          >
            <option value="all">Todos los Estados</option>
            <option value="PENDIENTE">PENDIENTE</option>
            <option value="PREPARANDO">PREPARANDO</option>
            <option value="LISTO_DESPACHO">
              {filterModalidad === 'RETIRO' ? 'LISTO PARA RETIRO' : 'LISTO_DESPACHO'}
            </option>
            {filterModalidad !== 'RETIRO' && (
              <option value="ENTREGADO_A_SHALOM">ENTREGADO_A_SHALOM</option>
            )}
            <option value="ENTREGADO">
              {filterModalidad === 'RETIRO' ? 'RETIRADO EN SEDE' : 'ENTREGADO'}
            </option>
            <option value="CANCELADO">CANCELADO</option>
          </select>
        </div>
      </div>

      {/* Table: Entidad envios */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-500 font-bold">
              <tr>
                <th className="py-3.5 px-4">N° Pedido</th>
                <th className="py-3.5 px-3">Modalidad</th>
                <th className="py-3.5 px-3">Destinatario / Teléfono</th>
                <th className="py-3.5 px-3">Destino</th>
                <th className="py-3.5 px-3">Guía / Clave</th>
                <th className="py-3.5 px-3 text-center">Flete Destino</th>
                <th className="py-3.5 px-3 text-center">Estado</th>
                <th className="py-3.5 px-4 text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedShipments.map((env) => {
                const isEnvio = env.modalidad === 'ENVIO' || env.modalidad === 'SHALOM_AGENCIA';
                return (
                  <tr key={env.pedido_id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-slate-900 text-xs">
                      #{env.pedido_id}
                    </td>

                    <td className="py-3.5 px-3">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${
                          isEnvio
                            ? 'bg-red-50 text-[#FF2D1A] border border-red-200/60'
                            : 'bg-emerald-50 text-emerald-700 border border-emerald-200/60'
                        }`}
                      >
                        {isEnvio ? (
                          <>
                            <Truck className="w-3.5 h-3.5" />
                            <span>ENVÍO</span>
                          </>
                        ) : (
                          <>
                            <Store className="w-3.5 h-3.5" />
                            <span>RETIRO</span>
                          </>
                        )}
                      </span>
                    </td>

                    <td className="py-3.5 px-3">
                      <span className="font-bold text-slate-900 block text-xs">{env.destino_nombre}</span>
                      <span className="text-xs text-slate-500 flex items-center gap-1">
                        <Phone className="w-3 h-3 text-slate-400" />
                        {env.destino_telefono || '—'}
                      </span>
                    </td>

                    <td className="py-3.5 px-3 text-slate-600 text-xs">
                      <span className="font-semibold block text-slate-800">
                        {env.destino_departamento} · {env.destino_distrito || env.destino_provincia || ''}
                      </span>
                      <span className="text-xs text-slate-400 block truncate max-w-xs">
                        {env.destino_direccion}
                      </span>
                    </td>

                    <td className="py-3.5 px-3 text-xs">
                      {env.shalom_numero_orden ? (
                        <div>
                          <span className="font-bold text-[#FF2D1A] block">
                            N° Orden: {env.shalom_numero_orden}
                          </span>
                          {env.shalom_codigo && (
                            <span className="text-xs text-slate-500 block">
                              Código: {env.shalom_codigo}
                            </span>
                          )}
                        </div>
                      ) : (
                        <span className="text-slate-400 text-[11px]">Pendiente de despacho</span>
                      )}
                    </td>

                    <td className="py-3.5 px-3 text-center">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          env.costo_pagadero_destino
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {env.costo_pagadero_destino ? `S/ ${env.costo_pagadero_destino.toFixed(2)} EN DESTINO` : 'PAGADO'}
                      </span>
                    </td>

                    <td className="py-3.5 px-3 text-center">
                      <span
                        className={`text-[10px] font-black px-2.5 py-0.5 rounded-full border ${getEstadoBadge(
                          env.estado
                        )}`}
                      >
                        {getEstadoLabel(env.estado, env.modalidad)}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(env)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-[#09090B] hover:text-white text-slate-700 text-xs font-bold transition-all cursor-pointer"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                        <span>Gestionar</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <AdminPagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={totalItems}
          onPageChange={setCurrentPage}
          itemLabel="envíos"
        />
      </div>

      {/* Modal Editar Envío */}
      <AnimatePresence>
        {selectedShipment && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedShipment(null)}
              className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden z-10"
            >
              <div className="bg-[#09090B] text-white p-5 flex items-center justify-between">
                <div>
                  <h3 className="text-base font-black">
                    Gestionar Envío — Pedido #{selectedShipment.pedido_id}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedShipment(null)}
                  className="p-1.5 text-white/70 hover:text-white rounded-full hover:bg-white/10"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSaveShipment} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Estado de Entrega ({isRetiroShipment(selectedShipment) ? 'Retiro en Sede' : 'Envío por Agencia Shalom'})
                  </label>
                  <select
                    value={modalEstado}
                    onChange={(e) => setModalEstado(e.target.value as EnvioEstado)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-[#FF2D1A]"
                  >
                    {isRetiroShipment(selectedShipment) ? (
                      <>
                        <option value="PENDIENTE">PENDIENTE</option>
                        <option value="PREPARANDO">PREPARANDO (En Almacén)</option>
                        <option value="LISTO_DESPACHO">LISTO PARA RETIRO (En Sede)</option>
                        <option value="ENTREGADO">RETIRADO POR CLIENTE (Conformidad)</option>
                        <option value="CANCELADO">CANCELADO</option>
                      </>
                    ) : (
                      <>
                        <option value="PENDIENTE">PENDIENTE</option>
                        <option value="PREPARANDO">PREPARANDO (En Almacén)</option>
                        <option value="LISTO_DESPACHO">LISTO PARA DESPACHO (Empacado)</option>
                        <option value="ENTREGADO_A_SHALOM">ENTREGADO A SHALOM (En Tránsito)</option>
                        <option value="ENTREGADO">ENTREGADO AL CLIENTE (Conformidad)</option>
                        <option value="CANCELADO">CANCELADO</option>
                      </>
                    )}
                  </select>
                </div>

                {(selectedShipment.modalidad === 'ENVIO' || selectedShipment.modalidad === 'SHALOM_AGENCIA') && (
                  <div className="space-y-3 pt-2 border-t border-slate-100">
                    <p className="text-xs font-bold text-slate-800">
                      Datos de Despacho y Seguimiento Shalom
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-slate-600 mb-1">
                          Número de orden
                        </label>
                        <input
                          type="text"
                          value={shalomOrden}
                          onChange={(e) => setShalomOrden(e.target.value)}
                          className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-[#FF2D1A]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-slate-600 mb-1">
                          Código
                        </label>
                        <input
                          type="text"
                          value={shalomCodigo}
                          onChange={(e) => setShalomCodigo(e.target.value)}
                          className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-[#FF2D1A]"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {(modalEstado === 'ENTREGADO' ||
                  modalEstado === 'ENTREGADO_CLIENTE' ||
                  modalEstado === 'RETIRADO_TIENDA') && (
                  <div className="space-y-3 pt-2 border-t border-slate-100">
                    <p className="text-xs font-bold text-slate-800 flex items-center gap-1.5 text-emerald-700">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Evidencia y Conformidad de Entrega</span>
                    </p>

                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1">
                        Observación de Recepción
                      </label>
                      <input
                        type="text"
                        value={observacionEntrega}
                        onChange={(e) => setObservacionEntrega(e.target.value)}
                        placeholder="Ej. Entregado a titular con DNI verificado en ventanilla"
                        className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1">
                        URL de Evidencia o Guía Firmada
                      </label>
                      <input
                        type="text"
                        value={evidenciaUrl}
                        onChange={(e) => setEvidenciaUrl(e.target.value)}
                        placeholder="https://..."
                        className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none"
                      />
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setSelectedShipment(null)}
                    className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 text-xs font-bold text-white bg-[#FF2D1A] hover:bg-[#e02614] rounded-xl shadow-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    <span>Guardar</span>
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
