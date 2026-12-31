Actúa como un Arquitecto de Software Senior y Desarrollador Full-Stack experto en React, TypeScript, Vite, Tailwind CSS y Firebase.

Necesito que construyas una aplicación web (y responsive para móvil/Android con Capacitor) llamada **CobraEstado** (o "SIAF Track"), diseñada para empresas proveedoras del Estado peruano. Su objetivo principal es **centralizar la cobranza de múltiples empresas (multi-RUC)**, rastrear **en qué fase financiera (SIAF)** está cada pago y **en qué oficina física de la municipalidad o entidad pública** se encuentra el expediente hoy, evitando que los cobros se estanquen.

### 1. Stack Tecnológico
- **Frontend:** React + TypeScript + Vite + Tailwind CSS + `lucide-react` para íconos.
- **Estado y Formularios:** Zustand (para estado global/multi-empresa y filtros) + React Hook Form + Zod.
- **Notificaciones UI:** `react-hot-toast`.
- **Persistencia inicial (MVP):** Crea una capa de servicios desacoplada que funcione inmediatamente con **datos mock realistas en `localStorage`** (para probar todo sin configurar credenciales aún), pero deja lista la estructura e interfaces TypeScript para migrar a **Firebase (Firestore + Storage + Auth)** en el futuro.

### 2. Modelo de Datos (Interfaces TypeScript)
Define `src/types/index.ts` con:
- **Empresa (`Company`):** `id`, `razonSocial`, `ruc` (11 dígitos), `colorEtiqueta` (hex para badge visual).
- **Entidad (`Entity`):** `id`, `nombre` (ej. Municipalidad Provincial de San Román), `codigoUE` (Código de Unidad Ejecutora SIAF, ej. `301648`), `urlTramiteDoc` (URL al SGD/SISGEDO de la entidad), `oficinasFrecuentes` (array de strings), `contactos` (array de `{ nombre, cargo, oficina, telefono }`).
- **Estado SIAF (`SiafStatus`):** `'ORDEN' | 'COMPROMISO' | 'DEVENGADO' | 'GIRADO' | 'PAGADO'`.
- **Expediente (`Dossier`):**
  - `id`, `companyId`, `entityId`, `anio` (ej. 2026)
  - `concepto`, `monto` (en Soles `S/`)
  - `nroOrden` (OC/OS), `nroSiaf`, `nroTramiteInterno` (HT/CUT)
  - `estadoSiaf`, `oficinaActual`, `responsableOficina`
  - `fechaIngresoOficina` (ISO string para calcular días transcurridos), `fechaUltimoMovimiento`
  - `recordatorioDias` (opcional)
  - `documentos`: array con checklist `{ id, tipo: 'ORDEN' | 'GUIA_INFORME' | 'CONFORMIDAD' | 'FACTURA' | 'CCI_COMPROBANTE', nombreArchivo?, url?, completado: boolean }`
  - `historial`: array cronológico `{ id, fecha, oficinaAnterior, oficinaNueva, estadoAnterior?, estadoNuevo?, responsable, nota, usuario }`

### 3. Datos de Prueba (Seed Inicial)
Precarga en el estado inicial:
- **2 empresas** (con RUCs ficticios y colores distintos: azul y esmeralda).
- **3 municipalidades reales de ejemplo** (ej. Muni. Provincial de San Román, Muni. Provincial de Puno, Muni. Distrital de Cabanillas) con sus códigos UE y oficinas típicas (`Mesa de Partes`, `Logística / Abastecimiento`, `Área Usuaria`, `Presupuesto`, `Contabilidad`, `Tesorería`, `Gerencia Municipal`, `Alcaldía`).
- **8 expedientes** distribuidos en distintas fases SIAF (`ORDEN`, `COMPROMISO`, `DEVENGADO`, `GIRADO`, `PAGADO`) y diferentes cantidades de días en oficina (algunos con 1-3 días [verde], otros con 4-6 días [ámbar] y al menos 2-3 estancados con +7 días [rojo]) para probar el semáforo y el dashboard.

