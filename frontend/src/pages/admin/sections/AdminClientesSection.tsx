import React, { useState } from 'react';
import { AdminCustomer } from '@/shared/types';
import { AdminPagination, useAdminPagination } from '@/shared/ui';
import {
  Users,
  Search,
  Mail,
  Phone,
  CreditCard,
  MapPin,
  CheckCircle2,
  XCircle
} from 'lucide-react';

interface AdminClientesSectionProps {
  customers: AdminCustomer[];
  onSelectCustomerOrders?: (customerEmail: string) => void;
}

export const AdminClientesSection: React.FC<AdminClientesSectionProps> = ({
  customers,
  onSelectCustomerOrders
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');

  const filteredCustomers = customers.filter((c) => {
    const q = search.toLowerCase();
    const name = (c.nombre || c.name || '').toLowerCase();
    const email = (c.email || '').toLowerCase();
    const doc = (c.numero_documento || c.documentNumber || '');
    const phone = (c.telefono || c.phone || '');

    const matchesSearch =
      name.includes(q) || email.includes(q) || doc.includes(q) || phone.includes(q);

    const isActivo = c.activo !== undefined ? c.activo : c.status !== 'inactive';
    const matchesStatus =
      statusFilter === 'all'
        ? true
        : statusFilter === 'active'
        ? isActivo
        : !isActivo;

    return matchesSearch && matchesStatus;
  });

  const {
    currentPage,
    setCurrentPage,
    totalPages,
    totalItems,
    paginatedItems: paginatedCustomers,
  } = useAdminPagination(filteredCustomers, 15, [search, statusFilter]);

  return (
    <div className="space-y-5 font-sans">
      {/* Filter and Search Bar: Using clean dropdown selector */}
      <div className="bg-white p-4 rounded-3xl border border-slate-200/90 shadow-2xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nombre, correo, documento o teléfono..."
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-[#FF3B1E] transition-colors"
          />
        </div>

        <div className="flex items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-bold focus:outline-none bg-slate-50 text-slate-700 focus:border-[#FF3B1E]"
          >
            <option value="all">Todos los clientes</option>
            <option value="active">Activos</option>
            <option value="inactive">Inactivos</option>
          </select>
        </div>
      </div>

      {/* Table: clientes (No # column, separated Tipo Doc & N° Documento, No Registro column) */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50/80 border-b border-slate-200/80 text-slate-500 font-semibold">
              <tr>
                <th className="py-3.5 px-4">Cliente</th>
                <th className="py-3.5 px-3">Correo Electrónico</th>
                <th className="py-3.5 px-3">Tipo Doc.</th>
                <th className="py-3.5 px-3">N° Documento</th>
                <th className="py-3.5 px-3">Teléfono</th>
                <th className="py-3.5 px-3">Dirección</th>
                <th className="py-3.5 px-4 text-center">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {filteredCustomers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-xs text-slate-400">
                    No se encontraron clientes registrados
                  </td>
                </tr>
              ) : (
                paginatedCustomers.map((c) => {
                  const isActivo = c.activo !== undefined ? c.activo : c.status !== 'inactive';
                  const docType = c.tipo_documento || c.documentType || 'DNI';
                  const docNum = c.numero_documento || c.documentNumber || '—';
                  const phone = c.telefono || c.phone || '—';
                  const direccion = c.direccion_principal || c.city || 'Lima, Perú';

                  return (
                    <tr key={c.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center font-bold text-slate-700 text-xs shrink-0">
                            {(c.nombre || c.name || 'C').charAt(0)}
                          </div>
                          <span className="font-bold text-slate-900 text-xs">
                            {c.nombre || c.name}
                          </span>
                        </div>
                      </td>

                      <td className="py-3.5 px-3 text-slate-600 text-xs">
                        {c.email}
                      </td>

                      <td className="py-3.5 px-3 text-slate-700 text-xs font-semibold">
                        <span className="bg-slate-100 px-2 py-0.5 rounded-md text-xs">
                          {docType}
                        </span>
                      </td>

                      <td className="py-3.5 px-3 text-slate-800 text-xs font-semibold">
                        {docNum}
                      </td>

                      <td className="py-3.5 px-3 text-slate-600 text-xs">
                        {phone}
                      </td>

                      <td className="py-3.5 px-3 text-slate-500 text-xs max-w-xs truncate">
                        {direccion}
                      </td>

                      <td className="py-3.5 px-4 text-center">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                            isActivo
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-red-50 text-red-700 border border-red-200'
                          }`}
                        >
                          {isActivo ? 'Activo' : 'Inactivo'}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
        <AdminPagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={totalItems}
          onPageChange={setCurrentPage}
          itemLabel="clientes"
        />
      </div>
    </div>
  );
};

export const AdminCustomersSection = AdminClientesSection;
