import {
  AlertTriangle,
  ArrowRight,
  Clock,
  Landmark,
  MapPin,
  Plus,
  Send,
  Wallet,
} from 'lucide-react';
import { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  CompanyBadge,
  SiafBadge,
  TrafficLightBadge,
} from '../components/ui/Badges';
import { useAppStore } from '../store/useAppStore';
import type { SiafStatus } from '../types';
import { SIAF_STAGES } from '../utils/constants';
import { calculateDaysInOffice } from '../utils/dates';
import { formatPEN } from '../utils/format';
import { filterByCompanyAndSearch } from '../utils/selectors';

export function DashboardPage() {
  const navigate = useNavigate();

  const companies = useAppStore((s) => s.companies);
  const entities = useAppStore((s) => s.entities);
  const dossiers = useAppStore((s) => s.dossiers);
  const thresholds = useAppStore((s) => s.thresholds);
  const selectedCompanyId = useAppStore((s) => s.selectedCompanyId);
  const searchQuery = useAppStore((s) => s.searchQuery);
  const setFilters = useAppStore((s) => s.setFilters);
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

  const scopedDossiers = useMemo(
    () => filterByCompanyAndSearch(dossiers, entities, selectedCompanyId, searchQuery),
    [dossiers, entities, selectedCompanyId, searchQuery]
  );

  const kpis = useMemo(() => {
    const unpaid = scopedDossiers.filter((d) => d.estadoSiaf !== 'PAGADO');
    const devengado = scopedDossiers.filter((d) => d.estadoSiaf === 'DEVENGADO');
    const girado = scopedDossiers.filter((d) => d.estadoSiaf === 'GIRADO');
    const stalled = unpaid.filter(
      (d) => calculateDaysInOffice(d.fechaIngresoOficina) >= thresholds.criticalDays
    );

    const sum = (arr: typeof scopedDossiers) =>
      arr.reduce((acc, item) => acc + item.monto, 0);

    return {
      totalPorCobrar: sum(unpaid),
      totalPorCobrarCount: unpaid.length,
      enDevengado: sum(devengado),
      enDevengadoCount: devengado.length,
      giradoPorCaer: sum(girado),
      giradoPorCaerCount: girado.length,
      estancadosCount: stalled.length,
      estancadosMonto: sum(stalled),
    };
  }, [scopedDossiers, thresholds.criticalDays]);

  const funnelData = useMemo(() => {
    const totals = SIAF_STAGES.map((stage) => {
      const items = scopedDossiers.filter((d) => d.estadoSiaf === stage.key);
      const amount = items.reduce((acc, item) => acc + item.monto, 0);
      return {
        ...stage,
        count: items.length,
        amount,
      };
    });
    const maxAmount = Math.max(1, ...totals.map((t) => t.amount));
    return totals.map((row) => ({
      ...row,
      percent: Math.round((row.amount / maxAmount) * 100),
    }));
  }, [scopedDossiers]);

  const attentionList = useMemo(() => {
    return scopedDossiers
      .filter((d) => d.estadoSiaf !== 'PAGADO')
      .map((dossier) => ({
        dossier,
        days: calculateDaysInOffice(dossier.fechaIngresoOficina),
      }))
      .sort((a, b) => b.days - a.days || b.dossier.monto - a.dossier.monto);
  }, [scopedDossiers]);

  const handleStageJump = (status: SiafStatus) => {
    setFilters({ estadoSiaf: status, semaforo: 'ALL', entityId: 'ALL', oficina: 'ALL' });
    navigate('/expedientes');
  };

  const selectedCompany = companyMap.get(selectedCompanyId);

  return (
    <div className="space-y-3 sm:space-y-4 lg:space-y-6">
      {/* Encabezado */}
      <div className="flex items-center justify-between gap-2 sm:items-end">
        <div className="min-w-0">
          <h1 className="text-lg font-extrabold tracking-tight text-slate-900 sm:text-xl lg:text-2xl">
            Dashboard de Cobranza
          </h1>
          <p className="mt-0.5 line-clamp-1 text-[11px] text-slate-500 sm:text-xs lg:mt-1 lg:line-clamp-none lg:text-sm">
            {selectedCompany
              ? `${selectedCompany.razonSocial} · RUC ${selectedCompany.ruc}`
              : 'Vista consolidada multi-RUC · Control SIAF y ubicación física'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setNewDossierModalOpen(true)}
          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-slate-800 sm:rounded-xl sm:px-3.5 sm:py-2 lg:gap-2 lg:px-4 lg:py-2.5 lg:text-sm"
        >
          <Plus className="h-3.5 w-3.5 lg:h-4 lg:w-4" />
          <span className="sm:hidden">Nuevo</span>
          <span className="hidden sm:inline">Nuevo Expediente</span>
        </button>
      </div>

      {/* 4 KPI Cards: 2 columnas en móvil y tablet, 4 en escritorio xl */}
      <section className="grid grid-cols-2 gap-2 sm:gap-3 xl:grid-cols-4 xl:gap-4">
        <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-2.5 transition hover:border-slate-300 sm:p-3.5 xl:p-5">
          <div className="flex items-start justify-between gap-1.5">
            <p className="text-[10px] leading-tight font-semibold tracking-wide text-slate-500 uppercase sm:text-[11px] xl:text-xs">
              Total por Cobrar
            </p>
            <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600 sm:h-7 sm:w-7 xl:h-8 xl:w-8">
              <Wallet className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </div>
          </div>
          <p className="mt-1.5 truncate text-[15px] leading-tight font-bold tracking-tight tabular-nums text-slate-900 sm:mt-2 sm:text-xl xl:mt-3 xl:text-2xl">
            {formatPEN(kpis.totalPorCobrar)}
          </p>
          <p className="mt-0.5 line-clamp-1 text-[10px] leading-tight text-slate-500 tabular-nums sm:text-[11px] xl:mt-1 xl:line-clamp-none xl:text-xs">
            {kpis.totalPorCobrarCount} exp. activos pendientes
          </p>
        </div>

        <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-2.5 transition hover:border-slate-300 sm:p-3.5 xl:p-5">
          <div className="flex items-start justify-between gap-1.5">
            <p className="text-[10px] leading-tight font-semibold tracking-wide text-slate-500 uppercase sm:text-[11px] xl:text-xs">
              En Devengado
            </p>
            <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600 sm:h-7 sm:w-7 xl:h-8 xl:w-8">
              <Clock className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </div>
          </div>
          <p className="mt-1.5 truncate text-[15px] leading-tight font-bold tracking-tight tabular-nums text-slate-900 sm:mt-2 sm:text-xl xl:mt-3 xl:text-2xl">
            {formatPEN(kpis.enDevengado)}
          </p>
          <p className="mt-0.5 line-clamp-1 text-[10px] leading-tight text-slate-500 tabular-nums sm:text-[11px] xl:mt-1 xl:line-clamp-none xl:text-xs">
            {kpis.enDevengadoCount} en Contabilidad / Tesorería
          </p>
        </div>

        <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-2.5 transition hover:border-slate-300 sm:p-3.5 xl:p-5">
          <div className="flex items-start justify-between gap-1.5">
            <p className="text-[10px] leading-tight font-semibold tracking-wide text-slate-500 uppercase sm:text-[11px] xl:text-xs">
              Girado por caer
            </p>
            <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600 sm:h-7 sm:w-7 xl:h-8 xl:w-8">
              <Send className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </div>
          </div>
          <p className="mt-1.5 truncate text-[15px] leading-tight font-bold tracking-tight tabular-nums text-slate-900 sm:mt-2 sm:text-xl xl:mt-3 xl:text-2xl">
            {formatPEN(kpis.giradoPorCaer)}
          </p>
          <p className="mt-0.5 line-clamp-1 text-[10px] leading-tight text-slate-500 tabular-nums sm:text-[11px] xl:mt-1 xl:line-clamp-none xl:text-xs">
            {kpis.giradoPorCaerCount} giro{kpis.giradoPorCaerCount === 1 ? '' : 's'} listo{kpis.giradoPorCaerCount === 1 ? '' : 's'} abono CCI
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setFilters({
              entityId: 'ALL',
              estadoSiaf: 'ALL',
              oficina: 'ALL',
              semaforo: 'critical',
            });
            navigate('/expedientes');
          }}
          className="min-w-0 rounded-xl border border-slate-200 bg-white p-2.5 text-left transition hover:border-red-300 hover:bg-red-50/20 sm:p-3.5 xl:p-5"
        >
          <div className="flex items-start justify-between gap-1.5">
            <p className="text-[10px] leading-tight font-semibold tracking-wide text-slate-500 uppercase sm:text-[11px] xl:text-xs">
              Expedientes Estancados
            </p>
            <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-red-50 text-red-600 sm:h-7 sm:w-7 xl:h-8 xl:w-8">
              <AlertTriangle className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </div>
          </div>
          <div className="mt-1.5 flex items-baseline gap-1.5 sm:mt-2 sm:gap-2 xl:mt-3">
            <p className="text-[15px] leading-tight font-bold tracking-tight tabular-nums text-red-600 sm:text-xl xl:text-2xl">
              {kpis.estancadosCount}
            </p>
            <span className="text-[10px] font-semibold text-red-600/80 tabular-nums sm:text-[11px] xl:text-xs">
              ≥ {thresholds.criticalDays}d
            </span>
          </div>
          <p className="mt-0.5 line-clamp-1 text-[10px] leading-tight text-slate-500 tabular-nums sm:text-[11px] xl:mt-1 xl:line-clamp-none xl:text-xs">
            {formatPEN(kpis.estancadosMonto)} retenidos
          </p>
        </button>
      </section>

      {/* Embudo / Barras horizontales por fase SIAF */}
      <section className="rounded-xl border border-slate-200 bg-white p-3 sm:p-4 lg:p-6">
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 sm:mb-3.5 lg:mb-5">
          <div>
            <h2 className="text-sm font-bold text-slate-900 lg:text-base">
              Embudo de Cobranza por Fase SIAF
            </h2>
            <p className="text-[11px] text-slate-500 lg:text-xs">
              Toca una fase para ver esos expedientes filtrados.
            </p>
          </div>
          <Link
            to="/expedientes"
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-700 hover:text-slate-900 lg:text-xs"
          >
            Ver tablero
            <ArrowRight className="h-3 w-3 lg:h-3.5 lg:w-3.5" />
          </Link>
        </div>

        <div className="space-y-1.5 sm:space-y-2 lg:space-y-3">
          {funnelData.map((row) => (
            <button
              key={row.key}
              type="button"
              onClick={() => handleStageJump(row.key)}
              className="group -mx-1.5 block w-full rounded-lg p-1.5 text-left transition hover:bg-slate-50 lg:-mx-2 lg:rounded-xl lg:p-2"
            >
              <div className="mb-1 flex items-center justify-between gap-2 text-[11px] sm:text-xs lg:mb-1.5 lg:gap-3 lg:text-sm">
                <div className="flex items-center gap-1.5 lg:gap-2">
                  <span className={`h-2 w-2 rounded-full lg:h-2.5 lg:w-2.5 ${row.dotColor}`} />
                  <span className="font-semibold text-slate-800 group-hover:text-slate-950">
                    {row.label}
                  </span>
                  <span className="rounded-full bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold tabular-nums text-slate-600 lg:px-2 lg:text-[11px]">
                    {row.count} exp.
                  </span>
                </div>
                <span className="font-bold tabular-nums text-slate-900">
                  {formatPEN(row.amount)}
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 sm:h-2 lg:h-2.5">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${row.amount > 0 ? Math.max(4, row.percent) : 0}%`,
                    backgroundColor: row.barColor,
                  }}
                />
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Tabla limpia (4 datos clave): Expedientes que requieren atención hoy */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-3 py-2.5 sm:px-4 sm:py-3 lg:px-6 lg:py-4">
          <div>
            <h2 className="text-sm font-bold text-slate-900 lg:text-base">
              Expedientes que requieren atención hoy
            </h2>
            <p className="text-[11px] text-slate-500 lg:text-xs">
              Haz clic en una fila para ver historial y checklist en el panel lateral.
            </p>
          </div>
          <div className="flex items-center gap-2 text-[10px] font-semibold text-slate-500 lg:text-[11px]">
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />0–
              {thresholds.warningDays - 1}d
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-amber-500" />
              {thresholds.warningDays}–{thresholds.criticalDays - 1}d
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-red-500" />
              {thresholds.criticalDays}+d
            </span>
          </div>
        </div>

        {attentionList.length === 0 ? (
          <div className="px-4 py-8 text-center text-xs text-slate-500 lg:px-6 lg:py-12 lg:text-sm">
            No hay expedientes pendientes de cobro para el filtro seleccionado.
          </div>
        ) : (
          <>
            {/* Lista ultra-compacta de 4 datos clave para móvil */}
            <div className="divide-y divide-slate-100 md:hidden">
              {attentionList.map(({ dossier }) => {
                const company = companyMap.get(dossier.companyId);
                const entity = entityMap.get(dossier.entityId);
                return (
                  <button
                    key={dossier.id}
                    type="button"
                    onClick={() => setActiveDossierId(dossier.id)}
                    className="block w-full px-3 py-2.5 text-left transition active:bg-slate-50"
                  >
                    {/* Dato 1 y 2: Entidad + Monto */}
                    <div className="flex items-center justify-between gap-2">
                      <span className="min-w-0 truncate text-xs font-semibold text-slate-900">
                        {entity?.nombre ?? 'Entidad'}
                      </span>
                      <span className="shrink-0 text-xs font-bold tabular-nums text-slate-900">
                        {formatPEN(dossier.monto)}
                      </span>
                    </div>

                    {/* Dato 3 y 4: Oficina actual + Semáforo/SIAF + OC */}
                    <div className="mt-1.5 flex items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-1.5">
                        <CompanyBadge company={company} compact />
                        <span className="inline-flex min-w-0 items-center gap-1 truncate text-[11px] font-medium text-slate-600">
                          <MapPin className="h-3 w-3 shrink-0 text-slate-400" />
                          <span className="truncate">{dossier.oficinaActual}</span>
                        </span>
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5">
                        <SiafBadge status={dossier.estadoSiaf} />
                        <TrafficLightBadge
                          fechaIngresoOficina={dossier.fechaIngresoOficina}
                          estadoSiaf={dossier.estadoSiaf}
                          thresholds={thresholds}
                        />
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Tabla limpia de 4 columnas en tablet y escritorio */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[680px] border-collapse text-left text-xs lg:min-w-[740px] lg:text-sm">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70 text-[10px] font-semibold tracking-wider text-slate-500 uppercase lg:text-[11px]">
                    <th className="px-4 py-2.5 lg:px-5 lg:py-3">Entidad / Expediente</th>
                    <th className="px-3 py-2.5 lg:px-4 lg:py-3">Oficina Actual</th>
                    <th className="px-3 py-2.5 lg:px-4 lg:py-3">Estado SIAF / Días</th>
                    <th className="px-4 py-2.5 text-right lg:px-5 lg:py-3">Monto</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {attentionList.map(({ dossier }) => {
                    const company = companyMap.get(dossier.companyId);
                    const entity = entityMap.get(dossier.entityId);
                    return (
                      <tr
                        key={dossier.id}
                        onClick={() => setActiveDossierId(dossier.id)}
                        className="cursor-pointer transition hover:bg-slate-50/90"
                      >
                        <td className="px-4 py-2.5 lg:px-5 lg:py-3">
                          <div className="flex items-center gap-2">
                            <Landmark className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                            <span className="truncate font-semibold text-slate-900">
                              {entity?.nombre ?? 'Entidad'}
                            </span>
                          </div>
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
                        <td className="px-4 py-2.5 text-right whitespace-nowrap lg:px-5 lg:py-3">
                          <span className="text-xs font-bold tabular-nums text-slate-900 lg:text-sm">
                            {formatPEN(dossier.monto)}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
