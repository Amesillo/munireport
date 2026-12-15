import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { MuniProvider, useMuni } from './context/MuniContext';
import Login from './pages/Login';
import NuevoReporte from './pages/ciudadano/NuevoReporte';
import BandejaSupervisor from './pages/supervisor/BandejaSupervisor';
import OrdenTrabajo from './pages/operador/OrdenTrabajo';

function RutaProtegida({ rolPermitido, children }) {
  const { usuario } = useMuni();

  if (!usuario) return <Navigate to="/" replace />;

  if (usuario.rol !== rolPermitido) {
    if (usuario.rol === 'SUPERVISOR') return <Navigate to="/supervisor" replace />;
    if (usuario.rol === 'OPERADOR') return <Navigate to="/operador" replace />;
    return <Navigate to="/" replace />;
  }

  return children;
}

export default function App() {
  return (
    <MuniProvider>
      <BrowserRouter>
        <Routes>
          {/* Portal público ciudadano */}
          <Route path="/" element={<NuevoReporte />} />

          {/* Ruta privada de acceso para personal municipal */}
          <Route path="/acceso" element={<Login />} />

          {/* Módulo Administrativo / Supervisión */}
          <Route
            path="/supervisor"
            element={
              <RutaProtegida rolPermitido="SUPERVISOR">
                <BandejaSupervisor />
              </RutaProtegida>
            }
          />

          {/* Módulo Operativo de Cuadrillas */}
          <Route
            path="/operador"
            element={
              <RutaProtegida rolPermitido="OPERADOR">
                <OrdenTrabajo />
              </RutaProtegida>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </MuniProvider>
  );
}