import type { DocumentType, SiafStatus } from '../types';

export interface SiafStageMeta {
  key: SiafStatus;
  label: string;
  shortLabel: string;
  description: string;
  barColor: string;
  badgeBg: string;
  badgeText: string;
  dotColor: string;
  columnBorder: string;
}

export const SIAF_STAGES: SiafStageMeta[] = [
  {
    key: 'ORDEN',
    label: 'Orden (OC/OS)',
    shortLabel: 'Orden',
    description: 'Orden de compra o servicio emitida / notificada',
    barColor: '#64748B',
    badgeBg: 'bg-slate-100 border border-slate-200/80',
    badgeText: 'text-slate-800',
    dotColor: 'bg-slate-500',
    columnBorder: 'border-t-slate-400',
  },
  {
    key: 'COMPROMISO',
    label: 'Compromiso',
    shortLabel: 'Compromiso',
    description: 'Crédito presupuestario afectado y compromiso SIAF',
    barColor: '#3B82F6',
    badgeBg: 'bg-blue-50 border border-blue-200/70',
    badgeText: 'text-blue-900',
    dotColor: 'bg-blue-500',
    columnBorder: 'border-t-blue-500',
  },
  {
    key: 'DEVENGADO',
    label: 'Devengado',
    shortLabel: 'Devengado',
    description: 'Obligación de pago reconocida en Contabilidad',
    barColor: '#D97706',
    badgeBg: 'bg-amber-50 border border-amber-200/70',
    badgeText: 'text-amber-900',
    dotColor: 'bg-amber-500',
    columnBorder: 'border-t-amber-500',
  },
  {
    key: 'GIRADO',
    label: 'Girado',
    shortLabel: 'Girado',
    description: 'Autorización de giro emitida por Tesorería',
    barColor: '#0284C7',
    badgeBg: 'bg-sky-50 border border-sky-200/70',
    badgeText: 'text-sky-900',
    dotColor: 'bg-sky-500',
    columnBorder: 'border-t-sky-500',
  },
  {
    key: 'PAGADO',
    label: 'Pagado',
    shortLabel: 'Pagado',
    description: 'Abono confirmado en cuenta CCI de la empresa',
    barColor: '#059669',
    badgeBg: 'bg-emerald-50 border border-emerald-200/70',
    badgeText: 'text-emerald-900',
    dotColor: 'bg-emerald-500',
    columnBorder: 'border-t-emerald-500',
  },
];

export const SIAF_STAGE_MAP: Record<SiafStatus, SiafStageMeta> = SIAF_STAGES.reduce(
  (acc, stage) => {
    acc[stage.key] = stage;
    return acc;
  },
  {} as Record<SiafStatus, SiafStageMeta>
);

export const DOCUMENT_TYPE_META: Record<
  DocumentType,
  { label: string; description: string }
> = {
  ORDEN: {
    label: 'Orden de Compra / Servicio',
    description: 'PDF firmado o notificado por Logística',
  },
  GUIA_INFORME: {
    label: 'Guía de Remisión / Informe',
    description: 'Cargo de entrega de bienes o entregable de servicio',
  },
  CONFORMIDAD: {
    label: 'Acta de Conformidad',
    description: 'Suscrita por el área usuaria correspondiente',
  },
  FACTURA: {
    label: 'Factura Electrónica',
    description: 'Comprobante SUNAT XML/PDF emitido a la entidad',
  },
  CCI_COMPROBANTE: {
    label: 'Carta CCI / Comprobante de Pago',
    description: 'Carta de abono CCI o comprobante de pago SIAF',
  },
};

export const DOCUMENT_TYPES_ORDER: DocumentType[] = [
  'ORDEN',
  'GUIA_INFORME',
  'CONFORMIDAD',
  'FACTURA',
  'CCI_COMPROBANTE',
];

export const DEFAULT_OFFICES: string[] = [
  'Mesa de Partes',
  'Logística / Abastecimiento',
  'Área Usuaria',
  'Presupuesto',
  'Contabilidad',
  'Tesorería',
  'Gerencia Municipal',
  'Alcaldía',
];

export const COMPANY_COLOR_PRESETS = [
  { label: 'Azul', hex: '#2563EB' },
  { label: 'Esmeralda', hex: '#059669' },
  { label: 'Índigo', hex: '#4F46E5' },
  { label: 'Ámbar', hex: '#D97706' },
  { label: 'Rojo', hex: '#DC2626' },
  { label: 'Cian', hex: '#0891B2' },
  { label: 'Pizarra', hex: '#475569' },
  { label: 'Rosa', hex: '#E11D48' },
];

export const DEFAULT_THRESHOLDS = {
  warningDays: 4,
  criticalDays: 7,
};

export const MEF_SIAF_CONSULTA_URL =
  'https://apps2.mef.gob.pe/consulta-vfp-webapp/consultaExpediente.jspx';

export function buildMefSiafUrl(codigoUE?: string, anio?: number, nroSiaf?: string): string {
  // El portal MEF requiere captcha para consulta directa, abrimos el formulario oficial
  // y guardamos query params informativos para futura extensión.
  const base = MEF_SIAF_CONSULTA_URL;
  if (!codigoUE && !anio && !nroSiaf) return base;
  return base;
}

export function createDefaultDocuments() {
  return DOCUMENT_TYPES_ORDER.map((tipo, idx) => ({
    id: `doc-${tipo.toLowerCase()}-${idx + 1}`,
    tipo,
    completado: false,
  }));
}
