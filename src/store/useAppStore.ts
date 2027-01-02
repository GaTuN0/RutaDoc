import { create } from 'zustand';
import { storageService } from '../services/storage';
import type {
  Company,
  Dossier,
  DossierHistoryEntry,
  Entity,
  PersistedAppData,
  SiafStatus,
  TrafficLightLevel,
  TrafficLightThresholds,
} from '../types';
import { createDefaultDocuments, DEFAULT_THRESHOLDS } from '../utils/constants';
import { generateId } from '../utils/format';

export interface NewDossierInput {
  companyId: string;
  entityId: string;
  anio: number;
  concepto: string;
  monto: number;
  nroOrden: string;
  nroSiaf: string;
  nroTramiteInterno: string;
  estadoSiaf: SiafStatus;
  oficinaActual: string;
  responsableOficina: string;
  fechaIngresoOficina?: string;
  recordatorioDias?: number;
  notaInicial?: string;
}

export interface MovementInput {
  oficinaNueva: string;
  estadoNuevo?: SiafStatus;
  responsable: string;
  nota: string;
  usuario?: string;
}

export interface DossierFilters {
  entityId: string; // 'ALL' o id
  estadoSiaf: SiafStatus | 'ALL';
  oficina: string; // 'ALL' o nombre
  semaforo: TrafficLightLevel | 'ALL';
}

interface AppStore {
  // Estado persistido
  companies: Company[];
  entities: Entity[];
  dossiers: Dossier[];
  thresholds: TrafficLightThresholds;
  hydrated: boolean;

  // Estado UI / Filtros globales
  selectedCompanyId: string; // 'ALL' o company.id
  searchQuery: string;
  filters: DossierFilters;
  newDossierModalOpen: boolean;
  activeDossierId: string | null;

  // Inicialización / Persistencia
  hydrate: () => Promise<void>;
  resetToSeed: () => Promise<void>;

  // Filtros / UI
  setSelectedCompanyId: (companyId: string) => void;
  setSearchQuery: (query: string) => void;
  setFilters: (patch: Partial<DossierFilters>) => void;
  resetFilters: () => void;
  setNewDossierModalOpen: (open: boolean) => void;
  setActiveDossierId: (id: string | null) => void;

  // CRUD Empresas
  addCompany: (input: Omit<Company, 'id'>) => Company;
  updateCompany: (id: string, patch: Partial<Omit<Company, 'id'>>) => void;
  deleteCompany: (id: string) => { ok: boolean; reason?: string };

  // CRUD Entidades
  addEntity: (input: Omit<Entity, 'id'>) => Entity;
  updateEntity: (id: string, patch: Partial<Omit<Entity, 'id'>>) => void;
  deleteEntity: (id: string) => { ok: boolean; reason?: string };

  // CRUD Expedientes y Movimientos
  addDossier: (input: NewDossierInput) => Dossier;
  updateDossier: (id: string, patch: Partial<Omit<Dossier, 'id' | 'historial' | 'documentos'>>) => void;
  deleteDossier: (id: string) => void;
  registerMovement: (dossierId: string, movement: MovementInput) => void;
  toggleDocumentCompleted: (dossierId: string, docId: string) => void;
  updateDocumentAttachment: (
    dossierId: string,
    docId: string,
    nombreArchivo: string,
    url?: string
  ) => void;

  // Configuración de umbrales
  updateThresholds: (thresholds: TrafficLightThresholds) => void;
}

const DEFAULT_FILTERS: DossierFilters = {
  entityId: 'ALL',
  estadoSiaf: 'ALL',
  oficina: 'ALL',
  semaforo: 'ALL',
};

function persistSnapshot(state: {
  companies: Company[];
  entities: Entity[];
  dossiers: Dossier[];
  thresholds: TrafficLightThresholds;
}) {
  const payload: PersistedAppData = {
    companies: state.companies,
    entities: state.entities,
    dossiers: state.dossiers,
    thresholds: state.thresholds,
    version: 1,
  };
  void storageService.saveAll(payload);
}

