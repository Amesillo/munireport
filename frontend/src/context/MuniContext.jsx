import { createContext, useContext, useState, useEffect } from 'react';

const MuniContext = createContext();

// Padrón de personal municipal (Supervisor/Admin unificado + Cuadrillas)
const PERSONAL_AUTORIZADO = {
  'supervisor@munireport.gob.mx': {
    password: 'Super2026*',
    nombre: 'Ing. Roberto Soto',
    cargo: 'Coordinación y Administración',
    rol: 'SUPERVISOR',
  },
  'admin@munireport.gob.mx': {
    password: 'Super2026*',
    nombre: 'Administración General',
    cargo: 'Coordinación y Administración',
    rol: 'SUPERVISOR',
  },
  'norte@munireport.gob.mx': {
    password: 'Norte2026*',
    nombre: 'Cuadrilla Norte',
    cargo: 'Operador de Campo - Zona Norte',
    rol: 'OPERADOR',
  },
  'sur@munireport.gob.mx': {
    password: 'Sur2026*',
    nombre: 'Cuadrilla Sur',
    cargo: 'Operador de Campo - Zona Sur',
    rol: 'OPERADOR',
  },
};

const REPORTES_BASE = [
  {
    id: 1052,
    folio: '#INC-1052',
    nombreCiudadano: 'Vecino Centro',
    telefonoCiudadano: '272 100 4589',
    categoria: '💧 Fuga de agua potable',
    ubicacion: 'Av. Hidalgo esq. Calle 5',
    descripcion: 'Fuga constante de agua potable saliendo de una fractura en el pavimento.',
    prioridad: 'ALTA',
    estatus: 'Pendiente',
    cuadrilla: null,
    horaCreacion: '10:15 a. m.',
    horaAsignacion: null,
    infoSupervisor: '',
    avancesCuadrilla: [],
    fotoIncidencia: null,
    fotoCierre: null,
  },
];

export function MuniProvider({ children }) {
  const [usuario, setUsuario] = useState(() => {
    const guardado = localStorage.getItem('mr_usuario');
    return guardado ? JSON.parse(guardado) : null;
  });

  const [reportes, setReportes] = useState(() => {
    const guardados = localStorage.getItem('mr_reportes_db');
    return guardados ? JSON.parse(guardados) : REPORTES_BASE;
  });

  useEffect(() => {
    localStorage.setItem('mr_reportes_db', JSON.stringify(reportes));
  }, [reportes]);

  useEffect(() => {
    const sincronizarPestanas = (e) => {
      if (e.key === 'mr_reportes_db' && e.newValue) {
        setReportes(JSON.parse(e.newValue));
      }
    };
    window.addEventListener('storage', sincronizarPestanas);
    return () => window.removeEventListener('storage', sincronizarPestanas);
  }, []);

  const obtenerHoraActual = () => {
    return new Date().toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' });
  };

  // Redirige según el usuario y contraseña ingresados
  const iniciarSesion = (email, password) => {
    const mail = email.trim().toLowerCase();
    const empleado = PERSONAL_AUTORIZADO[mail];

    if (!empleado || empleado.password !== password) {
      return {
        ok: false,
        error: 'Usuario o contraseña incorrectos.',
      };
    }

    const { password: _, ...datosSesion } = empleado;
    const sesion = { email: mail, ...datosSesion };
    setUsuario(sesion);
    localStorage.setItem('mr_usuario', JSON.stringify(sesion));
    return { ok: true, rol: sesion.rol };
  };

  const cerrarSesion = () => {
    setUsuario(null);
    localStorage.removeItem('mr_usuario');
  };

  const crearReporte = ({ nombreCiudadano, telefonoCiudadano, categoria, ubicacion, descripcion, fotoIncidencia }) => {
    const nuevoId = reportes.length > 0 ? Math.max(...reportes.map((r) => r.id)) + 1 : 1053;
    const nuevo = {
      id: nuevoId,
      folio: `#INC-${nuevoId}`,
      nombreCiudadano: nombreCiudadano.trim() || 'Reporte Anónimo',
      telefonoCiudadano: telefonoCiudadano.trim() || 'No proporcionado',
      categoria,
      ubicacion,
      descripcion,
      prioridad: 'MEDIA',
      estatus: 'Pendiente',
      cuadrilla: null,
      horaCreacion: obtenerHoraActual(),
      horaAsignacion: null,
      infoSupervisor: '',
      avancesCuadrilla: [],
      fotoIncidencia,
      fotoCierre: null,
    };
    setReportes((prev) => [nuevo, ...prev]);
    return nuevo;
  };

  const asignarReporte = (id, { cuadrilla, prioridad, infoSupervisor }) => {
    const hora = obtenerHoraActual();
    setReportes((prev) =>
      prev.map((rep) =>
        rep.id === id
          ? {
              ...rep,
              cuadrilla,
              prioridad,
              estatus: 'Asignado',
              horaAsignacion: hora,
              infoSupervisor: infoSupervisor.trim(),
            }
          : rep
      )
    );
  };

  const agregarAvanceCuadrilla = (id, mensaje) => {
    const hora = obtenerHoraActual();
    setReportes((prev) =>
      prev.map((rep) =>
        rep.id === id
          ? {
              ...rep,
              estatus: 'En proceso',
              avancesCuadrilla: [...rep.avancesCuadrilla, { hora, mensaje }],
            }
          : rep
      )
    );
  };

  const cerrarReporteOperador = (id, { notasCierre, fotoCierre }) => {
    const hora = obtenerHoraActual();
    setReportes((prev) =>
      prev.map((rep) =>
        rep.id === id
          ? {
              ...rep,
              estatus: 'Atendido',
              fotoCierre,
              avancesCuadrilla: [
                ...rep.avancesCuadrilla,
                { hora, mensaje: `Trabajo concluido: ${notasCierre}` },
              ],
            }
          : rep
      )
    );
  };

  return (
    <MuniContext.Provider
      value={{
        usuario,
        reportes,
        iniciarSesion,
        cerrarSesion,
        crearReporte,
        asignarReporte,
        agregarAvanceCuadrilla,
        cerrarReporteOperador,
      }}
    >
      {children}
    </MuniContext.Provider>
  );
}

export const useMuni = () => useContext(MuniContext);