### 4. Arquitectura de Navegación y Pantallas
Crea un layout profesional, limpio y de alto contraste (`#F8FAFC` fondo, tarjetas blancas con bordes `#E2E8F0`, tipografía limpia con `tabular-nums` para montos `S/` y códigos SIAF):
- **Escritorio:** Sidebar izquierdo fijo + Topbar superior con:
  - **Selector Global Multi-Empresa** (`Todas mis empresas` o filtrar por una empresa específica).
  - **Buscador instantáneo** por N.° SIAF, N.° OC/OS, N.° Trámite (HT/CUT) o Municipalidad.
  - Campana de alertas (expedientes estancados > 6 días).
- **Móvil:** Barra superior compacta + Bottom Navigation Bar de 4 íconos + botón flotante `+ Nuevo Expediente`.

Implementa estas 5 vistas funcionales:
1. **Dashboard (`/`):**
   - 4 KPI cards (Total por Cobrar, En Devengado, Girado por caer, Expedientes Estancados).
   - Embudo / gráfico de barras horizontales de cobranza por fase SIAF (con monto `S/` y cantidad de expedientes).
   - Tabla de "Expedientes que requieren atención hoy" (ordenados por más días sin movimiento).
2. **Expedientes (`/expedientes`):**
   - Switch para alternar entre **Vista Kanban** (columnas por fase SIAF) y **Vista Tabla**.
   - Filtros por Entidad, Estado SIAF, Oficina y Semáforo (`Normal` 0-3d, `Alerta` 4-6d, `Crítico` 7+d).
   - Cada tarjeta Kanban muestra: badge de empresa, semáforo de días, municipalidad, concepto, N.° SIAF, N.° OC/OS, **Oficina Actual** destacada y monto `S/`.
   - Botón y modal para **+ Nuevo Expediente**.
3. **Detalle de Expediente (`/expedientes/:id`):**
   - Línea de tiempo horizontal del progreso SIAF (`Orden -> Compromiso -> Devengado -> Girado -> Pagado`).
   - Tarjeta destacada de **Ubicación Actual del Papel**: oficina actual, N.° HT/CUT, contacto/responsable, días transcurridos (con semáforo) y fecha de ingreso.
   - Botón principal **+ Registrar Movimiento** que abre un modal ultra rápido (para uso en celular al salir de la municipalidad) donde se elige la nueva oficina, opcionalmente se actualiza la fase SIAF, se anota el nombre del funcionario con quien se habló y una nota. Al guardar, actualiza el expediente, reinicia el contador de días y agrega el registro a la bitácora.
   - **Botones de Acceso Rápido Externos:** enlace a "Consulta de Expediente SIAF (MEF)" y enlace al "Trámite Documentario" de esa municipalidad (abre en nueva pestaña).
   - Pestañas a la derecha/abajo:
     - **Bitácora / Historial:** timeline vertical con todos los cambios de oficina y notas.
     - **Documentos (Checklist):** checklist interactivo de Orden, Guía/Informe, Acta de Conformidad, Factura y Comprobante de Pago/CCI (con opción de marcar completado o adjuntar referencia/archivo).
4. **Entidades (`/entidades`):**
   - CRUD completo de Municipalidades / Entidades públicas (Nombre, Código UE SIAF, URL Trámite Documentario, oficinas frecuentes y directorio de contactos/teléfonos).
5. **Configuración (`/configuracion`):**
   - CRUD de **Empresas (RUCs)** (Razón Social, RUC, color de etiqueta).
   - Configuración del umbral de días del semáforo (por defecto: ámbar a los 4 días, rojo a los 7 días).
   - Botón para exportar resumen a CSV o restablecer datos de prueba.

### 5. Reglas de Código y Entrega
- Crea una estructura de carpetas modular (`src/components`, `src/pages`, `src/store`, `src/types`, `src/utils`).
- Asegúrate de que todos los cálculos de días en oficina sean dinámicos comparando `fechaIngresoOficina` contra la fecha actual.
- Implementa primero el esqueleto completo, los tipos, el store con `localStorage`, el layout responsive y todas las vistas sin errores de TypeScript (`tsc`) ni de compilación.
