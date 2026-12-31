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
import { calculateDaysInOffice, formatDatePE } from '../utils/dates';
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
    <div className="space-y-6">
      {/* Encabezado */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Dashboard de Cobranza
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {selectedCompany
              ? `Mostrando expedientes de ${selectedCompany.razonSocial} · RUC ${selectedCompany.ruc}`
              : 'Vista consolidada multi-RUC · Control financiero SIAF y ubicación física'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setNewDossierModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 self-start rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-slate-800 sm:self-auto"
        >
          <Plus className="h-4 w-4" />
          Nuevo Expediente
        </button>
      </div>

      {/* 4 KPI Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs transition hover:border-slate-300">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
              Total por Cobrar
            </p>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
              <Wallet className="h-4.5 w-4.5" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-extrabold tracking-tight tabular-nums text-slate-900">
            {formatPEN(kpis.totalPorCobrar)}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            {kpis.totalPorCobrarCount} expedientes activos pendientes de pago
          </p>
        </div>

        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs transition hover:border-amber-300">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
              En Devengado
            </p>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <Clock className="h-4.5 w-4.5" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-extrabold tracking-tight tabular-nums text-slate-900">
            {formatPEN(kpis.enDevengado)}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            {kpis.enDevengadoCount} expediente{kpis.enDevengadoCount === 1 ? '' : 's'} en Contabilidad / Tesorería
          </p>
        </div>

        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs transition hover:border-sky-300">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
              Girado por caer
            </p>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
              <Send className="h-4.5 w-4.5" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-extrabold tracking-tight tabular-nums text-slate-900">
            {formatPEN(kpis.giradoPorCaer)}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            {kpis.giradoPorCaerCount} giro{kpis.giradoPorCaerCount === 1 ? '' : 's'} listo{kpis.giradoPorCaerCount === 1 ? '' : 's'} para abono CCI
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
          className="rounded-2xl border border-[#E2E8F0] bg-white p-5 text-left shadow-xs transition hover:border-red-300 hover:bg-red-50/20"
        >
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
              Expedientes Estancados
            </p>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <AlertTriangle className="h-4.5 w-4.5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <p className="text-2xl font-extrabold tracking-tight tabular-nums text-red-600">
              {kpis.estancadosCount}
            </p>
            <span className="text-xs font-semibold text-red-600/80 tabular-nums">
              ≥ {thresholds.criticalDays} días
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            {formatPEN(kpis.estancadosMonto)} retenidos en oficinas
          </p>
        </button>
      </section>

      {/* Embudo / Barras horizontales por fase SIAF */}
      <section className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs sm:p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Embudo de Cobranza por Fase SIAF
            </h2>
            <p className="text-xs text-slate-500">
              Haz clic en una fase para abrir esos expedientes filtrados.
            </p>
          </div>
          <Link
            to="/expedientes"
            className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700"
          >
            Ver tablero completo
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="space-y-3.5">
          {funnelData.map((row) => (
            <button
              key={row.key}
              type="button"
              onClick={() => handleStageJump(row.key)}
              className="group block w-full rounded-xl p-2 -mx-2 text-left transition hover:bg-slate-50"
            >
              <div className="mb-1.5 flex items-center justify-between gap-3 text-xs sm:text-sm">
                <div className="flex items-center gap-2">
                  <span className={`h-2.5 w-2.5 rounded-full ${row.dotColor}`} />
                  <span className="font-semibold text-slate-800 group-hover:text-slate-950">
                    {row.label}
                  </span>
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-slate-600">
                    {row.count} exp.
                  </span>
                </div>
                <span className="font-bold tabular-nums text-slate-900">
                  {formatPEN(row.amount)}
                </span>
              </div>
              <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100">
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

      {/* Tabla: Expedientes que requieren atención hoy */}
      <section className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-4 sm:px-6">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Expedientes que requieren atención hoy
            </h2>
            <p className="text-xs text-slate-500">
              Ordenados de mayor a menor cantidad de días sin movimiento en oficina.
            </p>
          </div>
          <div className="flex items-center gap-2 text-[11px] font-semibold text-slate-500">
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
          <div className="px-6 py-12 text-center text-sm text-slate-500">
            No hay expedientes pendientes de cobro para el filtro seleccionado.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                  <th className="px-5 py-3">Semáforo</th>
                  <th className="px-4 py-3">Expediente / Concepto</th>
                  <th className="px-4 py-3">Entidad</th>
                  <th className="px-4 py-3">Oficina Actual</th>
                  <th className="px-4 py-3">Fase SIAF</th>
                  <th className="px-5 py-3 text-right">Monto</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {attentionList.map(({ dossier }) => {
                  const company = companyMap.get(dossier.companyId);
                  const entity = entityMap.get(dossier.entityId);
                  return (
                    <tr
                      key={dossier.id}
                      onClick={() => navigate(`/expedientes/${dossier.id}`)}
                      className="cursor-pointer transition hover:bg-slate-50/80"
                    >
                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <TrafficLightBadge
                          fechaIngresoOficina={dossier.fechaIngresoOficina}
                          estadoSiaf={dossier.estadoSiaf}
                          thresholds={thresholds}
                          showLabel
                        />
                        <p className="mt-1 text-[11px] text-slate-400">
                          Desde {formatDatePE(dossier.fechaIngresoOficina)}
                        </p>
                      </td>
                      <td className="max-w-xs px-4 py-3.5">
                        <div className="mb-1 flex flex-wrap items-center gap-1.5">
                          <CompanyBadge company={company} compact />
                          <span className="font-mono text-xs font-semibold tabular-nums text-slate-700">
                            {dossier.nroOrden}
                          </span>
                          <span className="font-mono text-[11px] tabular-nums text-slate-400">
                            SIAF {dossier.nroSiaf}
                          </span>
                        </div>
                        <p className="line-clamp-1 text-xs font-medium text-slate-700">
                          {dossier.concepto}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-start gap-1.5">
                          <Landmark className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                          <div>
                            <p className="text-xs font-semibold text-slate-800">
                              {entity?.nombre ?? 'Entidad'}
                            </p>
                            <p className="text-[11px] tabular-nums text-slate-400">
                              UE {entity?.codigoUE ?? '—'} · {dossier.nroTramiteInterno}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-bold text-slate-800">
                          <MapPin className="h-3.5 w-3.5 text-blue-600" />
                          {dossier.oficinaActual}
                        </span>
                        {dossier.responsableOficina ? (
                          <p className="mt-1 text-[11px] text-slate-500">
                            {dossier.responsableOficina}
                          </p>
                        ) : null}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <SiafBadge status={dossier.estadoSiaf} />
                      </td>
                      <td className="px-5 py-3.5 text-right whitespace-nowrap">
                        <span className="text-sm font-extrabold tabular-nums text-slate-900">
                          {formatPEN(dossier.monto)}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
