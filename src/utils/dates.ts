import type { SiafStatus, TrafficLightLevel, TrafficLightThresholds } from '../types';

const MS_PER_DAY = 1000 * 60 * 60 * 24;

/**
 * Calcula los días calendario transcurridos entre una fecha ISO y la fecha actual.
 * Nunca devuelve valores negativos.
 */
export function calculateDaysInOffice(isoDate: string, now: Date = new Date()): number {
  const start = new Date(isoDate);
  if (Number.isNaN(start.getTime())) return 0;
  const diff = now.getTime() - start.getTime();
  return Math.max(0, Math.floor(diff / MS_PER_DAY));
}

export function getTrafficLightLevel(
  days: number,
  status: SiafStatus,
  thresholds: TrafficLightThresholds
): TrafficLightLevel {
  if (status === 'PAGADO') return 'paid';
  if (days >= thresholds.criticalDays) return 'critical';
  if (days >= thresholds.warningDays) return 'warning';
  return 'normal';
}

export function getTrafficLightMeta(level: TrafficLightLevel) {
  switch (level) {
    case 'critical':
      return {
        label: 'Crítico',
        shortLabel: 'Estancado',
        badgeClass: 'bg-red-50 text-red-700 border-red-200',
        dotClass: 'bg-red-500',
        textClass: 'text-red-600',
        ringClass: 'ring-red-200',
      };
    case 'warning':
      return {
        label: 'Alerta',
        shortLabel: 'En alerta',
        badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
        dotClass: 'bg-amber-500',
        textClass: 'text-amber-600',
        ringClass: 'ring-amber-200',
      };
    case 'paid':
      return {
        label: 'Pagado',
        shortLabel: 'Cobrado',
        badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        dotClass: 'bg-emerald-500',
        textClass: 'text-emerald-600',
        ringClass: 'ring-emerald-200',
      };
    default:
      return {
        label: 'Normal',
        shortLabel: 'Al día',
        badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        dotClass: 'bg-emerald-500',
        textClass: 'text-emerald-600',
        ringClass: 'ring-emerald-200',
      };
  }
}

export function daysAgoISO(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString();
}

export function formatDatePE(isoDate: string): string {
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return '—';
  return new Intl.DateTimeFormat('es-PE', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(d);
}

export function formatDateTimePE(isoDate: string): string {
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return '—';
  return new Intl.DateTimeFormat('es-PE', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(d);
}

export function formatDaysLabel(days: number): string {
  if (days === 0) return 'Hoy';
  if (days === 1) return '1 día';
  return `${days} días`;
}
