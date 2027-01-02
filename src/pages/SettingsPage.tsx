import {
  Building2,
  Download,
  Pencil,
  Plus,
  RotateCcw,
  Save,
  SlidersHorizontal,
  Trash2,
} from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { Modal } from '../components/ui/Modal';
import { useAppStore } from '../store/useAppStore';
import type { Company } from '../types';
import { COMPANY_COLOR_PRESETS } from '../utils/constants';
import { exportDossiersToCSV } from '../utils/format';

export function SettingsPage() {
  const companies = useAppStore((s) => s.companies);
  const entities = useAppStore((s) => s.entities);
  const dossiers = useAppStore((s) => s.dossiers);
  const thresholds = useAppStore((s) => s.thresholds);

  const addCompany = useAppStore((s) => s.addCompany);
  const updateCompany = useAppStore((s) => s.updateCompany);
  const deleteCompany = useAppStore((s) => s.deleteCompany);
  const updateThresholds = useAppStore((s) => s.updateThresholds);
  const resetToSeed = useAppStore((s) => s.resetToSeed);

  // Estado CRUD empresas
  const [companyModalOpen, setCompanyModalOpen] = useState(false);
  const [editingCompany, setEditingCompany] = useState<Company | null>(null);
  const [razonSocial, setRazonSocial] = useState('');
  const [ruc, setRuc] = useState('');
  const [colorEtiqueta, setColorEtiqueta] = useState(COMPANY_COLOR_PRESETS[0].hex);

  // Estado umbrales semáforo
  const [warningDays, setWarningDays] = useState(thresholds.warningDays);
  const [criticalDays, setCriticalDays] = useState(thresholds.criticalDays);

  const openNewCompany = () => {
    setEditingCompany(null);
    setRazonSocial('');
    setRuc('');
    setColorEtiqueta(COMPANY_COLOR_PRESETS[0].hex);
    setCompanyModalOpen(true);
  };

  const openEditCompany = (company: Company) => {
    setEditingCompany(company);
    setRazonSocial(company.razonSocial);
    setRuc(company.ruc);
    setColorEtiqueta(company.colorEtiqueta);
    setCompanyModalOpen(true);
  };

  const handleSaveCompany = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanRuc = ruc.replace(/\D/g, '');
    if (razonSocial.trim().length < 3) {
      toast.error('Ingresa una Razón Social válida');
      return;
    }
    if (cleanRuc.length !== 11) {
      toast.error('El RUC debe tener exactamente 11 dígitos');
      return;
    }

    if (editingCompany) {
      updateCompany(editingCompany.id, {
        razonSocial: razonSocial.trim(),
        ruc: cleanRuc,
        colorEtiqueta,
      });
      toast.success('Empresa actualizada');
    } else {
      addCompany({
        razonSocial: razonSocial.trim(),
        ruc: cleanRuc,
        colorEtiqueta,
      });
      toast.success('Empresa registrada');
    }
    setCompanyModalOpen(false);
  };

  const handleDeleteCompany = (company: Company) => {
    const confirmed = window.confirm(`¿Eliminar la empresa "${company.razonSocial}"?`);
    if (!confirmed) return;
    const res = deleteCompany(company.id);
    if (!res.ok) {
      toast.error(res.reason ?? 'No se pudo eliminar la empresa');
      return;
    }
    toast.success('Empresa eliminada');
  };

  const handleSaveThresholds = (e: React.FormEvent) => {
    e.preventDefault();
    if (warningDays < 1) {
      toast.error('El umbral ámbar debe ser al menos 1 día');
      return;
    }
    if (criticalDays <= warningDays) {
      toast.error('El umbral rojo debe ser mayor que el umbral ámbar');
      return;
    }
    updateThresholds({ warningDays, criticalDays });
    toast.success('Umbrales del semáforo actualizados');
  };

  const handleExportCSV = () => {
    exportDossiersToCSV(dossiers, companies, entities, thresholds);
    toast.success('Resumen exportado a CSV');
  };

  const handleResetSeed = async () => {
    const confirmed = window.confirm(
      'Esto reemplazará tus cambios locales con los datos de prueba iniciales (2 empresas, 3 municipalidades y 8 expedientes). ¿Continuar?'
    );
    if (!confirmed) return;
    await resetToSeed();
    setWarningDays(4);
    setCriticalDays(7);
    toast.success('Datos de prueba restablecidos');
  };

  return (
    <div className="space-y-3.5 sm:space-y-4 lg:space-y-6">
      <div>
        <h1 className="text-lg font-extrabold tracking-tight text-slate-900 sm:text-xl lg:text-2xl">
          Configuración
        </h1>
        <p className="mt-0.5 text-[11px] text-slate-500 sm:text-xs lg:mt-1 lg:text-sm">
          Administra tus empresas (multi-RUC), reglas del semáforo y respaldo de datos.
        </p>
      </div>

      {/* CRUD Empresas (RUCs) */}
      <section className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white shadow-xs lg:rounded-2xl">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-3.5 py-3 sm:px-5 sm:py-3.5 lg:gap-3 lg:px-6 lg:py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
              <Building2 className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Empresas (Multi-RUC)
              </h2>
              <p className="text-xs text-slate-500">
                Cada empresa tiene un color de etiqueta para identificarla rápidamente en el Kanban.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={openNewCompany}
            className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-slate-800 sm:text-sm"
          >
            <Plus className="h-4 w-4" />
            Agregar Empresa
          </button>
        </div>

        <div className="divide-y divide-slate-100">
          {companies.map((company) => {
            const count = dossiers.filter((d) => d.companyId === company.id).length;
            return (
              <div
                key={company.id}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-6"
              >
                <div className="flex items-center gap-3">
                  <span
                    className="h-4 w-4 shrink-0 rounded-full ring-2 ring-slate-100"
                    style={{ backgroundColor: company.colorEtiqueta }}
                  />
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      {company.razonSocial}
                    </p>
                    <p className="text-xs text-slate-500 tabular-nums">
                      RUC <span className="font-mono font-semibold">{company.ruc}</span> ·{' '}
                      {count} expediente{count === 1 ? '' : 's'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openEditCompany(company)}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
                    title="Editar empresa"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteCompany(company)}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                    title="Eliminar empresa"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 lg:gap-6">
        {/* Umbrales del semáforo */}
        <section className="rounded-xl border border-[#E2E8F0] bg-white p-3.5 shadow-xs sm:p-4 lg:rounded-2xl lg:p-6">
          <div className="mb-4 flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <SlidersHorizontal className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Umbrales del Semáforo
              </h2>
              <p className="text-xs text-slate-500">
                Define cuántos días en la misma oficina disparan alerta y estado crítico.
              </p>
            </div>
          </div>

          <form onSubmit={handleSaveThresholds} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
                  Ámbar (Alerta) desde
                </label>
                <div className="relative">
                  <input
                    type="number"
                    min={1}
                    max={60}
                    value={warningDays}
                    onChange={(e) => setWarningDays(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2.5 pr-12 text-sm font-bold tabular-nums outline-none focus:border-slate-900"
                  />
                  <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-xs text-slate-400">
                    días
                  </span>
                </div>
              </div>

              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                  <span className="h-2.5 w-2.5 rounded-full bg-red-500" />
                  Rojo (Crítico) desde
                </label>
                <div className="relative">
                  <input
                    type="number"
                    min={2}
                    max={120}
                    value={criticalDays}
                    onChange={(e) => setCriticalDays(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2.5 pr-12 text-sm font-bold tabular-nums outline-none focus:border-slate-900"
                  />
                  <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-xs text-slate-400">
                    días
                  </span>
                </div>
              </div>
            </div>

            <div className="rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600 tabular-nums">
              Vista previa: <strong className="text-emerald-700">Normal</strong> 0–
              {Math.max(0, warningDays - 1)}d ·{' '}
              <strong className="text-amber-700">Alerta</strong> {warningDays}–
              {Math.max(warningDays, criticalDays - 1)}d ·{' '}
              <strong className="text-red-700">Crítico</strong> {criticalDays}+d
            </div>

            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
            >
              <Save className="h-4 w-4" />
              Guardar Umbrales
            </button>
          </form>
        </section>

        {/* Exportación y datos de prueba */}
        <section className="rounded-xl border border-[#E2E8F0] bg-white p-3.5 shadow-xs sm:p-4 lg:rounded-2xl lg:p-6">
          <h2 className="text-base font-bold text-slate-900">
            Datos y Respaldo
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Exporta todos tus expedientes a Excel/CSV o reinicia el entorno de demostración.
          </p>

          <div className="mt-5 space-y-3">
            <button
              type="button"
              onClick={handleExportCSV}
              className="flex w-full items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-left transition hover:border-blue-300 hover:bg-blue-50/60"
            >
              <div>
                <p className="text-sm font-bold text-slate-900">
                  Exportar resumen a CSV
                </p>
                <p className="text-xs text-slate-500">
                  Compatible con Excel (incluye montos S/, SIAF, oficina y días)
                </p>
              </div>
              <Download className="h-5 w-5 shrink-0 text-blue-600" />
            </button>

            <button
              type="button"
              onClick={handleResetSeed}
              className="flex w-full items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-left transition hover:border-red-300 hover:bg-red-50/50"
            >
              <div>
                <p className="text-sm font-bold text-slate-900">
                  Restablecer datos de prueba
                </p>
                <p className="text-xs text-slate-500">
                  Recarga las 2 empresas, 3 municipalidades y 8 expedientes iniciales
                </p>
              </div>
              <RotateCcw className="h-5 w-5 shrink-0 text-red-600" />
            </button>
          </div>
        </section>
      </div>

      {/* Modal CRUD Empresa */}
      <Modal
        open={companyModalOpen}
        onClose={() => setCompanyModalOpen(false)}
        title={editingCompany ? 'Editar Empresa' : 'Nueva Empresa'}
        subtitle="Agrega un RUC para centralizar su cobranza en CobraEstado."
        maxWidthClass="max-w-md"
      >
        <form onSubmit={handleSaveCompany} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Razón Social *
            </label>
            <input
              type="text"
              value={razonSocial}
              onChange={(e) => setRazonSocial(e.target.value)}
              placeholder="Ej. Servicios Generales del Sur S.A.C."
              className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-slate-900"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              RUC (11 dígitos) *
            </label>
            <input
              type="text"
              maxLength={11}
              value={ruc}
              onChange={(e) => setRuc(e.target.value.replace(/\D/g, ''))}
              placeholder="20601234567"
              className="w-full rounded-xl border border-slate-200 px-3 py-2.5 font-mono text-sm tabular-nums outline-none focus:border-slate-900"
            />
          </div>

          <div>
            <label className="mb-2 block text-xs font-semibold text-slate-700">
              Color de etiqueta visual
            </label>
            <div className="flex flex-wrap gap-2">
              {COMPANY_COLOR_PRESETS.map((preset) => {
                const selected = colorEtiqueta === preset.hex;
                return (
                  <button
                    key={preset.hex}
                    type="button"
                    onClick={() => setColorEtiqueta(preset.hex)}
                    title={preset.label}
                    className={`flex h-9 w-9 items-center justify-center rounded-xl border-2 transition ${
                      selected
                        ? 'scale-105 border-slate-900 shadow-xs'
                        : 'border-transparent hover:scale-105'
                    }`}
                  >
                    <span
                      className="h-6 w-6 rounded-lg"
                      style={{ backgroundColor: preset.hex }}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={() => setCompanyModalOpen(false)}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
            >
              {editingCompany ? 'Guardar Cambios' : 'Registrar Empresa'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
