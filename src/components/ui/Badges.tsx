import type { Company, SiafStatus, TrafficLightThresholds } from '../../types';
import { SIAF_STAGE_MAP } from '../../utils/constants';
import {
  calculateDaysInOffice,
  formatDaysLabel,
  getTrafficLightLevel,
  getTrafficLightMeta,
} from '../../utils/dates';

const CONNECTOR_WORDS = new Set(['&', 'y', 'de', 'del', 'la', 'las', 'el', 'los', 'e']);

function getCompactCompanyName(razonSocial: string): string {
  const cleaned = razonSocial
    .replace(/\b(S\.?A\.?C\.?|E\.?I\.?R\.?L\.?|S\.?R\.?L\.?|S\.?A\.?)\b\.?/gi, '')
    .trim();
  const words = cleaned.split(/\s+/).filter(Boolean);
  const meaningful = words.filter((w) => !CONNECTOR_WORDS.has(w.toLowerCase()));
  if (meaningful.length >= 2) {
    return `${meaningful[0]} ${meaningful[1]}`;
  }
  return meaningful[0] ?? words[0] ?? razonSocial;
}

interface CompanyBadgeProps {
  company?: Company;
  compact?: boolean;
}

export function CompanyBadge({ company, compact = false }: CompanyBadgeProps) {
  if (!company) return null;
  const displayName = compact
    ? getCompactCompanyName(company.razonSocial)
    : company.razonSocial;

  return (
    <span
      className="inline-flex min-w-0 max-w-full items-center gap-1 rounded-full border border-slate-200 bg-white px-2 py-0.5 text-[10px] font-semibold text-slate-700 lg:gap-1.5 lg:px-2.5 lg:text-[11px]"
      title={`${company.razonSocial} · RUC ${company.ruc}`}
    >
      <span
        className="h-1.5 w-1.5 shrink-0 rounded-full lg:h-2 lg:w-2"
        style={{ backgroundColor: company.colorEtiqueta }}
      />
      <span className="truncate">{displayName}</span>
    </span>
  );
}

interface SiafBadgeProps {
  status: SiafStatus;
}

export function SiafBadge({ status }: SiafBadgeProps) {
  const meta = SIAF_STAGE_MAP[status];
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold whitespace-nowrap lg:gap-1.5 lg:px-2.5 lg:text-[11px] ${meta.badgeBg} ${meta.badgeText}`}
    >
      <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${meta.dotColor}`} />
      {meta.shortLabel}
    </span>
  );
}

interface TrafficLightBadgeProps {
  fechaIngresoOficina: string;
  estadoSiaf: SiafStatus;
  thresholds: TrafficLightThresholds;
  showLabel?: boolean;
}

export function TrafficLightBadge({
  fechaIngresoOficina,
  estadoSiaf,
  thresholds,
  showLabel = false,
}: TrafficLightBadgeProps) {
  const days = calculateDaysInOffice(fechaIngresoOficina);
  const level = getTrafficLightLevel(days, estadoSiaf, thresholds);
  const meta = getTrafficLightMeta(level);

  if (estadoSiaf === 'PAGADO') {
    return (
      <span
        className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold whitespace-nowrap lg:gap-1.5 lg:text-[11px] ${meta.badgeClass}`}
      >
        <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${meta.dotClass}`} />
        Pagado
      </span>
    );
  }

  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold whitespace-nowrap tabular-nums lg:gap-1.5 lg:text-[11px] ${meta.badgeClass}`}
      title={`${meta.label} · ${days} días en la oficina actual`}
    >
      <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${meta.dotClass}`} />
      {formatDaysLabel(days)}
      {showLabel ? <span className="font-medium opacity-80">· {meta.label}</span> : null}
    </span>
  );
}
