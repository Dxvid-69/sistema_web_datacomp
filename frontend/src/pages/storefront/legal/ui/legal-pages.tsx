import React, { useState } from 'react';
import { BookOpen, CheckCircle2, FileText, ShieldCheck, ArrowLeft } from 'lucide-react';
import { useShop } from '@/context/ShopContext';
import { operationsApi, ClaimRecord } from '@/entities/operations/api/operations.api';

export const ClaimsView: React.FC = () => {
  const { navigateTo, addToast } = useShop();
  const [type, setType] = useState<'RECLAMO' | 'QUEJA'>('RECLAMO');
  const [customerName, setCustomerName] = useState('');
  const [documentType, setDocumentType] = useState('DNI');
  const [documentNumber, setDocumentNumber] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [orderNumber, setOrderNumber] = useState('');
  const [detail, setDetail] = useState('');
  const [consumerRequest, setConsumerRequest] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedClaim, setSubmittedClaim] = useState<ClaimRecord | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const created = await operationsApi.createClaim({
        type,
        customerName,
        documentType,
        documentNumber,
        email,
        phone,
        orderNumber: orderNumber.trim() || undefined,
        detail,
        consumerRequest,
      });
      setSubmittedClaim(created);
      addToast('Registro Exitoso', `Hoja de reclamación ${created.code} registrada.`, 'success');
    } catch (err: any) {
      addToast('Error', err?.response?.data?.message || 'No se pudo registrar el reclamo.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-6 font-sans">
      <button
        type="button"
        onClick={() => navigateTo('home')}
        className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Volver al inicio</span>
      </button>

      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6">
        <div className="flex items-start gap-3 pb-4 border-b border-slate-100">
          <div className="w-11 h-11 rounded-2xl bg-[#FF2D1A]/10 text-[#FF2D1A] flex items-center justify-center shrink-0">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900">
              Libro de Reclamaciones Virtual
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              DATACOMP PERÚ S.A.C. · RUC 20601248911 · Conforme al Código de Protección y Defensa del Consumidor (Ley N° 29571).
            </p>
          </div>
        </div>

        {submittedClaim ? (
          <div className="p-6 bg-emerald-50 border border-emerald-200 rounded-2xl space-y-3 text-xs">
            <div className="flex items-center gap-2 text-emerald-800 font-black text-sm">
              <CheckCircle2 className="w-5 h-5" />
              <span>Registro Confirmado: {submittedClaim.code}</span>
            </div>
            <p className="text-emerald-900">
              Tu <strong>{submittedClaim.type}</strong> ha sido registrado correctamente. Nuestro equipo responderá en un plazo máximo de 15 días hábiles al correo <strong>{submittedClaim.email}</strong>.
            </p>
            <button
              type="button"
              onClick={() => setSubmittedClaim(null)}
              className="px-4 py-2 rounded-xl bg-emerald-700 text-white font-bold cursor-pointer"
            >
              Registrar otro documento
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-3">
              {(['RECLAMO', 'QUEJA'] as const).map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setType(opt)}
                  className={`p-3 rounded-2xl border-2 font-bold text-left cursor-pointer transition-all ${
                    type === opt ? 'border-[#09090B] bg-zinc-50' : 'border-slate-200 bg-white'
                  }`}
                >
                  <span className="block text-slate-900">{opt}</span>
                  <span className="text-[11px] font-normal text-slate-500">
                    {opt === 'RECLAMO'
                      ? 'Disconformidad relacionada a los productos.'
                      : 'Disconformidad respecto a la atención.'}
                  </span>
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Nombre completo / Razón Social *</label>
                <input required value={customerName} onChange={(e) => setCustomerName(e.target.value)} className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-[#09090B]" />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Tipo *</label>
                  <select value={documentType} onChange={(e) => setDocumentType(e.target.value)} className="w-full px-2.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none">
                    <option value="DNI">DNI</option>
                    <option value="CE">CE</option>
                    <option value="RUC">RUC</option>
                  </select>
                </div>
                <div className="col-span-2">
                  <label className="block font-bold text-slate-700 mb-1">N° Documento *</label>
                  <input required value={documentNumber} onChange={(e) => setDocumentNumber(e.target.value)} className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-[#09090B]" />
                </div>
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Correo electrónico *</label>
                <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-[#09090B]" />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Teléfono / Celular *</label>
                <input required value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-[#09090B]" />
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">N° de Pedido (opcional)</label>
              <input value={orderNumber} onChange={(e) => setOrderNumber(e.target.value)} placeholder="Ej. PED-001050" className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-[#09090B]" />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Detalle del Reclamo o Queja *</label>
              <textarea required rows={3} value={detail} onChange={(e) => setDetail(e.target.value)} className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-[#09090B]" />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Pedido del Consumidor *</label>
              <textarea required rows={2} value={consumerRequest} onChange={(e) => setConsumerRequest(e.target.value)} className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-[#09090B]" />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full sm:w-auto bg-[#FF2D1A] hover:bg-[#E02416] text-white font-bold px-8 py-3 rounded-full cursor-pointer disabled:opacity-60"
            >
              {isSubmitting ? 'Registrando...' : 'Enviar Hoja de Reclamación'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export const LegalDocumentView: React.FC<{ section: 'terms' | 'privacy' | 'warranty' }> = ({ section }) => {
  const { navigateTo } = useShop();

  const content = {
    terms: {
      title: 'Términos y Condiciones de Uso',
      icon: FileText,
      items: [
        'Todos los precios publicados en DataComp Perú S.A.C. están expresados en Soles (PEN) e incluyen el I.G.V. (18%).',
        'Las reservas de stock se mantienen vigentes durante el proceso de pago dentro de la ventana establecida por el sistema.',
        'Las modalidades de entrega disponibles son Retiro en Sede DataComp y Envío Nacional vía Agencia Shalom (flete pagadero en destino).',
        'El cliente es responsable de verificar los datos consignados en su comprobante (Boleta o Factura) antes de confirmar el pago.',
      ],
    },
    privacy: {
      title: 'Política de Privacidad y Protección de Datos',
      icon: ShieldCheck,
      items: [
        'DataComp Perú S.A.C. protege tus datos personales conforme a la Ley N° 29733 (Ley de Protección de Datos Personales).',
        'Tus datos de contacto, facturación y envío se utilizan exclusivamente para procesar pedidos, emitir comprobantes y gestionar despachos.',
        'Los pagos con tarjeta son procesados de forma segura mediante pasarelas certificadas PCI-DSS; DataComp no almacena números de tarjeta.',
        'Puedes ejercer tus derechos ARCO (Acceso, Rectificación, Cancelación y Oposición) escribiendo a contacto@datacomp.pe.',
      ],
    },
    warranty: {
      title: 'Política de Garantías y Devoluciones (RMA)',
      icon: ShieldCheck,
      items: [
        'Todos los equipos y componentes cuentan con garantía oficial de fábrica (mínimo 12 meses según ficha técnica).',
        'Para hacer válida la garantía es indispensable conservar el comprobante de pago y el Número de Serie (S/N) intacto del producto.',
        'No cubren garantía los daños por golpes, humedad, descargas eléctricas, overclocking extremo o manipulación indebida.',
        'Puedes registrar una solicitud de garantía RMA directamente desde la sección "Mis Pedidos" en tu cuenta.',
      ],
    },
  }[section];

  const Icon = content.icon;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-6 font-sans">
      <button
        type="button"
        onClick={() => navigateTo('home')}
        className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Volver al inicio</span>
      </button>

      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-5">
        <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
          <div className="w-11 h-11 rounded-2xl bg-[#09090B] text-white flex items-center justify-center">
            <Icon className="w-5 h-5" />
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900">{content.title}</h1>
        </div>

        <ul className="space-y-3 text-xs sm:text-sm text-slate-700 leading-relaxed list-disc pl-5">
          {content.items.map((line, i) => (
            <li key={i}>{line}</li>
          ))}
        </ul>
      </div>
    </div>
  );
};
