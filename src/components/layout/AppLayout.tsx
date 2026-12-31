import {
  AlertTriangle,
  Bell,
  Building2,
  FolderKanban,
  Landmark,
  LayoutDashboard,
  Plus,
  Search,
  Settings,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAppStore } from '../../store/useAppStore';
import { formatPEN } from '../../utils/format';
import { getStalledDossiers } from '../../utils/selectors';
import { NewDossierModal } from '../modals/NewDossierModal';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', shortLabel: 'Inicio', icon: LayoutDashboard, end: true },
  { to: '/expedientes', label: 'Expedientes', shortLabel: 'Expedientes', icon: FolderKanban },
  { to: '/entidades', label: 'Entidades', shortLabel: 'Entidades', icon: Landmark },
  { to: '/configuracion', label: 'Configuración', shortLabel: 'Ajustes', icon: Settings },
];

interface AppLayoutProps {
  children: ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  const location = useLocation();
  const navigate = useNavigate();

  const companies = useAppStore((s) => s.companies);
  const entities = useAppStore((s) => s.entities);
  const dossiers = useAppStore((s) => s.dossiers);
  const thresholds = useAppStore((s) => s.thresholds);
  const selectedCompanyId = useAppStore((s) => s.selectedCompanyId);
  const setSelectedCompanyId = useAppStore((s) => s.setSelectedCompanyId);
  const searchQuery = useAppStore((s) => s.searchQuery);
  const setSearchQuery = useAppStore((s) => s.setSearchQuery);
  const newDossierModalOpen = useAppStore((s) => s.newDossierModalOpen);
  const setNewDossierModalOpen = useAppStore((s) => s.setNewDossierModalOpen);