export const useAppStore = create<AppStore>((set, get) => ({
  companies: [],
  entities: [],
  dossiers: [],
  thresholds: { ...DEFAULT_THRESHOLDS },
  hydrated: false,

  selectedCompanyId: 'ALL',
  searchQuery: '',
  filters: { ...DEFAULT_FILTERS },
  newDossierModalOpen: false,
  activeDossierId: null,

  hydrate: async () => {
    const data = await storageService.loadAll();
    set({
      companies: data.companies,
      entities: data.entities,
      dossiers: data.dossiers,
      thresholds: data.thresholds,
      hydrated: true,
    });
  },

  resetToSeed: async () => {
    const seed = await storageService.resetToSeed();
    set({
      companies: seed.companies,
      entities: seed.entities,
      dossiers: seed.dossiers,
      thresholds: seed.thresholds,
      selectedCompanyId: 'ALL',
      searchQuery: '',
      filters: { ...DEFAULT_FILTERS },
      activeDossierId: null,
    });
  },

  setSelectedCompanyId: (companyId) => set({ selectedCompanyId: companyId }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setFilters: (patch) =>
    set((state) => ({ filters: { ...state.filters, ...patch } })),
  resetFilters: () => set({ filters: { ...DEFAULT_FILTERS } }),
  setNewDossierModalOpen: (open) => set({ newDossierModalOpen: open }),
  setActiveDossierId: (id) => set({ activeDossierId: id }),

  addCompany: (input) => {
    const newCompany: Company = {
      id: generateId('comp'),
      ...input,
    };
    set((state) => {
      const companies = [...state.companies, newCompany];
      persistSnapshot({ ...state, companies });
      return { companies };
    });
    return newCompany;
  },

  updateCompany: (id, patch) => {
    set((state) => {
      const companies = state.companies.map((c) =>
        c.id === id ? { ...c, ...patch } : c
      );
      persistSnapshot({ ...state, companies });
      return { companies };
    });
  },

  deleteCompany: (id) => {
    const state = get();
    const linked = state.dossiers.some((d) => d.companyId === id);
    if (linked) {
      return {
        ok: false,
        reason: 'No se puede eliminar: existen expedientes asociados a esta empresa.',
      };
    }
    const companies = state.companies.filter((c) => c.id !== id);
    const selectedCompanyId =
      state.selectedCompanyId === id ? 'ALL' : state.selectedCompanyId;
    persistSnapshot({ ...state, companies });
    set({ companies, selectedCompanyId });
    return { ok: true };
  },

  addEntity: (input) => {
    const newEntity: Entity = {
      id: generateId('ent'),
      ...input,
    };
    set((state) => {
      const entities = [...state.entities, newEntity];
      persistSnapshot({ ...state, entities });
      return { entities };
    });
    return newEntity;
  },

  updateEntity: (id, patch) => {
    set((state) => {
      const entities = state.entities.map((e) =>
        e.id === id ? { ...e, ...patch } : e
      );
      persistSnapshot({ ...state, entities });
      return { entities };
    });
  },

  deleteEntity: (id) => {
    const state = get();
    const linked = state.dossiers.some((d) => d.entityId === id);
    if (linked) {
      return {
        ok: false,
        reason: 'No se puede eliminar: existen expedientes asociados a esta entidad.',
      };
    }
    const entities = state.entities.filter((e) => e.id !== id);
    const filters =
      state.filters.entityId === id
        ? { ...state.filters, entityId: 'ALL' }
        : state.filters;
    persistSnapshot({ ...state, entities });
    set({ entities, filters });
    return { ok: true };
  },

  addDossier: (input) => {
    const nowIso = new Date().toISOString();
    const fechaIngreso = input.fechaIngresoOficina || nowIso;
    const initialHistory: DossierHistoryEntry = {
      id: generateId('hist'),
      fecha: fechaIngreso,
      oficinaAnterior: 'Registro Inicial',
      oficinaNueva: input.oficinaActual,
      estadoNuevo: input.estadoSiaf,
      responsable: input.responsableOficina || 'Sin asignar',
      nota:
        input.notaInicial?.trim() ||
        'Expediente registrado en CobraEstado para seguimiento.',
      usuario: 'Administrador',
    };

    const newDossier: Dossier = {
      id: generateId('dos'),
      companyId: input.companyId,
      entityId: input.entityId,
      anio: input.anio,
      concepto: input.concepto.trim(),
      monto: input.monto,
      nroOrden: input.nroOrden.trim().toUpperCase(),
      nroSiaf: input.nroSiaf.trim(),
      nroTramiteInterno: input.nroTramiteInterno.trim().toUpperCase(),
      estadoSiaf: input.estadoSiaf,
      oficinaActual: input.oficinaActual,
      responsableOficina: input.responsableOficina.trim(),
      fechaIngresoOficina: fechaIngreso,
      fechaUltimoMovimiento: fechaIngreso,
      recordatorioDias: input.recordatorioDias,
      documentos: createDefaultDocuments(),
      historial: [initialHistory],
    };

    set((state) => {
      const dossiers = [newDossier, ...state.dossiers];
      persistSnapshot({ ...state, dossiers });
      return { dossiers };
    });

    return newDossier;
  },

  updateDossier: (id, patch) => {
    set((state) => {
      const dossiers = state.dossiers.map((d) =>
        d.id === id ? { ...d, ...patch } : d
      );
      persistSnapshot({ ...state, dossiers });
      return { dossiers };
    });
  },

  deleteDossier: (id) => {
    set((state) => {
      const dossiers = state.dossiers.filter((d) => d.id !== id);
      const activeDossierId =
        state.activeDossierId === id ? null : state.activeDossierId;
      persistSnapshot({ ...state, dossiers });
      return { dossiers, activeDossierId };
    });
  },

  registerMovement: (dossierId, movement) => {
    const nowIso = new Date().toISOString();
    set((state) => {
      const dossiers = state.dossiers.map((dossier) => {
        if (dossier.id !== dossierId) return dossier;
        const nextStatus = movement.estadoNuevo ?? dossier.estadoSiaf;
        const entry: DossierHistoryEntry = {
          id: generateId('hist'),
          fecha: nowIso,
          oficinaAnterior: dossier.oficinaActual,
          oficinaNueva: movement.oficinaNueva,
          estadoAnterior: dossier.estadoSiaf,
          estadoNuevo: nextStatus,
          responsable: movement.responsable.trim() || dossier.responsableOficina || 'Sin especificar',
          nota: movement.nota.trim(),
          usuario: movement.usuario ?? 'Administrador',
        };
        return {
          ...dossier,
          oficinaActual: movement.oficinaNueva,
          estadoSiaf: nextStatus,
          responsableOficina: movement.responsable.trim() || dossier.responsableOficina,
          fechaIngresoOficina: nowIso,
          fechaUltimoMovimiento: nowIso,
          historial: [entry, ...dossier.historial],
        };
      });
      persistSnapshot({ ...state, dossiers });
      return { dossiers };
    });
  },

  toggleDocumentCompleted: (dossierId, docId) => {
    set((state) => {
      const dossiers = state.dossiers.map((d) => {
        if (d.id !== dossierId) return d;
        return {
          ...d,
          documentos: d.documentos.map((doc) =>
            doc.id === docId ? { ...doc, completado: !doc.completado } : doc
          ),
        };
      });
      persistSnapshot({ ...state, dossiers });
      return { dossiers };
    });
  },

  updateDocumentAttachment: (dossierId, docId, nombreArchivo, url) => {
    set((state) => {
      const dossiers = state.dossiers.map((d) => {
        if (d.id !== dossierId) return d;
        return {
          ...d,
          documentos: d.documentos.map((doc) =>
            doc.id === docId
              ? {
                  ...doc,
                  nombreArchivo: nombreArchivo.trim(),
                  url: url?.trim() || undefined,
                  completado: true,
                }
              : doc
          ),
        };
      });
      persistSnapshot({ ...state, dossiers });
      return { dossiers };
    });
  },

  updateThresholds: (thresholds) => {
    set((state) => {
      const next = {
        warningDays: Math.max(1, Math.floor(thresholds.warningDays)),
        criticalDays: Math.max(
          Math.max(1, Math.floor(thresholds.warningDays)) + 1,
          Math.floor(thresholds.criticalDays)
        ),
      };
      persistSnapshot({ ...state, thresholds: next });
      return { thresholds: next };
    });
  },
}));
