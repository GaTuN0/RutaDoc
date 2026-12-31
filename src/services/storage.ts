import type { DataService, PersistedAppData } from '../types';
import { DEFAULT_THRESHOLDS } from '../utils/constants';
import { buildSeedData } from './seed';

const STORAGE_KEY = 'cobraestado_mvp_state_v1';

/**
 * Implementación MVP basada en localStorage.
 * Mantiene una interfaz asíncrona idéntica a la futura implementación
 * de Firebase (Firestore + Storage + Auth) para permitir una migración sin fricción.
 */
class LocalStorageDataService implements DataService {
  async loadAll(): Promise<PersistedAppData> {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const seed = buildSeedData();
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
        return seed;
      }

      const parsed = JSON.parse(raw) as Partial<PersistedAppData>;
      if (
        !Array.isArray(parsed.companies) ||
        !Array.isArray(parsed.entities) ||
        !Array.isArray(parsed.dossiers)
      ) {
        const seed = buildSeedData();
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
        return seed;
      }

      return {
        companies: parsed.companies,
        entities: parsed.entities,
        dossiers: parsed.dossiers,
        thresholds: {
          warningDays: parsed.thresholds?.warningDays ?? DEFAULT_THRESHOLDS.warningDays,
          criticalDays: parsed.thresholds?.criticalDays ?? DEFAULT_THRESHOLDS.criticalDays,
        },
        version: parsed.version ?? 1,
      };
    } catch {
      const seed = buildSeedData();
      return seed;
    }
  }

  async saveAll(data: PersistedAppData): Promise<void> {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (error) {
      console.error('Error guardando datos en localStorage:', error);
    }
  }

  async resetToSeed(): Promise<PersistedAppData> {
    const seed = buildSeedData();
    await this.saveAll(seed);
    return seed;
  }

  async uploadDocumentReference(
    _dossierId: string,
    _documentId: string,
    fileName: string,
    url?: string
  ): Promise<{ nombreArchivo: string; url?: string }> {
    return { nombreArchivo: fileName, url };
  }
}

export const storageService: DataService = new LocalStorageDataService();
