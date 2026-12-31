import {
  Kanban,
  Landmark,
  MapPin,
  Plus,
  RotateCcw,
  Table2,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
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
  const navigate = useNavigate();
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
    <div className="space-y-5">
      {/* Header + View Switch */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Expedientes
          </h1>
          <p className="mt-1 text-sm text-slate-500 tabular-nums">
            {filteredDossiers.length} expediente{filteredDossiers.length === 1 ? '' : 's'} ·{' '}
            <span className="font-semibold text-slate-700">
              {formatPEN(totalMontoFiltrado)}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-[#E2E8F0] bg-white p-1 shadow-xs">
            <button
              id="view-switch-kanban"
              type="button"
              onClick={() => setViewMode('kanban')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                viewMode === 'kanban'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Kanban className="h-3.5 w-3.5" />
              Kanban
            </button>
            <button
              id="view-switch-table"
              type="button"
              onClick={() => setViewMode('table')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                viewMode === 'table'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Table2 className="h-3.5 w-3.5" />
              Tabla
            </button>
          </div>

          <button
            type="button"
            onClick={() => setNewDossierModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-blue-700"
          >
            <Plus className="h-4 w-4" />
            Nuevo Expediente
          </button>
        </div>
      </div>

      {/* Filtros */}
      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-xs">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <select
            value={filters.entityId}
            onChange={(e) => setFilters({ entityId: e.target.value })}
            aria-label="Filtrar por entidad"
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 outline-none transition focus:border-slate-900 focus:bg-white sm:text-sm"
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
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 outline-none transition focus:border-slate-900 focus:bg-white sm:text-sm"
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
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 outline-none transition focus:border-slate-900 focus:bg-white sm:text-sm"
          >
            <option value="ALL">Todas las oficinas</option>
            {availableOffices.map((off) => (
              <option key={off} value={off}>
                {off}
              </option>
            ))}
          </select>

          <div className="flex gap-2">
            <select
              value={filters.semaforo}
              onChange={(e) =>
                setFilters({
                  semaforo: e.target.value as TrafficLightLevel | 'ALL',
                })
              }
              aria-label="Filtrar por semáforo"
              className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 outline-none transition focus:border-slate-900 focus:bg-white sm:text-sm"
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
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            ) : null}
          </div>
        </div>
      </div>

      {/* Contenido: Vista Kanban o Vista Tabla */}
      {viewMode === 'kanban' ? (
        <div className="-mx-4 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:px-6 lg:mx-0 lg:px-0">
          <div className="grid min-w-[1220px] grid-cols-5 gap-3.5">
            {SIAF_STAGES.map((stage) => {
              const items = filteredDossiers.filter(
                (d) => d.estadoSiaf === stage.key
              );
              const columnTotal = items.reduce((acc, d) => acc + d.monto, 0);

              return (
                <div
                  key={stage.key}
                  className={`flex flex-col rounded-2xl border border-[#E2E8F0] border-t-4 ${stage.columnBorder} bg-slate-100/70`}
                >
                  <div className="flex items-start justify-between gap-2 border-b border-slate-200/70 px-3.5 py-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <h2 className="truncate text-xs font-extrabold tracking-wide text-slate-800 uppercase">
                          {stage.shortLabel}
                        </h2>
                        <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-bold tabular-nums text-slate-600 shadow-xs">
                          {items.length}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs font-bold tabular-nums text-slate-500">
                        {formatPEN(columnTotal)}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col gap-3 p-2.5">
                    {items.length === 0 ? (
                      <div className="rounded-xl border border-dashed border-slate-300 px-3 py-6 text-center text-xs text-slate-400">
                        Sin expedientes
                      </div>
                    ) : (
                      items.map((dossier) => {
                        const company = companyMap.get(dossier.companyId);
                        const entity = entityMap.get(dossier.entityId);
                        return (
                          <article
                            key={dossier.id}
                            onClick={() => navigate(`/expedientes/${dossier.id}`)}
                            className="cursor-pointer overflow-hidden rounded-xl border border-[#E2E8F0] bg-white p-3.5 shadow-xs transition hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md"
                          >
                            {/* Empresa + Semáforo */}
                            <div className="flex items-center justify-between gap-2">
                              <CompanyBadge company={company} compact />
                              <TrafficLightBadge
                                fechaIngresoOficina={dossier.fechaIngresoOficina}
                                estadoSiaf={dossier.estadoSiaf}
                                thresholds={thresholds}
                              />
                            </div>

                            {/* Municipalidad */}
                            <p className="mt-2.5 flex items-center gap-1.5 text-xs font-bold text-slate-900">
                              <Landmark className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                              <span className="line-clamp-1">
                                {entity?.nombre ?? 'Entidad'}
                              </span>
                            </p>

                            {/* Concepto */}
                            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600">
                              {dossier.concepto}
                            </p>

                            {/* Códigos */}
                            <div className="mt-2.5 flex flex-wrap gap-1.5 text-[11px] font-semibold tabular-nums">
                              <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-slate-700">
                                {dossier.nroOrden}
                              </span>
                              <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-slate-600">
                                SIAF {dossier.nroSiaf}
                              </span>
                            </div>

                            {/* Oficina Actual destacada */}
                            <div className="mt-3 flex items-center gap-1.5 rounded-lg border border-blue-100 bg-blue-50/70 px-2.5 py-1.5 text-xs font-bold text-blue-900">
                              <MapPin className="h-3.5 w-3.5 shrink-0 text-blue-600" />
                              <span className="truncate">{dossier.oficinaActual}</span>
                            </div>

                            {/* Monto */}
                            <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
                              <span className="min-w-0 truncate text-[11px] font-medium tabular-nums text-slate-400">
                                {dossier.nroTramiteInterno}
                              </span>
                              <span className="shrink-0 whitespace-nowrap text-sm font-extrabold tabular-nums text-slate-900">
                                {formatPEN(dossier.monto)}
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
        <div className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-xs">
          {filteredDossiers.length === 0 ? (
            <div className="px-6 py-12 text-center text-sm text-slate-500">
              No se encontraron expedientes con los filtros actuales.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                    <th className="px-5 py-3">Empresa / Códigos</th>
                    <th className="px-4 py-3">Entidad & Concepto</th>
                    <th className="px-4 py-3">Oficina Actual</th>
                    <th className="px-4 py-3">Fase SIAF</th>
                    <th className="px-4 py-3">Días</th>
                    <th className="px-5 py-3 text-right">Monto</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredDossiers.map((dossier) => {
                    const company = companyMap.get(dossier.companyId);
                    const entity = entityMap.get(dossier.entityId);
                    return (
                      <tr
                        key={dossier.id}
                        onClick={() => navigate(`/expedientes/${dossier.id}`)}
                        className="cursor-pointer transition hover:bg-slate-50"
                      >
                        <td className="px-5 py-3.5 whitespace-nowrap">
                          <CompanyBadge company={company} compact />
                          <div className="mt-1.5 flex flex-col gap-0.5 font-mono text-[11px] font-semibold tabular-nums text-slate-600">
                            <span>{dossier.nroOrden}</span>
                            <span className="text-slate-400">SIAF {dossier.nroSiaf}</span>
                          </div>
                        </td>
                        <td className="max-w-sm px-4 py-3.5">
                          <p className="text-xs font-bold text-slate-900">
                            {entity?.nombre ?? 'Entidad'}
                          </p>
                          <p className="mt-0.5 line-clamp-1 text-xs text-slate-600">
                            {dossier.concepto}
                          </p>
                          <p className="mt-0.5 text-[11px] tabular-nums text-slate-400">
                            Trámite: {dossier.nroTramiteInterno}
                          </p>
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <span className="inline-flex items-center gap-1.5 rounded-lg border border-blue-100 bg-blue-50/70 px-2.5 py-1 text-xs font-bold text-blue-900">
                            <MapPin className="h-3.5 w-3.5 text-blue-600" />
                            {dossier.oficinaActual}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <SiafBadge status={dossier.estadoSiaf} />
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <TrafficLightBadge
                            fechaIngresoOficina={dossier.fechaIngresoOficina}
                            estadoSiaf={dossier.estadoSiaf}
                            thresholds={thresholds}
                            showLabel
                          />
                        </td>
                        <td className="px-5 py-3.5 text-right whitespace-nowrap font-extrabold tabular-nums text-slate-900">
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
