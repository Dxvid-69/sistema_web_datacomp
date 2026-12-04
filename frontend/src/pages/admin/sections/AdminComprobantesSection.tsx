import React, { useState } from 'react';
import { Comprobante } from '@/shared/types';
import {
  FileText,
  Search,
  Eye,
  Printer,
  XCircle,
  Download,
  X,
  Building2,
  User,
  Package,
  CreditCard,
  ShieldCheck,
  AlertTriangle,
} from 'lucide-react';
import { useShop } from '@/context/ShopContext';
import { motion, AnimatePresence } from 'motion/react';
import { AdminPagination, useAdminPagination } from '@/shared/ui';
import {
  downloadComprobanteDocument,
  formatPaymentMethod,
  getComprobanteFullCode,
  getComprobanteTipoLabel,
  numeroALetras,
  printComprobanteDocument,
} from '@/shared/lib/comprobante-template';

interface AdminComprobantesSectionProps {
  comprobantes: Comprobante[];
  onAnularComprobante: (id: string | number, motivo: string) => void;
  onNavigateToSeries?: () => void;
}

export const AdminComprobantesSection: React.FC<AdminComprobantesSectionProps> = ({
  comprobantes,
  onAnularComprobante,
  onNavigateToSeries,
}) => {
  const { addToast } = useShop();

  const [search, setSearch] = useState('');
  const [filterTipo, setFilterTipo] = useState<string>('all');
  const [filterEstado, setFilterEstado] = useState<string>('all');

  // Modal Detalle del Comprobante
  const [selectedComprobante, setSelectedComprobante] = useState<Comprobante | null>(null);
  const [busyActionId, setBusyActionId] = useState<string | null>(null);

  // Modal Anulación
  const [anularTarget, setAnularTarget] = useState<Comprobante | null>(null);
  const [motivoAnulacion, setMotivoAnulacion] = useState('');

  const totalFacturado = comprobantes
    .filter((c) => c.estado === 'EMITIDO')
    .reduce((acc, c) => acc + c.total, 0);

  const totalIGV = comprobantes
    .filter((c) => c.estado === 'EMITIDO')
    .reduce((acc, c) => acc + c.impuesto, 0);

  const facturasCount = comprobantes.filter(
    (c) => c.serie_tipo === 'FACTURA' || c.serie_codigo?.startsWith('F')
  ).length;

  const boletasCount = comprobantes.filter(
    (c) => c.serie_tipo === 'BOLETA' || c.serie_codigo?.startsWith('B')
  ).length;

  const filteredComprobantes = comprobantes.filter((c) => {
    const isFactura = c.serie_tipo === 'FACTURA' || c.serie_codigo?.startsWith('F');
    const isBoleta = c.serie_tipo === 'BOLETA' || c.serie_codigo?.startsWith('B');

    const matchesTipo =
      filterTipo === 'all'
        ? true
        : filterTipo === 'FACTURA'
        ? isFactura
        : filterTipo === 'BOLETA'
        ? isBoleta
        : true;

    const matchesEstado = filterEstado === 'all' ? true : c.estado === filterEstado;

    const q = search.toLowerCase();
    const numeroCompleto = getComprobanteFullCode(c).toLowerCase();
    const cliente = c.cliente_nombre.toLowerCase();
    const doc = c.cliente_documento.toLowerCase();
    const orderNo = String(c.pedido_numero || c.pedido_id).toLowerCase();

    const matchesSearch =
      numeroCompleto.includes(q) || cliente.includes(q) || doc.includes(q) || orderNo.includes(q);

    return matchesTipo && matchesEstado && matchesSearch;
  });

  const {
    currentPage,
    setCurrentPage,
    totalPages,
    totalItems,
    paginatedItems: paginatedComprobantes,
  } = useAdminPagination(filteredComprobantes, 15, [search, filterTipo, filterEstado]);

  const handlePrintComprobante = async (comp: Comprobante) => {
    const key = `print-${comp.id}`;
    setBusyActionId(key);
    try {
      await printComprobanteDocument(comp);
    } catch {
      addToast('Error al imprimir', 'No se pudo preparar la vista de impresión del comprobante.', 'error');
    } finally {
      setBusyActionId(null);
    }
  };

  const handleDownloadComprobante = async (comp: Comprobante) => {
    const key = `download-${comp.id}`;
    setBusyActionId(key);
    try {
      const fileName = await downloadComprobanteDocument(comp);
      addToast('Comprobante descargado', `Se descargó ${fileName} correctamente.`, 'success');
    } catch {
      addToast('Error al descargar', 'No se pudo descargar el documento del comprobante.', 'error');
    } finally {
      setBusyActionId(null);
    }
  };

  const handleConfirmAnular = (e: React.FormEvent) => {
    e.preventDefault();
    if (!anularTarget) return;
    if (!motivoAnulacion.trim()) {
      addToast('Error', 'Debes ingresar un motivo de anulación válido para SUNAT.', 'error');
      return;
    }

    onAnularComprobante(anularTarget.id, motivoAnulacion.trim());
    addToast(
      'Comprobante Anulado',
      `Se dio de baja al comprobante ${getComprobanteFullCode(anularTarget)}.`,
      'info'
    );
    if (selectedComprobante && String(selectedComprobante.id) === String(anularTarget.id)) {
      setSelectedComprobante(null);
    }
    setAnularTarget(null);
    setMotivoAnulacion('');
  };

  return (
    <div className="space-y-5 font-sans">
      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-2xs">
          <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">
            Total Facturado Emitido
          </p>
          <h4 className="text-2xl font-black text-slate-900 mt-1 tabular-nums">
            S/ {totalFacturado.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
          </h4>
          <p className="mt-2 text-xs text-slate-400">
            {comprobantes.filter((c) => c.estado === 'EMITIDO').length} comprobantes vigentes
          </p>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-2xs">
          <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">
            IGV Declarable (18%)
          </p>
          <h4 className="text-2xl font-black text-emerald-600 mt-1 tabular-nums">
            S/ {totalIGV.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
          </h4>
          <p className="mt-2 text-xs text-slate-400">Impuesto fiscal discriminado</p>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-2xs">
          <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">
            Distribución de Documentos
          </p>
          <div className="flex items-center gap-3 mt-2">
            <span className="text-xs font-bold px-2.5 py-1 rounded-xl bg-blue-50 text-blue-700">
              {facturasCount} Facturas
            </span>
            <span className="text-xs font-bold px-2.5 py-1 rounded-xl bg-purple-50 text-purple-700">
              {boletasCount} Boletas
            </span>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-3xl border border-slate-200/90 shadow-2xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por Nº comprobante (F001-...), cliente, RUC o pedido..."
            className="w-full pl-10 pr-4 py-2 bg-slate-50/70 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-[#FF2D1A] transition-colors"
          />
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <select
            value={filterTipo}
            onChange={(e) => setFilterTipo(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none bg-white text-slate-700 font-medium"
          >
            <option value="all">Todos los Tipos</option>
            <option value="FACTURA">Solo Facturas (RUC)</option>
            <option value="BOLETA">Solo Boletas (DNI)</option>
          </select>

          <select
            value={filterEstado}
            onChange={(e) => setFilterEstado(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none bg-white text-slate-700 font-medium"
          >
            <option value="all">Todos los Estados</option>
            <option value="EMITIDO">EMITIDO</option>
            <option value="ANULADO">ANULADO</option>
          </select>

          {onNavigateToSeries && (
            <button
              type="button"
              onClick={onNavigateToSeries}
              className="bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs px-3.5 py-2 rounded-xl transition-all flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
            >
              <FileText className="w-4 h-4 text-slate-600" />
              <span>Ver Series</span>
            </button>
          )}
        </div>
      </div>

      {/* Table: comprobantes */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-500 font-bold">
              <tr>
                <th className="py-3.5 px-4">Comprobante</th>
                <th className="py-3.5 px-3">Fecha</th>
                <th className="py-3.5 px-3">Cliente</th>
                <th className="py-3.5 px-3">N° Pedido</th>
                <th className="py-3.5 px-3 text-right">Subtotal</th>
                <th className="py-3.5 px-3 text-right">IGV (18%)</th>
                <th className="py-3.5 px-3 text-right">Total</th>
                <th className="py-3.5 px-3 text-center">Estado</th>
                <th className="py-3.5 px-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedComprobantes.map((comp) => {
                const isAnulado = comp.estado === 'ANULADO';
                const fullCode = getComprobanteFullCode(comp);
                const isFactura =
                  comp.serie_tipo === 'FACTURA' || (comp.serie_codigo || '').startsWith('F');

                return (
                  <tr
                    key={comp.id}
                    className={`hover:bg-slate-50/50 transition-colors ${
                      isAnulado ? 'bg-slate-50/40 text-slate-400' : ''
                    }`}
                  >
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        <span
                          className={`font-bold text-xs px-2 py-0.5 rounded-lg ${
                            isFactura
                              ? 'bg-blue-50 text-blue-700'
                              : 'bg-purple-50 text-purple-700'
                          }`}
                        >
                          {fullCode}
                        </span>
                      </div>
                    </td>

                    <td className="py-3.5 px-3 text-slate-500 text-xs whitespace-nowrap">
                      {new Date(comp.fecha_emision).toLocaleDateString('es-PE')}
                    </td>

                    <td className="py-3.5 px-3 text-xs">
                      <span className="font-bold text-slate-900 block truncate max-w-xs">
                        {comp.cliente_nombre}
                      </span>
                      <span className="text-xs text-slate-500">
                        {comp.cliente_tipo_documento}: {comp.cliente_documento}
                      </span>
                    </td>

                    <td className="py-3.5 px-3">
                      <span className="font-bold text-xs text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md">
                        #{comp.pedido_numero || comp.pedido_id}
                      </span>
                    </td>

                    <td className="py-3.5 px-3 text-right text-slate-600 text-xs tabular-nums">
                      S/ {comp.subtotal.toFixed(2)}
                    </td>

                    <td className="py-3.5 px-3 text-right text-slate-600 text-xs tabular-nums">
                      S/ {comp.impuesto.toFixed(2)}
                    </td>

                    <td className="py-3.5 px-3 text-right font-black text-slate-900 text-xs tabular-nums">
                      S/ {comp.total.toFixed(2)}
                    </td>

                    <td className="py-3.5 px-3 text-center">
                      <span
                        className={`text-[10px] font-black px-2.5 py-0.5 rounded-full border ${
                          isAnulado
                            ? 'bg-rose-50 text-rose-700 border-rose-200'
                            : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        }`}
                      >
                        {comp.estado}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setSelectedComprobante(comp)}
                          className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                          title="Visualizar a detalle el comprobante"
                          aria-label={`Visualizar comprobante ${fullCode}`}
                        >
                          <Eye className="w-4 h-4" />
                        </button>

                        <button
                          type="button"
                          disabled={busyActionId === `print-${comp.id}`}
                          onClick={() => handlePrintComprobante(comp)}
                          className="p-1.5 text-[#FF2D1A] hover:text-white hover:bg-[#FF2D1A] rounded-lg transition-colors cursor-pointer disabled:opacity-50"
                          title="Imprimir / Guardar PDF del comprobante"
                          aria-label={`Imprimir comprobante ${fullCode}`}
                        >
                          <Printer className="w-4 h-4" />
                        </button>
                      </div>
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
          itemLabel="comprobantes"
        />
      </div>

      {/* Modal Detalle Completo del Comprobante */}
      <AnimatePresence>
        {selectedComprobante && (() => {
          const fullCode = getComprobanteFullCode(selectedComprobante);
          const tipoLabel = getComprobanteTipoLabel(selectedComprobante);
          const isAnulado = selectedComprobante.estado === 'ANULADO';
          const opGravada = Number(
            Math.max(0, selectedComprobante.total - selectedComprobante.impuesto).toFixed(2)
          );
          const descuento = Number(selectedComprobante.descuento || 0);
          const subTotalVentas = Number((opGravada + descuento).toFixed(2));
          const items = selectedComprobante.detalles || [];

          return (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setSelectedComprobante(null)}
                className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                className="relative w-full max-w-3xl max-h-[90vh] bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden z-10 flex flex-col"
              >
                {/* Header */}
                <div className="px-6 py-4 border-b border-slate-200 flex items-start justify-between gap-4 shrink-0 bg-slate-50/70">
                  <div>
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <h3 className="text-base font-black text-slate-900 tracking-tight">
                        {tipoLabel}
                      </h3>
                      <span className="text-xs font-black px-2.5 py-0.5 rounded-lg bg-slate-900 text-white">
                        {fullCode}
                      </span>
                      <span
                        className={`text-[10px] font-black px-2.5 py-0.5 rounded-full border ${
                          isAnulado
                            ? 'bg-rose-50 text-rose-700 border-rose-200'
                            : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        }`}
                      >
                        {selectedComprobante.estado}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      Emitido el{' '}
                      {new Date(selectedComprobante.fecha_emision).toLocaleString('es-PE')}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedComprobante(null)}
                    className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-200/70 rounded-xl transition-colors cursor-pointer"
                    aria-label="Cerrar detalle"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Body scrollable */}
                <div className="flex-1 overflow-y-auto p-6 space-y-5">
                  {isAnulado && (
                    <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 flex items-start gap-3">
                      <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                      <div className="text-xs">
                        <p className="font-bold text-rose-800">Comprobante Anulado</p>
                        {selectedComprobante.motivo_anulacion && (
                          <p className="text-rose-700 mt-0.5">
                            Motivo: {selectedComprobante.motivo_anulacion}
                          </p>
                        )}
                        {selectedComprobante.anulado_en && (
                          <p className="text-rose-600/80 text-[11px] mt-0.5">
                            Fecha de baja:{' '}
                            {new Date(selectedComprobante.anulado_en).toLocaleString('es-PE')}
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Grid Emisor + Cliente */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                      <div className="flex items-center gap-2 text-xs font-black text-slate-800 uppercase tracking-wider">
                        <Building2 className="w-3.5 h-3.5 text-slate-500" />
                        <span>Emisor</span>
                      </div>
                      <div className="space-y-1 text-xs">
                        <p className="font-bold text-slate-900">
                          {selectedComprobante.emisor_nombre || 'DATACOMP PERU S.A.C.'}
                        </p>
                        <p className="text-slate-600">
                          <span className="font-semibold text-slate-700">RUC:</span>{' '}
                          {selectedComprobante.emisor_ruc || '20601248911'}
                        </p>
                        <p className="text-slate-600">
                          <span className="font-semibold text-slate-700">Dirección:</span>{' '}
                          {selectedComprobante.emisor_direccion ||
                            'Av. Garcilaso de la Vega 1348, CyberPlaza Int. 2B-108, Cercado de Lima'}
                        </p>
                        <p className="text-slate-600">
                          <span className="font-semibold text-slate-700">Correo:</span>{' '}
                          {selectedComprobante.emisor_email || 'contacto@datacomp.pe'}
                        </p>
                      </div>
                    </div>

                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                      <div className="flex items-center gap-2 text-xs font-black text-slate-800 uppercase tracking-wider">
                        <User className="w-3.5 h-3.5 text-slate-500" />
                        <span>Cliente</span>
                      </div>
                      <div className="space-y-1 text-xs">
                        <p className="font-bold text-slate-900">
                          {selectedComprobante.cliente_nombre}
                        </p>
                        <p className="text-slate-600">
                          <span className="font-semibold text-slate-700">
                            {selectedComprobante.cliente_tipo_documento}:
                          </span>{' '}
                          {selectedComprobante.cliente_documento}
                        </p>
                        <p className="text-slate-600">
                          <span className="font-semibold text-slate-700">Dirección:</span>{' '}
                          {selectedComprobante.cliente_direccion || 'Lima, Perú'}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Datos de Operación */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="p-3 rounded-2xl border border-slate-200 bg-white">
                      <span className="text-[11px] text-slate-400 font-semibold block">
                        N° Pedido
                      </span>
                      <span className="text-xs font-bold text-slate-900 mt-0.5 block">
                        #{selectedComprobante.pedido_numero || selectedComprobante.pedido_id}
                      </span>
                    </div>
                    <div className="p-3 rounded-2xl border border-slate-200 bg-white">
                      <span className="text-[11px] text-slate-400 font-semibold block">Moneda</span>
                      <span className="text-xs font-bold text-slate-900 mt-0.5 block">
                        {selectedComprobante.moneda === 'USD' ? 'DÓLARES AMERICANOS' : 'SOLES'}
                      </span>
                    </div>
                    <div className="p-3 rounded-2xl border border-slate-200 bg-white">
                      <span className="text-[11px] text-slate-400 font-semibold block flex items-center gap-1">
                        <CreditCard className="w-3 h-3" />
                        Medio de Pago
                      </span>
                      <span className="text-xs font-bold text-slate-900 mt-0.5 block truncate">
                        {formatPaymentMethod(selectedComprobante.metodo_pago)}
                      </span>
                    </div>
                    <div className="p-3 rounded-2xl border border-slate-200 bg-white">
                      <span className="text-[11px] text-slate-400 font-semibold block flex items-center gap-1">
                        <ShieldCheck className="w-3 h-3" />
                        Hash CPE
                      </span>
                      <span
                        className="text-[11px] font-bold text-slate-700 mt-0.5 block truncate"
                        title={selectedComprobante.hash_cpe || '—'}
                      >
                        {selectedComprobante.hash_cpe || '—'}
                      </span>
                    </div>
                  </div>

                  {/* Detalle de Productos */}
                  <div className="rounded-2xl border border-slate-200 overflow-hidden">
                    <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                      <span className="text-xs font-black text-slate-800 flex items-center gap-1.5">
                        <Package className="w-3.5 h-3.5 text-slate-500" />
                        Artículos del Comprobante ({items.length})
                      </span>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-slate-50/60 border-b border-slate-200 text-slate-500 font-bold">
                          <tr>
                            <th className="py-2.5 px-3 text-center w-14">Cant.</th>
                            <th className="py-2.5 px-3">Descripción</th>
                            <th className="py-2.5 px-3 text-center w-16">U.M.</th>
                            <th className="py-2.5 px-3 text-right w-24">P. Unit.</th>
                            <th className="py-2.5 px-3 text-right w-24">Subtotal</th>
                            <th className="py-2.5 px-3 text-right w-24">Total</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {items.length > 0 ? (
                            items.map((item) => (
                              <tr key={item.id}>
                                <td className="py-2.5 px-3 text-center font-bold text-slate-700">
                                  {item.cantidad}
                                </td>
                                <td className="py-2.5 px-3 font-semibold text-slate-900">
                                  {item.descripcion}
                                </td>
                                <td className="py-2.5 px-3 text-center text-slate-500">
                                  {item.unidad_medida || 'UND'}
                                </td>
                                <td className="py-2.5 px-3 text-right tabular-nums text-slate-700">
                                  S/ {item.precio_unitario.toFixed(2)}
                                </td>
                                <td className="py-2.5 px-3 text-right tabular-nums text-slate-700">
                                  S/ {item.subtotal.toFixed(2)}
                                </td>
                                <td className="py-2.5 px-3 text-right tabular-nums font-bold text-slate-900">
                                  S/ {item.total.toFixed(2)}
                                </td>
                              </tr>
                            ))
                          ) : (
                            <tr>
                              <td
                                colSpan={6}
                                className="py-4 px-3 text-center text-slate-500 text-xs"
                              >
                                Sin detalle de artículos registrado para este comprobante.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Resumen Económico */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
                    <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs">
                      <span className="font-bold text-slate-700 block mb-1">Importe en Letras</span>
                      <p className="font-bold text-slate-900 uppercase leading-relaxed">
                        SON: {numeroALetras(selectedComprobante.total, selectedComprobante.moneda)}
                      </p>
                    </div>

                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5 text-xs">
                      <div className="flex justify-between text-slate-600">
                        <span>Sub Total Ventas:</span>
                        <span className="font-bold text-slate-800 tabular-nums">
                          S/ {subTotalVentas.toFixed(2)}
                        </span>
                      </div>
                      <div className="flex justify-between text-slate-600">
                        <span>Descuentos Globales (-):</span>
                        <span className="font-bold text-slate-800 tabular-nums">
                          S/ {descuento.toFixed(2)}
                        </span>
                      </div>
                      <div className="flex justify-between text-slate-600">
                        <span>Op. Gravada (Valor Venta):</span>
                        <span className="font-bold text-slate-800 tabular-nums">
                          S/ {opGravada.toFixed(2)}
                        </span>
                      </div>
                      <div className="flex justify-between text-slate-600">
                        <span>I.G.V. (18%):</span>
                        <span className="font-bold text-slate-800 tabular-nums">
                          S/ {selectedComprobante.impuesto.toFixed(2)}
                        </span>
                      </div>
                      <div className="flex justify-between items-center pt-2 mt-1 border-t border-slate-200 text-sm font-black">
                        <span className="text-slate-900">Importe Total:</span>
                        <span className="text-[#FF2D1A] tabular-nums">
                          S/ {selectedComprobante.total.toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Footer acciones */}
                <div className="px-6 py-3.5 border-t border-slate-200 bg-slate-50/70 flex flex-wrap items-center justify-between gap-2 shrink-0">
                  <div>
                    {!isAnulado && (
                      <button
                        type="button"
                        onClick={() => setAnularTarget(selectedComprobante)}
                        className="px-3.5 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Anular Comprobante</span>
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      type="button"
                      disabled={busyActionId === `download-${selectedComprobante.id}`}
                      onClick={() => handleDownloadComprobante(selectedComprobante)}
                      className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Descargar</span>
                    </button>

                    <button
                      type="button"
                      disabled={busyActionId === `print-${selectedComprobante.id}`}
                      onClick={() => handlePrintComprobante(selectedComprobante)}
                      className="px-3.5 py-2 bg-[#FF2D1A] hover:bg-[#e12412] text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>Imprimir / PDF</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setSelectedComprobante(null)}
                      className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer"
                    >
                      Cerrar
                    </button>
                  </div>
                </div>
              </motion.div>
            </div>
          );
        })()}
      </AnimatePresence>

      {/* Modal Anular */}
      <AnimatePresence>
        {anularTarget && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setAnularTarget(null)}
              className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden z-10 p-6"
            >
              <h3 className="text-base font-black text-rose-600 mb-2">
                Anular Comprobante Electrónico
              </h3>
              <p className="text-xs text-slate-500 mb-4">
                Esta acción comunicará la baja a SUNAT. Ingresa el motivo tributario de la anulación.
              </p>

              <form onSubmit={handleConfirmAnular} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Motivo de Anulación
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={motivoAnulacion}
                    onChange={(e) => setMotivoAnulacion(e.target.value)}
                    placeholder="Ej. Anulación de la operación por error en RUC del cliente."
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-[#FF2D1A]"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setAnularTarget(null)}
                    className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-xl shadow-xs cursor-pointer"
                  >
                    Confirmar Anulación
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
