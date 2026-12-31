import type { Dossier, Entity, TrafficLightThresholds } from '../types';
import type { DossierFilters } from '../store/useAppStore';
import { calculateDaysInOffice, getTrafficLightLevel } from './dates';

export function filterByCompanyAndSearch(
  dossiers: Dossier[],
  entities: Entity[],
  selectedCompanyId: string,
  searchQuery: string
): Dossier[] {
  const entityMap = new Map(entities.map((e) => [e.id, e]));
  const query = searchQuery.trim().toLowerCase();

  return dossiers.filter((d) => {
    if (selectedCompanyId !== 'ALL' && d.companyId !== selectedCompanyId) {
      return false;
    }
    if (!query) return true;

    const entityName = entityMap.get(d.entityId)?.nombre.toLowerCase() ?? '';
    return (
      d.nroSiaf.toLowerCase().includes(query) ||
      d.nroOrden.toLowerCase().includes(query) ||
      d.nroTramiteInterno.toLowerCase().includes(query) ||
      d.concepto.toLowerCase().includes(query) ||
      d.oficinaActual.toLowerCase().includes(query) ||
      entityName.includes(query)
    );
  });
}

export function applyDossierFilters(
  dossiers: Dossier[],
  filters: DossierFilters,
  thresholds: TrafficLightThresholds
): Dossier[] {
  return dossiers.filter((d) => {
    if (filters.entityId !== 'ALL' && d.entityId !== filters.entityId) return false;
    if (filters.estadoSiaf !== 'ALL' && d.estadoSiaf !== filters.estadoSiaf) return false;
    if (filters.oficina !== 'ALL' && d.oficinaActual !== filters.oficina) return false;
    if (filters.semaforo !== 'ALL') {
      const days = calculateDaysInOffice(d.fechaIngresoOficina);
      const level = getTrafficLightLevel(days, d.estadoSiaf, thresholds);
      if (level !== filters.semaforo) return false;
    }
    return true;
  });
}

export function getStalledDossiers(
  dossiers: Dossier[],
  thresholds: TrafficLightThresholds
): Array<{ dossier: Dossier; days: number }> {
  return dossiers
    .filter((d) => d.estadoSiaf !== 'PAGADO')
    .map((dossier) => ({
      dossier,
      days: calculateDaysInOffice(dossier.fechaIngresoOficina),
    }))
    .filter(({ days }) => days >= thresholds.criticalDays)
    .sort((a, b) => b.days - a.days);
}
