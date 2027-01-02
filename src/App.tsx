import { useEffect } from 'react';
import { Toaster } from 'react-hot-toast';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from './components/layout/AppLayout';
import { DashboardPage } from './pages/DashboardPage';
import { DossierDetailPage } from './pages/DossierDetailPage';
import { DossiersPage } from './pages/DossiersPage';
import { EntitiesPage } from './pages/EntitiesPage';
import { SettingsPage } from './pages/SettingsPage';
import { useAppStore } from './store/useAppStore';

export function App() {
  const hydrate = useAppStore((s) => s.hydrate);
  const hydrated = useAppStore((s) => s.hydrated);

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  if (!hydrated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="mx-auto h-7 w-7 animate-spin rounded-full border-2 border-slate-200 border-t-slate-900" />
          <p className="mt-3 text-xs font-semibold text-slate-600">
            Cargando CobraEstado...
          </p>
        </div>
      </div>
    );
  }

  return (
    <HashRouter>
      <AppLayout>
        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/expedientes" element={<DossiersPage />} />
          <Route path="/expedientes/:id" element={<DossierDetailPage />} />
          <Route path="/entidades" element={<EntitiesPage />} />
          <Route path="/configuracion" element={<SettingsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AppLayout>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3200,
          style: {
            borderRadius: '12px',
            background: '#0F172A',
            color: '#F8FAFC',
            fontSize: '13px',
            fontWeight: 600,
          },
        }}
      />
    </HashRouter>
  );
}

export default App;
