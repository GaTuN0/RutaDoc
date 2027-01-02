import {
  Kanban,
  Landmark,
  MapPin,
  Plus,
  RotateCcw,
  Table2,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  CompanyBadge,
  SiafBadge,
  TrafficLightBadge,
} from '../components/ui/Badges';
import { useAppStore } from '../store/useAppStore';
import type { SiafStatus, TrafficLightLevel } from '../types';
import { DEFAULT_OFFICES, SIAF_STAGES } from '../utils/constants';
import { calculateDaysInOffice } from '../utils/dates';
import { formatPEN } from '../utils/format';
import {
  applyDossierFilters,
  filterByCompanyAndSearch,
} from '../utils/selectors';

type ViewMode = 'kanban' | 'table';

export function DossiersPage() {
  const [viewMode, setViewMode] = useState<ViewMode>('kanban');

  const companies = useAppStore((s) => s.companies);
  const entities = useAppStore((s) => s.entities);
  const dossiers = useAppStore((s) => s.dossiers);
  const thresholds = useAppStore((s) => s.thresholds);
  const selectedCompanyId = useAppStore((s) => s.selectedCompanyId);
  const searchQuery = useAppStore((s) => s.searchQuery);
  const filters = useAppStore((s) => s.filters);
  const setFilters = useAppStore((s) => s.setFilters);
  const resetFilters = useAppStore((s) => s.resetFilters);
  const setNewDossierModalOpen = useAppStore((s) => s.setNewDossierModalOpen);
  const setActiveDossierId = useAppStore((s) => s.setActiveDossierId);

  const companyMap = useMemo(
    () => new Map(companies.map((c) => [c.id, c])),
    [companies]
  );
  const entityMap = useMemo(
    () => new Map(entities.map((e) => [e.id, e])),
    [entities]
  );

  const availableOffices = useMemo(() => {
    const officeSet = new Set<string>(DEFAULT_OFFICES);
    entities.forEach((e) => e.oficinasFrecuentes.forEach((o) => officeSet.add(o)));
    dossiers.forEach((d) => officeSet.add(d.oficinaActual));
    return Array.from(officeSet);
  }, [entities, dossiers]);

  const filteredDossiers = useMemo(() => {
    const scoped = filterByCompanyAndSearch(
      dossiers,
      entities,
      selectedCompanyId,
      searchQuery
    );
    return applyDossierFilters(scoped, filters, thresholds).sort(
      (a, b) =>
        calculateDaysInOffice(b.fechaIngresoOficina) -
        calculateDaysInOffice(a.fechaIngresoOficina)
    );
  }, [dossiers, entities, selectedCompanyId, searchQuery, filters, thresholds]);

  const hasActiveFilters =
    filters.entityId !== 'ALL' ||
    filters.estadoSiaf !== 'ALL' ||
    filters.oficina !== 'ALL' ||
    filters.semaforo !== 'ALL';

  const totalMontoFiltrado = useMemo(
    () => filteredDossiers.reduce((acc, d) => acc + d.monto, 0),
    [filteredDossiers]
  );

  return (
    <div className="space-y-3 sm:space-y-4 lg:space-y-5">
      {/* Header + View Switch */}
      <div className="flex flex-wrap items-center justify-between gap-2 sm:items-end">
        <div>
          <h1 className="text-lg font-extrabold tracking-tight text-slate-900 sm:text-xl lg:text-2xl">
            Expedientes
          </h1>
          <p className="mt-0.5 text-xs text-slate-500 tabular-nums lg:mt-1 lg:text-sm">
            {filteredDossiers.length} expediente{filteredDossiers.length === 1 ? '' : 's'} ·{' '}
            <span className="font-semibold text-slate-700">
              {formatPEN(totalMontoFiltrado)}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-0.5 sm:p-1">
            <button
              id="view-switch-kanban"
              type="button"
              onClick={() => setViewMode('kanban')}
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition sm:gap-1.5 sm:px-3 sm:py-1.5 sm:text-xs ${
                viewMode === 'kanban'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Kanban className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
              Kanban
            </button>
            <button
              id="view-switch-table"
              type="button"
              onClick={() => setViewMode('table')}
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition sm:gap-1.5 sm:px-3 sm:py-1.5 sm:text-xs ${
                viewMode === 'table'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Table2 className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
              Tabla
            </button>
          </div>

          <button
            type="button"
            onClick={() => setNewDossierModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-800 sm:px-3.5 sm:py-2 lg:gap-2 lg:px-4 lg:text-sm"
          >
            <Plus className="h-3.5 w-3.5 lg:h-4 lg:w-4" />
            <span className="sm:hidden">Nuevo</span>
            <span className="hidden sm:inline">Nuevo Expediente</span>
          </button>
        </div>
      </div>

      {/* Filtros: 2 columnas en móvil y tablet, 4 en escritorio xl */}
      <div className="rounded-xl border border-slate-200 bg-white p-2.5 sm:p-3 lg:p-4">
        <div className="grid grid-cols-2 gap-2 sm:gap-2.5 xl:grid-cols-4 xl:gap-3">
          <select
            value={filters.entityId}
            onChange={(e) => setFilters({ entityId: e.target.value })}
            aria-label="Filtrar por entidad"
            className="w-full min-w-0 truncate rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5 text-[11px] font-semibold text-slate-700 outline-none transition focus:border-slate-900 focus:bg-white sm:rounded-xl sm:px-3 sm:py-2 sm:text-xs xl:text-sm"
          >
            <option value="ALL">Todas las entidades</option>
            {entities.map((ent) => (
              <option key={ent.id} value={ent.id}>
                {ent.nombre}
              </option>
            ))}
          </select>

          <select
            value={filters.estadoSiaf}
            onChange={(e) =>
              setFilters({ estadoSiaf: e.target.value as SiafStatus | 'ALL' })
            }
            aria-label="Filtrar por fase SIAF"
            className="w-full min-w-0 truncate rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5 text-[11px] font-semibold text-slate-700 outline-none transition focus:border-slate-900 focus:bg-white sm:rounded-xl sm:px-3 sm:py-2 sm:text-xs xl:text-sm"
          >
            <option value="ALL">Todas las fases SIAF</option>
            {SIAF_STAGES.map((st) => (
              <option key={st.key} value={st.key}>
                {st.label}
              </option>
            ))}
          </select>

          <select
            value={filters.oficina}
            onChange={(e) => setFilters({ oficina: e.target.value })}
            aria-label="Filtrar por oficina"
            className="w-full min-w-0 truncate rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5 text-[11px] font-semibold text-slate-700 outline-none transition focus:border-slate-900 focus:bg-white sm:rounded-xl sm:px-3 sm:py-2 sm:text-xs xl:text-sm"
          >
            <option value="ALL">Todas las oficinas</option>
            {availableOffices.map((off) => (
              <option key={off} value={off}>
                {off}
              </option>
            ))}
          </select>

          <div className="flex min-w-0 gap-1.5 sm:gap-2">
            <select
              value={filters.semaforo}
              onChange={(e) =>
                setFilters({
                  semaforo: e.target.value as TrafficLightLevel | 'ALL',
                })
              }
              aria-label="Filtrar por semáforo"
              className="min-w-0 flex-1 truncate rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5 text-[11px] font-semibold text-slate-700 outline-none transition focus:border-slate-900 focus:bg-white sm:rounded-xl sm:px-3 sm:py-2 sm:text-xs xl:text-sm"
            >
              <option value="ALL">Todo semáforo</option>
              <option value="normal">
                Normal (0–{thresholds.warningDays - 1}d)
              </option>
              <option value="warning">
                Alerta ({thresholds.warningDays}–{thresholds.criticalDays - 1}d)
              </option>
              <option value="critical">
                Crítico ({thresholds.criticalDays}+d)
              </option>
              <option value="paid">Pagado</option>
            </select>

            {hasActiveFilters ? (
              <button
                type="button"
                onClick={resetFilters}
                title="Limpiar filtros"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 sm:h-9 sm:w-9 sm:rounded-xl xl:h-10 xl:w-10"
              >
                <RotateCcw className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              </button>
            ) : null}
          </div>
        </div>
      </div>

      {/* Contenido: Vista Kanban o Vista Tabla */}
      {viewMode === 'kanban' ? (
        <div className="-mx-2.5 overflow-x-auto px-2.5 pb-2 sm:-mx-4 sm:px-4 lg:mx-0 lg:px-0">
          <div className="grid min-w-[1040px] grid-cols-5 gap-2.5 lg:min-w-[1220px] lg:gap-3.5">
            {SIAF_STAGES.map((stage) => {
              const items = filteredDossiers.filter(
                (d) => d.estadoSiaf === stage.key
              );
              const columnTotal = items.reduce((acc, d) => acc + d.monto, 0);

              return (
                <div
                  key={stage.key}
                  className="flex flex-col rounded-xl border border-slate-200 bg-slate-100/60"
                >
                  <div className="flex items-start justify-between gap-2 border-b border-slate-200/80 px-3 py-2.5 lg:px-3.5 lg:py-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className={`h-2 w-2 shrink-0 rounded-full ${stage.dotColor}`} />
                        <h2 className="truncate text-[11px] font-bold tracking-wide text-slate-800 uppercase lg:text-xs">
                          {stage.shortLabel}
                        </h2>
                        <span className="rounded-full bg-white px-1.5 py-0.5 text-[10px] font-semibold tabular-nums text-slate-600 lg:px-2 lg:text-[11px]">
                          {items.length}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] font-semibold tabular-nums text-slate-500 lg:text-xs">
                        {formatPEN(columnTotal)}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col gap-2 p-2 lg:gap-2.5 lg:p-2.5">
                    {items.length === 0 ? (
                      <div className="rounded-xl border border-dashed border-slate-300 px-2.5 py-4 text-center text-[11px] text-slate-400 lg:px-3 lg:py-6 lg:text-xs">
                        Sin expedientes
                      </div>
                    ) : (
                      items.map((dossier) => {
                        const company = companyMap.get(dossier.companyId);
                        const entity = entityMap.get(dossier.entityId);
                        return (
                          <article
                            key={dossier.id}
                            onClick={() => setActiveDossierId(dossier.id)}
                            className="cursor-pointer overflow-hidden rounded-xl border border-slate-200 bg-white p-2.5 transition hover:border-slate-300 lg:p-3.5"
                          >
                            {/* 1. Entidad + Semáforo */}
                            <div className="flex items-center justify-between gap-2">
                              <p className="flex min-w-0 items-center gap-1 text-[11px] font-semibold text-slate-900 lg:text-xs">
                                <Landmark className="h-3 w-3 shrink-0 text-slate-400 lg:h-3.5 lg:w-3.5" />
                                <span className="truncate">
                                  {entity?.nombre ?? 'Entidad'}
                                </span>
                              </p>
                              <TrafficLightBadge
                                fechaIngresoOficina={dossier.fechaIngresoOficina}
                                estadoSiaf={dossier.estadoSiaf}
                                thresholds={thresholds}
                              />
                            </div>

                            {/* 2. Monto + Código OC/SIAF */}
                            <div className="mt-2 flex items-baseline justify-between gap-2">
                              <span className="text-xs font-bold tabular-nums text-slate-900 lg:text-sm">
                                {formatPEN(dossier.monto)}
                              </span>
                              <span className="truncate font-mono text-[10px] font-medium tabular-nums text-slate-500 lg:text-[11px]">
                                {dossier.nroOrden} · {dossier.nroSiaf}
                              </span>
                            </div>

                            {/* 3. Oficina Actual (sutil, sin caja azul pesada) */}
                            <div className="mt-2 flex items-center gap-1 text-[11px] font-medium text-slate-600 lg:text-xs">
                              <MapPin className="h-3 w-3 shrink-0 text-slate-400 lg:h-3.5 lg:w-3.5" />
                              <span className="truncate">{dossier.oficinaActual}</span>
                            </div>

                            {/* 4. Empresa */}
                            <div className="mt-2 flex items-center justify-between gap-2 border-t border-slate-100 pt-2">
                              <CompanyBadge company={company} compact />
                              <span className="shrink-0 font-mono text-[10px] tabular-nums text-slate-400">
                                {dossier.nroTramiteInterno}
                              </span>
                            </div>
                          </article>
                        );
                      })
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          {filteredDossiers.length === 0 ? (
            <div className="px-4 py-8 text-center text-xs text-slate-500 lg:px-6 lg:py-12 lg:text-sm">
              No se encontraron expedientes con los filtros actuales.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] border-collapse text-left text-xs lg:min-w-[820px] lg:text-sm">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70 text-[10px] font-semibold tracking-wider text-slate-500 uppercase lg:text-[11px]">
                    <th className="px-3.5 py-2.5 lg:px-5 lg:py-3">Entidad / Expediente</th>
                    <th className="px-3 py-2.5 lg:px-4 lg:py-3">Oficina Actual</th>
                    <th className="px-3 py-2.5 lg:px-4 lg:py-3">Fase SIAF / Semáforo</th>
                    <th className="px-3.5 py-2.5 text-right lg:px-5 lg:py-3">Monto</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredDossiers.map((dossier) => {
                    const company = companyMap.get(dossier.companyId);
                    const entity = entityMap.get(dossier.entityId);
                    return (
                      <tr
                        key={dossier.id}
                        onClick={() => setActiveDossierId(dossier.id)}
                        className="cursor-pointer transition hover:bg-slate-50"
                      >
                        <td className="px-3.5 py-2.5 lg:px-5 lg:py-3">
                          <p className="text-xs font-semibold text-slate-900">
                            {entity?.nombre ?? 'Entidad'}
                          </p>
                          <div className="mt-1 flex flex-wrap items-center gap-1.5">
                            <CompanyBadge company={company} compact />
                            <span className="font-mono text-[11px] font-medium tabular-nums text-slate-500">
                              {dossier.nroOrden} · SIAF {dossier.nroSiaf}
                            </span>
                          </div>
                        </td>
                        <td className="px-3 py-2.5 whitespace-nowrap lg:px-4 lg:py-3">
                          <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700">
                            <MapPin className="h-3.5 w-3.5 text-slate-400" />
                            {dossier.oficinaActual}
                          </span>
                        </td>
                        <td className="px-3 py-2.5 whitespace-nowrap lg:px-4 lg:py-3">
                          <div className="flex items-center gap-1.5">
                            <SiafBadge status={dossier.estadoSiaf} />
                            <TrafficLightBadge
                              fechaIngresoOficina={dossier.fechaIngresoOficina}
                              estadoSiaf={dossier.estadoSiaf}
                              thresholds={thresholds}
                            />
                          </div>
                        </td>
                        <td className="px-3.5 py-2.5 text-right whitespace-nowrap font-bold tabular-nums text-slate-900 lg:px-5 lg:py-3">
                          {formatPEN(dossier.monto)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
