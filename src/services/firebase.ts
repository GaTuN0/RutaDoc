import type { DataService, FirebaseConfigPlaceholder, PersistedAppData } from '../types';

/**
 * Plantilla lista para migrar a Firebase (Firestore + Storage + Auth).
 * Para activar Firebase en producción:
 * 1. Instalar `firebase`: npm install firebase
 * 2. Configurar variables de entorno VITE_FIREBASE_*
 * 3. Reemplazar `storageService` en `src/store/useAppStore.ts` por esta implementación.
 */
export const firebaseConfigPlaceholder: FirebaseConfigPlaceholder = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY ?? '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN ?? '',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID ?? '',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET ?? '',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID ?? '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID ?? '',
};

export function createFirebaseDataServicePlaceholder(): DataService {
  const notReady = () => {
    throw new Error(
      'Firebase aún no está configurado. Usa localStorageService para el modo MVP.'
    );
  };

  return {
    async loadAll(): Promise<PersistedAppData> {
      return notReady();
    },
    async saveAll(_data: PersistedAppData): Promise<void> {
      return notReady();
    },
    async resetToSeed(): Promise<PersistedAppData> {
      return notReady();
    },
    async uploadDocumentReference() {
      return notReady();
    },
  };
}