  const [alertsOpen, setAlertsOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const alertsRef = useRef<HTMLDivElement>(null);

  const entityMap = useMemo(
    () => new Map(entities.map((e) => [e.id, e])),
    [entities]
  );

  const scopedDossiers = useMemo(() => {
    if (selectedCompanyId === 'ALL') return dossiers;
    return dossiers.filter((d) => d.companyId === selectedCompanyId);
  }, [dossiers, selectedCompanyId]);

  const stalledAlerts = useMemo(
    () => getStalledDossiers(scopedDossiers, thresholds),
    [scopedDossiers, thresholds]
  );

  const selectedCompany = useMemo(
    () => companies.find((c) => c.id === selectedCompanyId),
    [companies, selectedCompanyId]
  );

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (alertsRef.current && !alertsRef.current.contains(event.target as Node)) {
        setAlertsOpen(false);
      }
    };
    if (alertsOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [alertsOpen]);

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && location.pathname !== '/expedientes') {
      navigate('/expedientes');
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900">
      {/* Sidebar fijo escritorio */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-[#E2E8F0] bg-white lg:flex">
        <div className="flex h-16 items-center gap-3 border-b border-slate-100 px-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-white shadow-xs">
            <Building2 className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-base font-extrabold tracking-tight text-slate-900">
              CobraEstado
            </p>
            <p className="truncate text-[11px] font-medium text-slate-500">
              SIAF Track · Multi-RUC
            </p>
          </div>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-4" aria-label="Navegación principal">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                  isActive
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`
              }
            >
              <Icon className="h-4.5 w-4.5 shrink-0" />
              <span>{label}</span>
              {to === '/expedientes' ? (
                <span
                  className={`ml-auto rounded-full px-2 py-0.5 text-[11px] tabular-nums ${
                    location.pathname.startsWith('/expedientes')
                      ? 'bg-white/20 text-white'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {scopedDossiers.filter((d) => d.estadoSiaf !== 'PAGADO').length}
                </span>
              ) : null}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-slate-100 p-4">
          <button
            type="button"
            onClick={() => setNewDossierModalOpen(true)}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-blue-700"
          >
            <Plus className="h-4 w-4" />
            Nuevo Expediente
          </button>

          <div className="mt-3 rounded-xl border border-slate-200/80 bg-slate-50 px-3 py-2.5 text-[11px] text-slate-500">
            <p className="font-semibold text-slate-700">Modo MVP · localStorage</p>
            <p className="mt-0.5 leading-relaxed">
              Listo para conectar Firebase (Firestore + Storage + Auth).
            </p>
          </div>
        </div>
      </aside>

      {/* Columna principal */}
      <div className="flex min-h-screen flex-col lg:pl-64">
        {/* Topbar superior */}
        <header className="pt-safe sticky top-0 z-20 border-b border-[#E2E8F0] bg-white/95 backdrop-blur-sm">
          <div className="flex h-16 items-center gap-2.5 px-4 sm:gap-3 lg:px-6">
            {/* Marca en móvil */}
            <Link to="/" className="flex shrink-0 items-center gap-2 lg:hidden">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-white">
                <Building2 className="h-4 w-4" />
              </div>
              <span className="hidden text-sm font-extrabold tracking-tight text-slate-900 sm:inline">
                CobraEstado
              </span>
            </Link>

            {/* Selector global multi-empresa */}
            <div className="relative min-w-0 max-w-[220px] flex-1 sm:max-w-[260px]">
              <span
                className="pointer-events-none absolute top-1/2 left-3 h-2.5 w-2.5 -translate-y-1/2 rounded-full border border-white shadow-xs"
                style={{
                  backgroundColor: selectedCompany?.colorEtiqueta ?? '#0F172A',
                }}
              />
              <select
                id="global-company-selector"
                value={selectedCompanyId}
                onChange={(e) => setSelectedCompanyId(e.target.value)}
                aria-label="Filtrar por empresa"
                className="w-full truncate rounded-xl border border-slate-200 bg-slate-50 py-2 pr-7 pl-7.5 text-xs font-semibold text-slate-800 outline-none transition hover:border-slate-300 focus:border-slate-900 focus:bg-white sm:text-sm"
              >
                <option value="ALL">Todas mis empresas</option>
                {companies.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.razonSocial}
                  </option>
                ))}
              </select>
            </div>

            {/* Buscador instantáneo escritorio */}
            <div className="relative hidden max-w-md flex-1 md:block">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="global-search-input"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={handleSearchKeyDown}
                placeholder="Buscar N.° SIAF, OC/OS, HT/CUT o Municipalidad..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pr-8 pl-9 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-slate-900 focus:bg-white focus:ring-2 focus:ring-slate-900/10"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Limpiar búsqueda"
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              ) : null}
            </div>

            <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
              {/* Toggle buscador móvil */}
              <button
                type="button"
                onClick={() => setMobileSearchOpen((v) => !v)}
                aria-label="Buscar expedientes"
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 md:hidden"
              >
                <Search className="h-4 w-4" />
              </button>

              {/* Campana de alertas (estancados) */}
              <div className="relative" ref={alertsRef}>
                <button
                  id="alerts-bell-btn"
                  type="button"
                  onClick={() => setAlertsOpen((v) => !v)}
                  aria-label="Alertas de expedientes estancados"
                  className="relative inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
                >
                  <Bell className="h-4 w-4" />
                  {stalledAlerts.length > 0 ? (
                    <span className="absolute -top-1 -right-1 flex h-4.5 min-w-[18px] items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold tabular-nums text-white shadow-xs">
                      {stalledAlerts.length}
                    </span>
                  ) : null}
                </button>

                {alertsOpen ? (
                  <div className="absolute right-0 mt-2 w-[310px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl sm:w-96">
                    <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                      <div className="flex items-center gap-2">
                        <AlertTriangle className="h-4 w-4 text-red-600" />
                        <p className="text-sm font-bold text-slate-900">
                          Expedientes estancados
                        </p>
                      </div>
                      <span className="rounded-full bg-red-50 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-red-700">
                        ≥ {thresholds.criticalDays} días
                      </span>
                    </div>

                    {stalledAlerts.length === 0 ? (
                      <div className="px-4 py-6 text-center text-sm text-slate-500">
                        No hay expedientes estancados para este filtro.
                      </div>
                    ) : (
                      <div className="max-h-80 divide-y divide-slate-100 overflow-y-auto">
                        {stalledAlerts.map(({ dossier, days }) => {
                          const ent = entityMap.get(dossier.entityId);
                          return (
                            <button
                              key={dossier.id}
                              type="button"
                              onClick={() => {
                                setAlertsOpen(false);
                                navigate(`/expedientes/${dossier.id}`);
                              }}
                              className="flex w-full items-start justify-between gap-3 px-4 py-3 text-left transition hover:bg-slate-50"
                            >
                              <div className="min-w-0">
                                <p className="truncate text-xs font-bold text-slate-900">
                                  {dossier.nroOrden} · SIAF {dossier.nroSiaf}
                                </p>
                                <p className="truncate text-xs text-slate-600">
                                  {ent?.nombre ?? 'Entidad'}
                                </p>
                                <p className="mt-0.5 truncate text-[11px] font-medium text-slate-500">
                                  En {dossier.oficinaActual} · {formatPEN(dossier.monto)}
                                </p>
                              </div>
                              <span className="shrink-0 rounded-full border border-red-200 bg-red-50 px-2 py-0.5 text-[11px] font-bold tabular-nums text-red-700">
                                {days}d
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                ) : null}
              </div>

              {/* Botón rápido en tablet/escritorio */}
              <button
                type="button"
                onClick={() => setNewDossierModalOpen(true)}
                className="hidden items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-slate-800 sm:inline-flex lg:hidden"
              >
                <Plus className="h-3.5 w-3.5" />
                Nuevo
              </button>
            </div>
          </div>

          {/* Buscador desplegable móvil */}
          {mobileSearchOpen ? (
            <div className="border-t border-slate-100 bg-white px-4 py-2.5 md:hidden">
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={handleSearchKeyDown}
                  autoFocus
                  placeholder="N.° SIAF, OC/OS, HT/CUT o Municipalidad..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pr-8 pl-9 text-sm text-slate-900 outline-none focus:border-slate-900 focus:bg-white"
                />
                {searchQuery ? (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Limpiar búsqueda"
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 text-slate-400"
                  >
                    <X className="h-4 w-4" />
                  </button>
                ) : null}
              </div>
            </div>
          ) : null}
        </header>

        {/* Contenido principal */}
        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-5 pb-24 sm:px-6 lg:px-8 lg:py-6 lg:pb-10">
          {children}
        </main>
      </div>

      {/* Botón flotante móvil (+ Nuevo Expediente) */}
      <button
        id="mobile-fab-new-dossier"
        type="button"
        onClick={() => setNewDossierModalOpen(true)}
        aria-label="Nuevo Expediente"
        className="fixed right-4 bottom-20 z-30 inline-flex h-13 items-center gap-2 rounded-full bg-blue-600 px-4 text-sm font-bold text-white shadow-lg shadow-blue-600/30 transition active:scale-95 lg:hidden"
      >
        <Plus className="h-5 w-5" />
        <span className="hidden sm:inline">Nuevo Expediente</span>
      </button>

      {/* Bottom Navigation Bar móvil (4 íconos) */}
      <nav
        aria-label="Navegación móvil"
        className="pb-safe fixed inset-x-0 bottom-0 z-30 border-t border-[#E2E8F0] bg-white/95 backdrop-blur-md lg:hidden"
      >
        <div className="grid grid-cols-4">
          {NAV_ITEMS.map(({ to, shortLabel, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-1 py-2 text-[11px] font-semibold transition ${
                  isActive ? 'text-blue-600' : 'text-slate-500 hover:text-slate-800'
                }`
              }
            >
              <Icon className="h-5 w-5" />
              <span>{shortLabel}</span>
            </NavLink>
          ))}
        </div>
      </nav>

      {/* Modal global de nuevo expediente */}
      <NewDossierModal
        open={newDossierModalOpen}
        onClose={() => setNewDossierModalOpen(false)}
      />
    </div>
  );
}
