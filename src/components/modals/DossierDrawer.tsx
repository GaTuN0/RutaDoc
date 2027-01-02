import {
  ArrowLeft,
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
import { useSwipeDownClose } from '../../utils/useSwipeDownClose';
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

  const closeDrawer = () => setActiveDossierId(null);
  const { dragOffsetY, reset, swipeHandlers } = useSwipeDownClose(closeDrawer);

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
    reset();
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
      className="fixed inset-0 z-40 flex items-center justify-center p-3 sm:p-5 lg:items-stretch lg:justify-end lg:p-0"
      role="dialog"
      aria-modal="true"
      aria-label={`Detalle del expediente ${dossier.nroOrden}`}
    >
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Cerrar panel de expediente"
        onClick={closeDrawer}
        className="fixed inset-0 bg-slate-900/40 backdrop-blur-[2px] transition-opacity"
      />

      {/* Modal centrado en móvil/tablet y panel lateral en escritorio lg+ */}
      <aside
        style={
          dragOffsetY > 0
            ? { transform: `translateY(${dragOffsetY}px)`, transition: 'none' }
            : undefined
        }
        className="relative z-10 flex max-h-[90dvh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xl shadow-slate-900/10 transition-transform duration-200 sm:max-w-xl lg:max-h-screen lg:max-w-[560px] lg:rounded-none lg:border-0 lg:border-l lg:border-slate-200 lg:shadow-2xl"
      >
        {/* Barra superior + gesto deslizar hacia abajo en móvil/tablet */}
        <div
          {...swipeHandlers}
          className="flex shrink-0 touch-none items-center justify-between gap-2 border-b border-slate-100 bg-slate-50/50 px-3.5 py-2.5 lg:bg-white lg:px-5 lg:py-3"
        >
          {/* Botón dinámico Atrás para móvil y tablet */}
          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Atrás"
            className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 transition active:scale-95 hover:bg-slate-50 lg:hidden"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Atrás</span>
          </button>

          {/* Título centrado en móvil/tablet */}
          <p className="min-w-0 flex-1 truncate text-center font-mono text-xs font-bold tabular-nums text-slate-900 lg:hidden">
            {dossier.nroOrden} · SIAF {dossier.nroSiaf}
          </p>

          {/* Badges en cabecera escritorio */}
          <div className="hidden min-w-0 items-center gap-1.5 lg:flex">
            <CompanyBadge company={company} compact />
            <SiafBadge status={dossier.estadoSiaf} />
            <TrafficLightBadge
              fechaIngresoOficina={dossier.fechaIngresoOficina}
              estadoSiaf={dossier.estadoSiaf}
              thresholds={thresholds}
            />
          </div>

          <div className="flex shrink-0 items-center gap-0.5 sm:gap-1">
            <Link
              to={`/expedientes/${dossier.id}`}
              onClick={closeDrawer}
              title="Abrir vista completa"
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-800 lg:h-8 lg:w-8"
            >
              <Maximize2 className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={handleDelete}
              title="Eliminar expediente"
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 transition hover:bg-red-50 hover:text-red-600 lg:h-8 lg:w-8"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={closeDrawer}
              aria-label="Cerrar panel"
              className="hidden h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 lg:inline-flex"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Contenido desplazable */}
        <div className="flex-1 overflow-y-auto">
          {/* Resumen ejecutivo compacto */}
          <div className="border-b border-slate-200/80 bg-slate-50/60 px-3.5 py-2.5 sm:px-4 sm:py-3 lg:px-5 lg:py-4">
            {/* Badges compactos visibles en móvil/tablet */}
            <div className="mb-2 flex flex-wrap items-center gap-1 lg:hidden">
              <CompanyBadge company={company} compact />
              <SiafBadge status={dossier.estadoSiaf} />
              <TrafficLightBadge
                fechaIngresoOficina={dossier.fechaIngresoOficina}
                estadoSiaf={dossier.estadoSiaf}
                thresholds={thresholds}
              />
            </div>

            <div className="flex items-start justify-between gap-2.5 lg:gap-3">
              <div className="min-w-0">
                <p className="flex items-center gap-1 text-[11px] font-semibold text-slate-600 lg:gap-1.5 lg:text-xs">
                  <Landmark className="h-3 w-3 shrink-0 text-slate-400 lg:h-3.5 lg:w-3.5" />
                  <span className="truncate">{entity?.nombre ?? 'Entidad'}</span>
                </p>
                <h2 className="mt-0.5 line-clamp-2 text-xs leading-snug font-bold text-slate-900 sm:text-sm lg:mt-1 lg:line-clamp-none lg:text-base">
                  {dossier.concepto}
                </h2>
              </div>
              <div className="shrink-0 text-right">
                <p className="text-[9px] font-semibold tracking-wider text-slate-400 uppercase lg:text-[10px]">
                  Monto
                </p>
                <p className="text-sm font-extrabold tracking-tight tabular-nums text-slate-900 sm:text-base lg:text-xl">
                  {formatPEN(dossier.monto)}
                </p>
              </div>
            </div>

            {/* Identificadores copiables */}
            <div className="mt-2 flex flex-wrap items-center gap-1 text-[10px] lg:mt-2.5 lg:gap-1.5 lg:text-[11px]">
              <button
                type="button"
                onClick={() => handleCopyCode('OC/OS', dossier.nroOrden)}
                className="rounded-md border border-slate-200 bg-white px-1.5 py-0.5 font-mono font-semibold tabular-nums text-slate-700 hover:border-slate-300 lg:px-2"
              >
                {dossier.nroOrden}
              </button>
              <button
                type="button"
                onClick={() => handleCopyCode('N° SIAF', dossier.nroSiaf)}
                className="rounded-md border border-slate-200 bg-white px-1.5 py-0.5 font-mono font-semibold tabular-nums text-slate-700 hover:border-slate-300 lg:px-2"
              >
                SIAF {dossier.nroSiaf}
              </button>
              <button
                type="button"
                onClick={() => handleCopyCode('HT/CUT', dossier.nroTramiteInterno)}
                className="rounded-md border border-slate-200 bg-white px-1.5 py-0.5 font-mono tabular-nums text-slate-600 hover:border-slate-300 lg:px-2"
              >
                {dossier.nroTramiteInterno}
              </button>
            </div>

            {/* Ubicación actual compacta */}
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 lg:mt-3 lg:px-3 lg:py-2.5">
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="flex min-w-0 items-center gap-1 text-[11px] font-bold text-slate-900 lg:gap-1.5 lg:text-xs">
                    <MapPin className="h-3 w-3 shrink-0 text-slate-500 lg:h-3.5 lg:w-3.5" />
                    <span className="truncate">{dossier.oficinaActual}</span>
                  </p>
                  <span className="shrink-0 text-[10px] text-slate-400 tabular-nums lg:hidden">
                    {formatDatePE(dossier.fechaIngresoOficina)}
                  </span>
                </div>
                <p className="mt-0.5 flex items-center gap-1.5 text-[10px] text-slate-500 tabular-nums lg:gap-2 lg:text-[11px]">
                  <span className="inline-flex items-center gap-1 truncate">
                    <UserCheck className="h-3 w-3 shrink-0 text-slate-400" />
                    {dossier.responsableOficina || 'Sin asignar'}
                  </span>
                  <span className="hidden lg:inline">·</span>
                  <span className="hidden shrink-0 lg:inline">
                    Desde {formatDatePE(dossier.fechaIngresoOficina)}
                  </span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMovementModalOpen(true)}
                className="hidden shrink-0 items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-800 lg:inline-flex"
              >
                <Plus className="h-3.5 w-3.5" />
                Mover / Nota
              </button>
            </div>

            {/* Línea de progreso SIAF compacta */}
            <div className="mt-2.5 lg:mt-3.5">
              <DossierSiafTimeline estadoSiaf={dossier.estadoSiaf} compact />
            </div>
          </div>

          {/* Pestañas: Bitácora / Documentos */}
          <div className="sticky top-0 z-10 flex border-b border-slate-200 bg-white px-3.5 lg:px-5">
            <button
              type="button"
              onClick={() => setActiveTab('historial')}
              className={`flex flex-1 items-center justify-center gap-1.5 border-b-2 py-2 text-[11px] font-bold transition sm:text-xs lg:py-2.5 ${
                activeTab === 'historial'
                  ? 'border-slate-900 text-slate-900'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <History className="h-3.5 w-3.5" />
              Historial ({dossier.historial.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('documentos')}
              className={`flex flex-1 items-center justify-center gap-1.5 border-b-2 py-2 text-[11px] font-bold transition sm:text-xs lg:py-2.5 ${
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
          <div className="p-3.5 lg:p-5">
            {activeTab === 'historial' ? (
              <DossierHistoryTimeline dossier={dossier} compact />
            ) : (
              <DossierChecklistPanel dossier={dossier} compact />
            )}

            <div className="mt-3.5 border-t border-slate-100 pt-3 lg:mt-5 lg:pt-4">
              <p className="mb-1.5 text-[10px] font-bold tracking-wider text-slate-400 uppercase lg:mb-2">
                Portales Externos
              </p>
              <DossierExternalLinks dossier={dossier} entity={entity} compact />
            </div>
          </div>
        </div>

        {/* Barra inferior fija en móvil/tablet */}
        <div className="flex shrink-0 items-center justify-between gap-2 border-t border-slate-100 bg-slate-50/50 px-3.5 py-2.5 lg:hidden">
          <button
            type="button"
            onClick={closeDrawer}
            className="inline-flex flex-1 items-center justify-center rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition active:scale-95 hover:bg-slate-50"
          >
            Cerrar
          </button>
          <button
            type="button"
            onClick={() => setMovementModalOpen(true)}
            className="inline-flex flex-[1.6] items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition active:scale-95 hover:bg-slate-800"
          >
            <Plus className="h-3.5 w-3.5" />
            Mover / Nota
          </button>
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
