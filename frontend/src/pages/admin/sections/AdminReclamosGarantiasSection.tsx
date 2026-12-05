import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { BookOpen, ShieldCheck, CheckCircle2, X, Wrench } from 'lucide-react';
import { useShop } from '@/context/ShopContext';
import { operationsApi, ClaimRecord, RmaRecord } from '@/entities/operations/api/operations.api';

export const AdminReclamosSection: React.FC = () => {
  const { addToast } = useShop();
  const queryClient = useQueryClient();
  const [selected, setSelected] = useState<ClaimRecord | null>(null);
  const [status, setStatus] = useState('EN_PROCESO');
  const [response, setResponse] = useState('');

  const { data: claims = [], isLoading } = useQuery({
    queryKey: ['admin', 'claims'],
    queryFn: () => operationsApi.listAdminClaims(),
  });

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    try {
      await operationsApi.respondClaim(selected.id, { status, providerResponse: response });
      await queryClient.invalidateQueries({ queryKey: ['admin', 'claims'] });
      addToast('Reclamo actualizado', `Registro ${selected.code} actualizado a ${status}.`, 'success');
      setSelected(null);
    } catch {
      addToast('Error', 'No se pudo actualizar el reclamo.', 'error');
    }
  };

  return (
    <div className="space-y-5 font-sans">
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-2xs overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center gap-2.5">
          <BookOpen className="w-5 h-5 text-[#FF3B1E]" />
          <h2 className="text-sm font-black text-slate-900">Libro de Reclamaciones Virtual (INDECOPI)</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-500 font-bold">
              <tr>
                <th className="py-3.5 px-4">Código</th>
                <th className="py-3.5 px-3">Tipo</th>
                <th className="py-3.5 px-3">Consumidor</th>
                <th className="py-3.5 px-3">Detalle</th>
                <th className="py-3.5 px-3 text-center">Estado</th>
                <th className="py-3.5 px-4 text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr><td colSpan={6} className="py-8 text-center text-slate-400">Cargando registros...</td></tr>
              ) : claims.length === 0 ? (
                <tr><td colSpan={6} className="py-8 text-center text-slate-400">No hay reclamos o quejas registrados.</td></tr>
              ) : (
                claims.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/60">
                    <td className="py-3.5 px-4 font-bold text-slate-900">{c.code}</td>
                    <td className="py-3.5 px-3 font-semibold">{c.type}</td>
                    <td className="py-3.5 px-3">
                      <span className="font-bold text-slate-800 block">{c.customerName}</span>
                      <span className="text-[11px] text-slate-400">{c.documentType} {c.documentNumber} · {c.email}</span>
                    </td>
                    <td className="py-3.5 px-3 max-w-xs truncate">{c.detail}</td>
                    <td className="py-3.5 px-3 text-center">
                      <span className={`text-[10px] font-black px-2.5 py-0.5 rounded-full border ${
                        c.status === 'RESUELTO' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-amber-50 text-amber-700 border-amber-200'
                      }`}>{c.status}</span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => { setSelected(c); setStatus(c.status); setResponse(c.providerResponse || ''); }}
                        className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-[#09090B] hover:text-white font-bold text-xs cursor-pointer"
                      >
                        Responder
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border border-slate-200">
            <div className="bg-[#09090B] text-white p-5 flex items-center justify-between">
              <h3 className="font-black text-sm">Atender {selected.code} ({selected.type})</h3>
              <button type="button" onClick={() => setSelected(null)} className="text-white/70 hover:text-white cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl space-y-1">
                <p><strong>Detalle:</strong> {selected.detail}</p>
                <p><strong>Pedido del consumidor:</strong> {selected.consumerRequest}</p>
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Estado</label>
                <select value={status} onChange={(e) => setStatus(e.target.value)} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold">
                  <option value="PENDIENTE">PENDIENTE</option>
                  <option value="EN_PROCESO">EN_PROCESO</option>
                  <option value="RESUELTO">RESUELTO</option>
                </select>
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Respuesta Oficial al Consumidor</label>
                <textarea rows={4} value={response} onChange={(e) => setResponse(e.target.value)} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-[#FF2D1A]" />
              </div>
              <button type="submit" className="w-full bg-[#FF2D1A] text-white font-bold py-2.5 rounded-full cursor-pointer">
                Guardar Respuesta
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export const AdminGarantiasSection: React.FC = () => {
  const { addToast } = useShop();
  const queryClient = useQueryClient();
  const [selected, setSelected] = useState<RmaRecord | null>(null);
  const [status, setStatus] = useState('EN_REVISION');
  const [diagnosis, setDiagnosis] = useState('');
  const [resolution, setResolution] = useState('');

  const { data: rmas = [], isLoading } = useQuery({
    queryKey: ['admin', 'rma'],
    queryFn: () => operationsApi.listAdminRma(),
  });

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    try {
      await operationsApi.updateAdminRma(selected.id, { status, diagnosis, resolution });
      await queryClient.invalidateQueries({ queryKey: ['admin', 'rma'] });
      addToast('Garantía RMA actualizada', `${selected.code} actualizado a ${status}.`, 'success');
      setSelected(null);
    } catch {
      addToast('Error', 'No se pudo actualizar el caso RMA.', 'error');
    }
  };

  return (
    <div className="space-y-5 font-sans">
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-2xs overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center gap-2.5">
          <Wrench className="w-5 h-5 text-[#FF3B1E]" />
          <h2 className="text-sm font-black text-slate-900">Garantías y Control por Número de Serie (RMA / S/N)</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-500 font-bold">
              <tr>
                <th className="py-3.5 px-4">Código RMA</th>
                <th className="py-3.5 px-3">Pedido / Cliente</th>
                <th className="py-3.5 px-3">Equipo y N° de Serie (S/N)</th>
                <th className="py-3.5 px-3">Motivo</th>
                <th className="py-3.5 px-3 text-center">Estado</th>
                <th className="py-3.5 px-4 text-right">Gestionar</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr><td colSpan={6} className="py-8 text-center text-slate-400">Cargando garantías...</td></tr>
              ) : rmas.length === 0 ? (
                <tr><td colSpan={6} className="py-8 text-center text-slate-400">No hay solicitudes de garantía RMA registradas.</td></tr>
              ) : (
                rmas.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/60">
                    <td className="py-3.5 px-4 font-bold text-slate-900">{r.code}</td>
                    <td className="py-3.5 px-3">
                      <span className="font-bold text-slate-800 block">#{r.orderNumber}</span>
                      <span className="text-[11px] text-slate-400">{r.customerEmail}</span>
                    </td>
                    <td className="py-3.5 px-3">
                      <span className="font-bold text-slate-800 block">{r.productName}</span>
                      <span className="text-[11px] font-mono text-[#FF3B1E] font-bold">S/N: {r.serialNumber}</span>
                    </td>
                    <td className="py-3.5 px-3 max-w-xs truncate">{r.reason}</td>
                    <td className="py-3.5 px-3 text-center">
                      <span className={`text-[10px] font-black px-2.5 py-0.5 rounded-full border ${
                        r.status === 'COMPLETADO' || r.status === 'APROBADO'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : r.status === 'RECHAZADO'
                          ? 'bg-rose-50 text-rose-700 border-rose-200'
                          : 'bg-amber-50 text-amber-700 border-amber-200'
                      }`}>{r.status}</span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          setSelected(r);
                          setStatus(r.status);
                          setDiagnosis(r.diagnosis || '');
                          setResolution(r.resolution || '');
                        }}
                        className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-[#09090B] hover:text-white font-bold text-xs cursor-pointer"
                      >
                        Diagnosticar
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border border-slate-200">
            <div className="bg-[#09090B] text-white p-5 flex items-center justify-between">
              <h3 className="font-black text-sm flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>{selected.code} · S/N {selected.serialNumber}</span>
              </h3>
              <button type="button" onClick={() => setSelected(null)} className="text-white/70 hover:text-white cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Estado RMA</label>
                <select value={status} onChange={(e) => setStatus(e.target.value)} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold">
                  <option value="SOLICITADO">SOLICITADO</option>
                  <option value="EN_REVISION">EN_REVISION (Laboratorio)</option>
                  <option value="APROBADO">APROBADO (Cambio / Reparación)</option>
                  <option value="RECHAZADO">RECHAZADO</option>
                  <option value="COMPLETADO">COMPLETADO</option>
                </select>
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Diagnóstico Técnico</label>
                <textarea rows={3} value={diagnosis} onChange={(e) => setDiagnosis(e.target.value)} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none" />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Resolución / Acción Aplicada</label>
                <textarea rows={2} value={resolution} onChange={(e) => setResolution(e.target.value)} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none" />
              </div>
              <button type="submit" className="w-full bg-[#FF2D1A] text-white font-bold py-2.5 rounded-full cursor-pointer flex items-center justify-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                <span>Guardar Diagnóstico RMA</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
