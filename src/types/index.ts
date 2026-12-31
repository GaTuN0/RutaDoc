export interface Company {
  id: string;
  razonSocial: string;
  ruc: string; // 11 dígitos
  colorEtiqueta: string; // Hex para badge visual
}

export interface EntityContact {
  id?: string;
  nombre: string;
  cargo: string;
  oficina: string;
  telefono: string;
}

export interface Entity {
  id: string;
  nombre: string;
  codigoUE: string; // Código de Unidad Ejecutora SIAF (ej. 301648)
  urlTramiteDoc: string; // URL al SGD/SISGEDO de la entidad
  oficinasFrecuentes: string[];
  contactos: EntityContact[];
}

export type SiafStatus =
  | 'ORDEN'
  | 'COMPROMISO'
  | 'DEVENGADO'
  | 'GIRADO'
  | 'PAGADO';

export type DocumentType =
  | 'ORDEN'
  | 'GUIA_INFORME'
  | 'CONFORMIDAD'
  | 'FACTURA'
  | 'CCI_COMPROBANTE';

export interface DossierDocument {
  id: string;
  tipo: DocumentType;
  nombreArchivo?: string;
  url?: string;
  completado: boolean;
}

export interface DossierHistoryEntry {
  id: string;
  fecha: string; // ISO string
  oficinaAnterior: string;
  oficinaNueva: string;
  estadoAnterior?: SiafStatus;
  estadoNuevo?: SiafStatus;
  responsable: string;
  nota: string;
  usuario: string;
}

export interface Dossier {
  id: string;
  companyId: string;
  entityId: string;
  anio: number;
  concepto: string;
  monto: number; // En Soles (S/)
  nroOrden: string; // OC/OS
  nroSiaf: string;
  nroTramiteInterno: string; // HT/CUT
  estadoSiaf: SiafStatus;
  oficinaActual: string;
  responsableOficina: string;
  fechaIngresoOficina: string; // ISO string
  fechaUltimoMovimiento: string; // ISO string
  recordatorioDias?: number;
  documentos: DossierDocument[];
  historial: DossierHistoryEntry[];
}

export interface TrafficLightThresholds {
  warningDays: number; // Por defecto: 4 días (ámbar)
  criticalDays: number; // Por defecto: 7 días (rojo)
}

export type TrafficLightLevel = 'normal' | 'warning' | 'critical' | 'paid';

export interface PersistedAppData {
  companies: Company[];
  entities: Entity[];
  dossiers: Dossier[];
  thresholds: TrafficLightThresholds;
  version: number;
}

export interface DataService {
  loadAll(): Promise<PersistedAppData>;
  saveAll(data: PersistedAppData): Promise<void>;
  resetToSeed(): Promise<PersistedAppData>;
  /**
   * Futuro método de subida de archivos (Firebase Storage).
   * En MVP localStorage solo almacena nombre/referencia.
   */
  uploadDocumentReference?(
    dossierId: string,
    documentId: string,
    fileName: string,
    url?: string
  ): Promise<{ nombreArchivo: string; url?: string }>;
}

export interface FirebaseConfigPlaceholder {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
}
