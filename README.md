# CobraEstado · RutaDoc

Control y seguimiento de cobros al Estado peruano (**multi-RUC**), con trazabilidad de fases financieras **SIAF** (`Orden → Compromiso → Devengado → Girado → Pagado`) y ubicación física exacta del expediente por oficina.

## Vista en línea (GitHub Pages)
Una vez activado GitHub Pages (Source: **GitHub Actions**), la aplicación se publica automáticamente desde `main` en:

`https://gatun0.github.io/RutaDoc/`

## Stack tecnológico
- React 19 + TypeScript + Vite + Tailwind CSS v4
- Zustand (estado global y filtros persistidos en `localStorage` para MVP)
- React Hook Form + Zod
- `lucide-react` + `react-hot-toast`
- Capa de servicios desacoplada lista para migrar a **Firebase (Firestore + Storage + Auth)**

## Desarrollo local
```bash
npm install
npm run dev
```

## Compilación y verificación
```bash
npm run build
npm run lint
```

La especificación funcional original se encuentra en [Rutadoc.md](./Rutadoc.md).
