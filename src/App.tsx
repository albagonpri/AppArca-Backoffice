import { ZbePage } from './pages/ZbePage.js';
import { IncidenciasPage } from './pages/Incidencias/IncidenciasPage.js';
import { PagosPage } from './pages/PagosPage.js';
import { Panel } from './presentacion/Panel';
import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.js';
import { ProtectedRoute } from './components/ProtectedRoute/ProtectedRoute.js';
import { Topbar } from './components/Topbar/Topbar.js';
import { LoginPage } from './pages/Login/LoginPage.js';
import { UsuariosPage } from './pages/Usuarios/UsuariosPage.js';
import { PlazasPage } from './pages/Plazas/PlazasPage.js';
import { ReservasPage } from './pages/Reservas/ReservasPage.js';

import { ResenasPage } from './pages/Resenas/ResenasPage.js';

const MainLayout: React.FC = () => {
  return (
    <>
      <Topbar />
      <main>
        <Outlet />
      </main>
    </>
  );
};

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />

          <Route element={<ProtectedRoute />}>
            <Route element={<MainLayout />}>
              <Route path="/" element={<Navigate to="/usuarios" replace />} />
              <Route path="/mi-perfil" element={<div className="page-container"><Panel /></div>} />
              <Route path="/usuarios" element={<UsuariosPage />} />
              <Route path="/plazas" element={<PlazasPage />} />
              <Route path="/zbe" element={<ZbePage />} />
              <Route path="/pagos" element={<PagosPage />} />
              <Route path="/reservas" element={<ReservasPage />} />
              <Route path="/incidencias" element={<IncidenciasPage />} />
              <Route path="/resenas" element={<ResenasPage />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/usuarios" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;
