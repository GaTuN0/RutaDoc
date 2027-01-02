import {
  FileCheck2,
  History,
  Landmark,
  MapPin,
  Maximize2,
  Plus,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import { useAppStore } from '../../store/useAppStore';
import { formatDatePE } from '../../utils/dates';
import { formatPEN } from '../../utils/format';
import {
  DossierChecklistPanel,
  DossierExternalLinks,
  DossierHistoryTimeline,
  DossierSiafTimeline,
} from '../dossier/DossierWorkspaceSections';
import { CompanyBadge, SiafBadge, TrafficLightBadge } from '../ui/Badges';
import { RegisterMovementModal } from './RegisterMovementModal';

type DrawerTab = 'historial' | 'documentos';

export function DossierDrawer() {
  const activeDossierId = useAppStore((s) => s.activeDossierId);
  const setActiveDossierId = useAppStore((s) => s.setActiveDossierId);
  const dossiers = useAppStore((s) => s.dossiers);
  const companies = useAppStore((s) => s.companies);
  const entities = useAppStore((s) => s.entities);
  const thresholds = useAppStore((s) => s.thresholds);
  const deleteDossier = useAppStore((s) => s.deleteDossier);

  const [activeTab, setActiveTab] = useState<DrawerTab>('historial');
  const [movementModalOpen, setMovementModalOpen] = useState(false);

  const dossier = useMemo(
    () => dossiers.find((d) => d.id === activeDossierId),
    [dossiers, activeDossierId]
  );

  const company = useMemo(
    () => companies.find((c) => c.id === dossier?.companyId),
    [companies, dossier?.companyId]
  );

  const entity = useMemo(
    () => entities.find((e) => e.id === dossier?.entityId),
    [entities, dossier?.entityId]
  );

  useEffect(() => {
    setActiveTab('historial');
  }, [activeDossierId]);

  useEffect(() => {
    if (!dossier) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !movementModalOpen) {
        setActiveDossierId(null);
      }
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [dossier, movementModalOpen, setActiveDossierId]);

  if (!dossier) return null;

  const completedDocs = dossier.documentos.filter((d) => d.completado).length;
  const totalDocs = dossier.documentos.length;

  const handleCopyCode = (label: string, value: string) => {
    if (!navigator.clipboard) return;
    void navigator.clipboard.writeText(value);
    toast.success(`${label} copiado: ${value}`);
  };

  const handleDelete = () => {
    const confirmed = window.confirm(
      `¿Eliminar definitivamente el expediente ${dossier.nroOrden} (SIAF ${dossier.nroSiaf})?`
    );
    if (!confirmed) return;
    deleteDossier(dossier.id);
    toast.success('Expediente eliminado');
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-end justify-end sm:items-stretch"
      role="dialog"
      aria-modal="true"
      aria-label={`Detalle del expediente ${dossier.nroOrden}`}
    >
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Cerrar panel de expediente"
        onClick={() => setActiveDossierId(null)}
        className="fixed inset-0 bg-slate-900/35 backdrop-blur-[1px] transition-opacity"
      />

      {/* Panel lateral deslizable (bottom sheet en móvil, drawer derecho en tablet/escritorio) */}
      <aside className="relative z-10 flex max-h-[92vh] w-full flex-col rounded-t-2xl border-t border-slate-200 bg-white shadow-2xl sm:max-h-screen sm:max-w-[500px] sm:rounded-none sm:border-t-0 sm:border-l lg:max-w-[560px]">
        {/* Barra superior del Drawer */}
        <div className="flex items-center justify-between gap-2 border-b border-slate-200/80 px-4 py-3 sm:px-5">
          <div className="flex min-w-0 items-center gap-1.5">
            <CompanyBadge company={company} compact />
            <SiafBadge status={dossier.estadoSiaf} />
            <TrafficLightBadge
              fechaIngresoOficina={dossier.fechaIngresoOficina}
              estadoSiaf={dossier.estadoSiaf}
              thresholds={thresholds}
            />
          </div>

          <div className="flex shrink-0 items-center gap-1">
            <Link
              to={`/expedientes/${dossier.id}`}
              onClick={() => setActiveDossierId(null)}
              title="Abrir vista completa"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-800"
            >
              <Maximize2 className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={handleDelete}
              title="Eliminar expediente"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-red-50 hover:text-red-600"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setActiveDossierId(null)}
              aria-label="Cerrar panel"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Contenido desplazable */}
        <div className="flex-1 overflow-y-auto">
          {/* Resumen ejecutivo del expediente */}
          <div className="border-b border-slate-200/80 bg-slate-50/60 px-4 py-3.5 sm:px-5 sm:py-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                  <Landmark className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                  <span className="truncate">{entity?.nombre ?? 'Entidad'}</span>
                </p>
                <h2 className="mt-1 text-sm leading-snug font-bold text-slate-900 sm:text-base">
                  {dossier.concepto}
                </h2>
              </div>
              <div className="shrink-0 text-right">
                <p className="text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                  Monto
                </p>
                <p className="text-lg font-extrabold tracking-tight tabular-nums text-slate-900 sm:text-xl">
                  {formatPEN(dossier.monto)}
                </p>
              </div>
            </div>

            {/* Identificadores copiables */}
            <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[11px]">
              <button
                type="button"
                onClick={() => handleCopyCode('OC/OS', dossier.nroOrden)}
                className="rounded-md border border-slate-200 bg-white px-2 py-0.5 font-mono font-semibold tabular-nums text-slate-700 hover:border-slate-300"
              >
                {dossier.nroOrden}
              </button>
              <button
                type="button"
                onClick={() => handleCopyCode('N° SIAF', dossier.nroSiaf)}
                className="rounded-md border border-slate-200 bg-white px-2 py-0.5 font-mono font-semibold tabular-nums text-slate-700 hover:border-slate-300"
              >
                SIAF {dossier.nroSiaf}
              </button>
              <button
                type="button"
                onClick={() => handleCopyCode('HT/CUT', dossier.nroTramiteInterno)}
                className="rounded-md border border-slate-200 bg-white px-2 py-0.5 font-mono tabular-nums text-slate-600 hover:border-slate-300"
              >
                {dossier.nroTramiteInterno}
              </button>
            </div>

            {/* Ubicación actual + CTA rápido */}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5">
              <div className="min-w-0">
                <p className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                  <span className="truncate">{dossier.oficinaActual}</span>
                </p>
                <p className="mt-0.5 flex items-center gap-2 text-[11px] text-slate-500 tabular-nums">
                  <span className="inline-flex items-center gap-1 truncate">
                    <UserCheck className="h-3 w-3 shrink-0 text-slate-400" />
                    {dossier.responsableOficina || 'Sin asignar'}
                  </span>
                  <span>·</span>
                  <span className="shrink-0">
                    Desde {formatDatePE(dossier.fechaIngresoOficina)}
                  </span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMovementModalOpen(true)}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-800"
              >
                <Plus className="h-3.5 w-3.5" />
                Mover / Nota
              </button>
            </div>

            {/* Línea de progreso SIAF compacta */}
            <div className="mt-3.5">
              <DossierSiafTimeline estadoSiaf={dossier.estadoSiaf} compact />
            </div>
          </div>

          {/* Pestañas: Bitácora / Documentos */}
          <div className="sticky top-0 z-10 flex border-b border-slate-200 bg-white px-4 sm:px-5">
            <button
              type="button"
              onClick={() => setActiveTab('historial')}
              className={`flex flex-1 items-center justify-center gap-1.5 border-b-2 py-2.5 text-xs font-bold transition ${
                activeTab === 'historial'
                  ? 'border-slate-900 text-slate-900'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <History className="h-3.5 w-3.5" />
              Historial de oficinas ({dossier.historial.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('documentos')}
              className={`flex flex-1 items-center justify-center gap-1.5 border-b-2 py-2.5 text-xs font-bold transition ${
                activeTab === 'documentos'
                  ? 'border-slate-900 text-slate-900'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <FileCheck2 className="h-3.5 w-3.5" />
              Checklist ({completedDocs}/{totalDocs})
            </button>
          </div>

          {/* Contenido de la pestaña */}
          <div className="p-4 sm:p-5">
            {activeTab === 'historial' ? (
              <DossierHistoryTimeline dossier={dossier} compact />
            ) : (
              <DossierChecklistPanel dossier={dossier} compact />
            )}

            <div className="mt-5 border-t border-slate-100 pt-4">
              <p className="mb-2 text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                Portales Externos
              </p>
              <DossierExternalLinks dossier={dossier} entity={entity} compact />
            </div>
          </div>
        </div>
      </aside>

      <RegisterMovementModal
        open={movementModalOpen}
        onClose={() => setMovementModalOpen(false)}
        dossier={dossier}
        entity={entity}
      />
    </div>
  );
}
