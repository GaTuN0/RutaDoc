import {
  ArrowLeft,
  Calendar,
  ClipboardList,
  FileCheck2,
  History,
  Landmark,
  MapPin,
  Plus,
  Trash2,
  UserCheck,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  DossierChecklistPanel,
  DossierExternalLinks,
  DossierHistoryTimeline,
  DossierSiafTimeline,
} from '../components/dossier/DossierWorkspaceSections';
import { RegisterMovementModal } from '../components/modals/RegisterMovementModal';
import {
  CompanyBadge,
  SiafBadge,
  TrafficLightBadge,
} from '../components/ui/Badges';
import { useAppStore } from '../store/useAppStore';
import {
  calculateDaysInOffice,
  formatDatePE,
  formatDaysLabel,
  getTrafficLightLevel,
  getTrafficLightMeta,
} from '../utils/dates';
import { formatPEN } from '../utils/format';

type DetailTab = 'historial' | 'documentos';

export function DossierDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const companies = useAppStore((s) => s.companies);
  const entities = useAppStore((s) => s.entities);
  const dossiers = useAppStore((s) => s.dossiers);
  const thresholds = useAppStore((s) => s.thresholds);
  const deleteDossier = useAppStore((s) => s.deleteDossier);

  const [activeTab, setActiveTab] = useState<DetailTab>('historial');
  const [movementModalOpen, setMovementModalOpen] = useState(false);

  const dossier = useMemo(
    () => dossiers.find((d) => d.id === id),
    [dossiers, id]
  );

  const company = useMemo(
    () => companies.find((c) => c.id === dossier?.companyId),
    [companies, dossier?.companyId]
  );

  const entity = useMemo(
    () => entities.find((e) => e.id === dossier?.entityId),
    [entities, dossier?.entityId]
  );

  if (!dossier) {
    return (
      <div className="mx-auto max-w-lg rounded-xl border border-slate-200 bg-white p-8 text-center">
        <p className="text-base font-bold text-slate-900">
          Expediente no encontrado
        </p>
        <p className="mt-1 text-sm text-slate-500">
          Es posible que haya sido eliminado o que los datos se hayan restablecido.
        </p>
        <Link
          to="/expedientes"
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
        >
          <ArrowLeft className="h-4 w-4" />
          Volver a Expedientes
        </Link>
      </div>
    );
  }

  const days = calculateDaysInOffice(dossier.fechaIngresoOficina);
  const lightLevel = getTrafficLightLevel(days, dossier.estadoSiaf, thresholds);
  const lightMeta = getTrafficLightMeta(lightLevel);
  const completedDocs = dossier.documentos.filter((d) => d.completado).length;
  const totalDocs = dossier.documentos.length;

  const handleDelete = () => {
    const confirmed = window.confirm(
      `¿Eliminar definitivamente el expediente ${dossier.nroOrden} (SIAF ${dossier.nroSiaf})?`
    );
    if (!confirmed) return;
    deleteDossier(dossier.id);
    toast.success('Expediente eliminado');
    navigate('/expedientes');
  };

  const handleCopyCode = (label: string, value: string) => {
    if (!navigator.clipboard) return;
    void navigator.clipboard.writeText(value);
    toast.success(`${label} copiado: ${value}`);
  };

  return (
    <div className="space-y-3.5 sm:space-y-4 lg:space-y-6">
      {/* Navegación superior */}
      <div className="flex flex-wrap items-center justify-between gap-2 lg:gap-3">
        <Link
          to="/expedientes"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 transition hover:text-slate-900 lg:text-sm"
        >
          <ArrowLeft className="h-3.5 w-3.5 lg:h-4 lg:w-4" />
          Volver a Expedientes
        </Link>

        <div className="flex items-center gap-1.5 lg:gap-2">
          <button
            type="button"
            onClick={handleDelete}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-700 lg:gap-1.5 lg:px-3 lg:py-2 lg:text-xs"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Eliminar
          </button>
          <button
            id="btn-register-movement"
            type="button"
            onClick={() => setMovementModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-800 lg:gap-2 lg:px-4 lg:py-2.5 lg:text-sm"
          >
            <Plus className="h-3.5 w-3.5 lg:h-4 lg:w-4" />
            Registrar Movimiento
          </button>
        </div>
      </div>

      {/* Encabezado del expediente */}
      <section className="rounded-xl border border-slate-200 bg-white p-3.5 sm:p-4 lg:p-6">
        <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-start lg:gap-4">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5 lg:gap-2">
              <CompanyBadge company={company} />
              <SiafBadge status={dossier.estadoSiaf} />
              <TrafficLightBadge
                fechaIngresoOficina={dossier.fechaIngresoOficina}
                estadoSiaf={dossier.estadoSiaf}
                thresholds={thresholds}
                showLabel
              />
            </div>

            <h1 className="mt-2 text-base font-bold tracking-tight text-slate-900 sm:text-lg lg:mt-3 lg:text-2xl">
              {dossier.concepto}
            </h1>

            <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-600 lg:mt-2.5 lg:gap-x-4 lg:gap-y-1.5 lg:text-xs">
              <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800">
                <Landmark className="h-3.5 w-3.5 text-slate-400" />
                {entity?.nombre ?? 'Entidad'}
              </span>
              {entity?.codigoUE ? (
                <button
                  type="button"
                  onClick={() => handleCopyCode('Código UE', entity.codigoUE)}
                  className="font-mono tabular-nums text-slate-500 underline decoration-dotted hover:text-slate-900"
                >
                  UE {entity.codigoUE}
                </button>
              ) : null}
              <button
                type="button"
                onClick={() => handleCopyCode('OC/OS', dossier.nroOrden)}
                className="font-mono font-semibold tabular-nums text-slate-700 hover:text-slate-950"
              >
                {dossier.nroOrden}
              </button>
              <button
                type="button"
                onClick={() => handleCopyCode('N° SIAF', dossier.nroSiaf)}
                className="font-mono font-semibold tabular-nums text-slate-700 hover:text-slate-950"
              >
                SIAF {dossier.nroSiaf}
              </button>
              <span className="tabular-nums text-slate-500">Año {dossier.anio}</span>
            </div>
          </div>

          <div className="shrink-0 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 lg:px-4 lg:py-3 lg:text-right">
            <p className="text-[10px] font-semibold tracking-wider text-slate-500 uppercase lg:text-[11px]">
              Monto a Cobrar
            </p>
            <p className="mt-0.5 text-xl font-bold tracking-tight tabular-nums text-slate-900 lg:text-3xl">
              {formatPEN(dossier.monto)}
            </p>
          </div>
        </div>

        {/* Línea de tiempo horizontal del progreso SIAF */}
        <div className="mt-4 border-t border-slate-100 pt-4 lg:mt-6 lg:pt-6">
          <p className="mb-2.5 text-[11px] font-semibold tracking-wider text-slate-500 uppercase lg:mb-4 lg:text-xs">
            Progreso Financiero SIAF
          </p>
          <DossierSiafTimeline estadoSiaf={dossier.estadoSiaf} />
        </div>
      </section>

      {/* Grid principal: Ubicación Actual (izquierda) + Pestañas (derecha) */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-6">
        {/* Columna izquierda: Ubicación física del papel + enlaces externos */}
        <div className="space-y-4 lg:col-span-5">
          <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="border-b border-slate-100 bg-slate-900 px-4 py-3.5 text-white sm:px-5 sm:py-4">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-slate-300 uppercase">
                  <MapPin className="h-3.5 w-3.5 text-slate-400" />
                  Ubicación Actual del Papel
                </span>
                {dossier.estadoSiaf !== 'PAGADO' ? (
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold tabular-nums ${
                      lightLevel === 'critical'
                        ? 'bg-red-500 text-white'
                        : lightLevel === 'warning'
                          ? 'bg-amber-400 text-slate-950'
                          : 'bg-emerald-500 text-white'
                    }`}
                  >
                    {formatDaysLabel(days)}
                  </span>
                ) : (
                  <span className="rounded-full bg-emerald-500 px-2.5 py-0.5 text-[11px] font-bold text-white">
                    Cobrado
                  </span>
                )}
              </div>
              <h2 className="mt-2 text-xl font-bold tracking-tight sm:text-2xl">
                {dossier.oficinaActual}
              </h2>
              <p className="mt-1 text-xs text-slate-300">
                Estado semáforo:{' '}
                <strong className="text-white">{lightMeta.shortLabel}</strong>
              </p>
            </div>

            <div className="divide-y divide-slate-100 px-4 py-1 text-sm sm:px-5 sm:py-2">
              <div className="flex items-center justify-between gap-3 py-2.5 sm:py-3">
                <span className="inline-flex items-center gap-2 text-xs font-medium text-slate-500">
                  <ClipboardList className="h-4 w-4 text-slate-400" />
                  N.° Trámite (HT/CUT)
                </span>
                <button
                  type="button"
                  onClick={() =>
                    handleCopyCode('HT/CUT', dossier.nroTramiteInterno)
                  }
                  className="font-mono text-xs font-bold tabular-nums text-slate-900 hover:underline"
                >
                  {dossier.nroTramiteInterno}
                </button>
              </div>

              <div className="flex items-center justify-between gap-3 py-2.5 sm:py-3">
                <span className="inline-flex items-center gap-2 text-xs font-medium text-slate-500">
                  <UserCheck className="h-4 w-4 text-slate-400" />
                  Responsable / Contacto
                </span>
                <span className="text-right text-xs font-bold text-slate-900">
                  {dossier.responsableOficina || 'Sin asignar'}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3 py-2.5 sm:py-3">
                <span className="inline-flex items-center gap-2 text-xs font-medium text-slate-500">
                  <Calendar className="h-4 w-4 text-slate-400" />
                  Fecha de ingreso
                </span>
                <span className="text-xs font-bold tabular-nums text-slate-900">
                  {formatDatePE(dossier.fechaIngresoOficina)}
                </span>
              </div>
            </div>

            <div className="border-t border-slate-100 bg-slate-50 p-3.5 sm:p-4">
              <button
                type="button"
                onClick={() => setMovementModalOpen(true)}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
              >
                <Plus className="h-4 w-4" />
                Registrar Movimiento
              </button>
            </div>
          </section>

          {/* Accesos rápidos externos */}
          <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
            <h3 className="mb-3 text-xs font-semibold tracking-wider text-slate-500 uppercase">
              Accesos Rápidos Externos
            </h3>
            <DossierExternalLinks dossier={dossier} entity={entity} />
          </section>
        </div>

        {/* Columna derecha: Tabs Bitácora / Documentos */}
        <div className="lg:col-span-7">
          <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="flex border-b border-slate-100">
              <button
                type="button"
                onClick={() => setActiveTab('historial')}
                className={`flex flex-1 items-center justify-center gap-2 border-b-2 px-4 py-3 text-xs font-bold transition sm:py-3.5 sm:text-sm ${
                  activeTab === 'historial'
                    ? 'border-slate-900 text-slate-900'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <History className="h-4 w-4" />
                Bitácora ({dossier.historial.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('documentos')}
                className={`flex flex-1 items-center justify-center gap-2 border-b-2 px-4 py-3 text-xs font-bold transition sm:py-3.5 sm:text-sm ${
                  activeTab === 'documentos'
                    ? 'border-slate-900 text-slate-900'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <FileCheck2 className="h-4 w-4" />
                Documentos ({completedDocs}/{totalDocs})
              </button>
            </div>

            <div className="p-4 sm:p-6">
              {activeTab === 'historial' ? (
                <DossierHistoryTimeline dossier={dossier} />
              ) : (
                <DossierChecklistPanel dossier={dossier} />
              )}
            </div>
          </section>
        </div>
      </div>

      {/* Modal rápido de movimiento */}
      <RegisterMovementModal
        open={movementModalOpen}
        onClose={() => setMovementModalOpen(false)}
        dossier={dossier}
        entity={entity}
      />
    </div>
  );
}
