import type { Company, Dossier, Entity, TrafficLightThresholds } from '../types';
import { SIAF_STAGE_MAP } from './constants';
import { calculateDaysInOffice, formatDatePE } from './dates';

const penFormatter = new Intl.NumberFormat('es-PE', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const penCompactFormatter = new Intl.NumberFormat('es-PE', {
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

export function formatPEN(amount: number, compact = false): string {
  const formatted = compact
    ? penCompactFormatter.format(amount)
    : penFormatter.format(amount);
  return `S/ ${formatted}`;
}

export function generateId(prefix = 'id'): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

function escapeCsvCell(value: string | number | undefined): string {
  const str = String(value ?? '');
  if (str.includes('"') || str.includes(',') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportDossiersToCSV(
  dossiers: Dossier[],
  companies: Company[],
  entities: Entity[],
  thresholds: TrafficLightThresholds
): void {
  const companyMap = new Map(companies.map((c) => [c.id, c]));
  const entityMap = new Map(entities.map((e) => [e.id, e]));

  const headers = [
    'Empresa',
    'RUC',
    'Entidad',
    'Código UE',
    'Año',
    'N° Orden (OC/OS)',
    'N° SIAF',
    'N° Trámite (HT/CUT)',
    'Concepto',
    'Monto (S/)',
    'Fase SIAF',
    'Oficina Actual',
    'Responsable Oficina',
    'Fecha Ingreso Oficina',
    'Días en Oficina',
    'Estado Semáforo',
  ];

  const rows = dossiers.map((d) => {
    const comp = companyMap.get(d.companyId);
    const ent = entityMap.get(d.entityId);
    const days = calculateDaysInOffice(d.fechaIngresoOficina);
    const semaforo =
      d.estadoSiaf === 'PAGADO'
        ? 'Pagado'
        : days >= thresholds.criticalDays
          ? 'Crítico'
          : days >= thresholds.warningDays
            ? 'Alerta'
            : 'Normal';

    return [
      comp?.razonSocial ?? '',
      comp?.ruc ?? '',
      ent?.nombre ?? '',
      ent?.codigoUE ?? '',
      d.anio,
      d.nroOrden,
      d.nroSiaf,
      d.nroTramiteInterno,
      d.concepto,
      d.monto.toFixed(2),
      SIAF_STAGE_MAP[d.estadoSiaf].shortLabel,
      d.oficinaActual,
      d.responsableOficina,
      formatDatePE(d.fechaIngresoOficina),
      d.estadoSiaf === 'PAGADO' ? 0 : days,
      semaforo,
    ]
      .map(escapeCsvCell)
      .join(',');
  });

  // BOM UTF-8 para correcta visualización de tildes en Excel
  const csvContent = '\uFEFF' + [headers.map(escapeCsvCell).join(','), ...rows].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const dateStamp = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.download = `cobraestado-expedientes-${dateStamp}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
