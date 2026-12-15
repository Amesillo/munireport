import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMuni } from '../../context/MuniContext';
import {
  HardHat,
  LogOut,
  MapPin,
  Camera,
  CheckCircle2,
  Send,
  Truck,
  Wrench,
  AlertTriangle,
  Info,
  ChevronRight,
  ArrowLeft,
} from 'lucide-react';

export default function OrdenTrabajo() {
  const { reportes, usuarioActual, logout, enviarAvance, cerrarReporte } = useMuni();
  const navigate = useNavigate();

  const [ordenIdSeleccionada, setOrdenIdSeleccionada] = useState(null);
  const [avancePersonalizado, setAvancePersonalizado] = useState('');
  const [notasCierre, setNotasCierre] = useState('');
  const [fotoCierrePreview, setFotoCierrePreview] = useState(null);
  const [fotoCierreArchivo, setFotoCierreArchivo] = useState(null);
  const [mostrarModalSalir, setMostrarModalSalir] = useState(false);
  const [enviando, setEnviando] = useState(false);

  const nombreCuadrilla = usuarioActual?.nombre || 'Cuadrilla Norte';

  // Filtrar órdenes asignadas a esta cuadrilla
  const misOrdenes = reportes.filter((r) => r.cuadrilla === nombreCuadrilla);
  const ordenActiva = misOrdenes.find((r) => r.id === ordenIdSeleccionada);

  // Respaldo automático en localStorage para evitar pérdida de notas en campo
  useEffect(() => {
    if (ordenActiva) {
      const borrador = localStorage.getItem(`borrador_cierre_${ordenActiva.id}`);
      if (borrador && !notasCierre) {
        setNotasCierre(borrador);
      }
    }
  }, [ordenActiva]);

  useEffect(() => {
    if (ordenActiva && notasCierre) {
      localStorage.setItem(`borrador_cierre_${ordenActiva.id}`, notasCierre);
    }
  }, [notasCierre, ordenActiva]);

  const manejarCerrarSesion = () => {
    logout();
    navigate('/acceso?institucional=true');
  };

  const manejarVolverLista = () => {
    if (notasCierre.trim().length > 0 || fotoCierreArchivo !== null) {
      setMostrarModalSalir(true);
    } else {
      setOrdenIdSeleccionada(null);
    }
  };

  const confirmarDescarte = () => {
    if (ordenActiva) {
      localStorage.removeItem(`borrador_cierre_${ordenActiva.id}`);
    }
    setNotasCierre('');
    setFotoCierrePreview(null);
    setFotoCierreArchivo(null);
    setMostrarModalSalir(false);
    setOrdenIdSeleccionada(null);
  };

  const manejarFotoCierre = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setFotoCierreArchivo(file);
    setFotoCierrePreview(URL.createObjectURL(file));
  };

  const registrarAvanceRapido = async (mensaje) => {
    if (!ordenActiva || !mensaje.trim() || enviando) return;
    setEnviando(true);
    await enviarAvance(ordenActiva.id, mensaje);
    setAvancePersonalizado('');
    setEnviando(false);
  };

  const manejarConcluirOrden = async (e) => {
    e.preventDefault();
    if (!ordenActiva || !notasCierre.trim() || !fotoCierreArchivo || enviando) return;

    setEnviando(true);
    await cerrarReporte(ordenActiva.id, notasCierre, fotoCierreArchivo);
    localStorage.removeItem(`borrador_cierre_${ordenActiva.id}`);
    setNotasCierre('');
    setFotoCierrePreview(null);
    setFotoCierreArchivo(null);
    setEnviando(false);
    setOrdenIdSeleccionada(null);
  };

  // VISTA 1: DETALLE DE ORDEN DE TRABAJO EN CAMPO
  if (ordenActiva) {
    const esAtendido = ordenActiva.estatus === 'Atendido';
    const listoParaCerrar = notasCierre.trim().length > 3 && fotoCierreArchivo !== null && !enviando;

    return (
      <div className="min-h-screen bg-slate-200 flex justify-center py-4 px-2 sm:px-4">
        <div className="max-w-md w-full bg-white rounded-3xl shadow-xl overflow-hidden flex flex-col border border-slate-300">
          {/* Header naranja de alto contraste */}
          <div className="bg-orange-600 text-white px-5 py-4 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={manejarVolverLista}
                className="p-2 rounded-xl bg-orange-700 hover:bg-orange-800 text-white"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div>
                <h1 className="font-extrabold text-base leading-tight">Orden de Trabajo</h1>
                <span className="text-xs text-orange-100">{nombreCuadrilla}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={manejarCerrarSesion}
              className="px-3 py-2 rounded-xl bg-orange-700 hover:bg-orange-800 text-xs font-bold flex items-center gap-1.5"
            >
              <LogOut className="w-4 h-4" /> Salir
            </button>
          </div>

          <div className="p-5 space-y-4 flex-1">
            {/* Tarjeta principal de datos del reporte */}
            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono font-extrabold text-blue-700 text-base">
                  {ordenActiva.folio}
                </span>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-extrabold ${
                    esAtendido
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-slate-900 text-white'
                  }`}
                >
                  {ordenActiva.estatus}
                </span>
              </div>
              <h2 className="text-base font-extrabold text-slate-900">{ordenActiva.categoria}</h2>
              <p className="text-sm text-slate-800 font-medium flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-red-600 shrink-0" /> {ordenActiva.ubicacion}
              </p>
              <p className="text-sm text-slate-700 bg-white p-3 rounded-xl border border-slate-200">
                {ordenActiva.descripcion}
              </p>

              {ordenActiva.fotoIncidencia && (
                <div className="pt-1">
                  <span className="text-xs font-bold text-slate-700 block mb-1">
                    Foto reportada por el ciudadano:
                  </span>
                  <img
                    src={ordenActiva.fotoIncidencia}
                    alt="Evidencia ciudadana"
                    className="w-full h-36 object-cover rounded-xl border border-slate-300"
                  />
                </div>
              )}
            </div>

            {/* Instrucciones del Supervisor */}
            {ordenActiva.infoSupervisor && (
              <div className="bg-amber-50 border border-amber-300 rounded-2xl p-3.5 text-sm text-amber-950">
                <p className="font-extrabold flex items-center gap-1.5 mb-1 text-xs uppercase">
                  <Info className="w-4 h-4 text-amber-700" /> Instrucción del Supervisor:
                </p>
                <p className="font-medium">{ordenActiva.infoSupervisor}</p>
              </div>
            )}

            {/* Notificaciones de avance en tiempo real */}
            {!esAtendido && (
              <div className="bg-blue-50/70 rounded-2xl p-4 border border-blue-200 space-y-3">
                <span className="text-xs font-extrabold text-slate-900 uppercase block">
                  Enviar notificación de avance
                </span>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    disabled={enviando}
                    onClick={() => registrarAvanceRapido('Cuadrilla en camino al punto del reporte.')}
                    className="py-3.5 px-2.5 rounded-xl bg-white border border-slate-300 hover:bg-blue-50 text-slate-900 font-bold text-xs flex items-center justify-center gap-1.5 shadow-xs"
                  >
                    <Truck className="w-4 h-4 text-blue-600 shrink-0" /> En camino al sitio
                  </button>
                  <button
                    type="button"
                    disabled={enviando}
                    onClick={() =>
                      registrarAvanceRapido('Personal en sitio iniciando evaluación y reparación.')
                    }
                    className="py-3.5 px-2.5 rounded-xl bg-white border border-slate-300 hover:bg-blue-50 text-slate-900 font-bold text-xs flex items-center justify-center gap-1.5 shadow-xs"
                  >
                    <Wrench className="w-4 h-4 text-orange-600 shrink-0" /> Iniciando reparación
                  </button>
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Escribir avance específico..."
                    value={avancePersonalizado}
                    onChange={(e) => setAvancePersonalizado(e.target.value)}
                    className="flex-1 px-3.5 py-3 rounded-xl border border-slate-300 bg-white text-sm text-slate-900"
                  />
                  <button
                    type="button"
                    disabled={!avancePersonalizado.trim() || enviando}
                    onClick={() => registrarAvanceRapido(avancePersonalizado)}
                    className="px-4 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white font-bold"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>

                {ordenActiva.avancesCuadrilla.length > 0 && (
                  <div className="pt-2 space-y-1.5">
                    <span className="text-[11px] font-extrabold text-slate-700 uppercase block">
                      Notificaciones enviadas al ciudadano:
                    </span>
                    {ordenActiva.avancesCuadrilla.map((av, i) => (
                      <div
                        key={i}
                        className="bg-white px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-800"
                      >
                        <strong className="font-mono text-blue-700">{av.hora}:</strong> {av.mensaje}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Formulario de Cierre Obligatorio con Evidencia */}
            {!esAtendido ? (
              <form onSubmit={manejarConcluirOrden} className="space-y-4 pt-1">
                <div>
                  <label className="block text-xs font-extrabold text-slate-900 uppercase mb-1.5">
                    Notas finales de reparación *
                  </label>
                  <textarea
                    rows="3"
                    placeholder="Describe el trabajo concluido..."
                    value={notasCierre}
                    onChange={(e) => setNotasCierre(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-3 text-sm text-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-slate-900 uppercase mb-1.5">
                    Foto del trabajo terminado *
                  </label>
                  {!fotoCierrePreview ? (
                    <label className="w-full py-3.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm flex items-center justify-center gap-2 cursor-pointer">
                      <Camera className="w-5 h-5" />
                      <span>Tomar / Subir Evidencia Final</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={manejarFotoCierre}
                        className="hidden"
                      />
                    </label>
                  ) : (
                    <div className="rounded-2xl border-2 border-emerald-400 bg-emerald-50 p-2">
                      <img
                        src={fotoCierrePreview}
                        alt="Cierre"
                        className="w-full h-36 object-cover rounded-xl"
                      />
                      <div className="flex justify-between items-center mt-1.5 px-1 text-xs">
                        <span className="text-emerald-800 font-bold">✓ Evidencia lista</span>
                        <button
                          type="button"
                          onClick={() => {
                            setFotoCierrePreview(null);
                            setFotoCierreArchivo(null);
                          }}
                          className="text-red-600 font-bold"
                        >
                          Cambiar foto
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={!listoParaCerrar}
                  className={`w-full py-3.5 rounded-xl font-extrabold text-sm flex items-center justify-center gap-2 transition-all ${
                    listoParaCerrar
                      ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-md cursor-pointer'
                      : 'bg-slate-300 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  <CheckCircle2 className="w-5 h-5" />
                  {enviando ? 'Guardando cierre...' : 'Marcar Reporte como Atendido'}
                </button>
              </form>
            ) : (
              <div className="bg-emerald-50 border-2 border-emerald-400 rounded-2xl p-4 text-center space-y-2">
                <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                <h3 className="font-extrabold text-emerald-950 text-base">Orden Concluida</h3>
                {ordenActiva.fotoCierre && (
                  <img
                    src={ordenActiva.fotoCierre}
                    alt="Evidencia final"
                    className="w-full h-36 object-cover rounded-xl border border-emerald-300"
                  />
                )}
              </div>
            )}
          </div>
        </div>

        {/* Modal de Confirmación al Salir con datos sin guardar (Heurística 3) */}
        {mostrarModalSalir && (
          <div className="fixed inset-0 bg-slate-900/70 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-3xl max-w-sm w-full p-6 space-y-4 shadow-2xl">
              <div className="flex items-center gap-3 text-amber-600">
                <AlertTriangle className="w-7 h-7 shrink-0" />
                <h3 className="font-extrabold text-lg text-slate-900">¿Descartar cambios?</h3>
              </div>
              <p className="text-sm text-slate-700">
                Tienes notas o fotografías de cierre sin enviar. Si sales ahora perderás el progreso capturado.
              </p>
              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setMostrarModalSalir(false)}
                  className="flex-1 py-3 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-900 font-bold text-sm"
                >
                  Seguir editando
                </button>
                <button
                  type="button"
                  onClick={confirmarDescarte}
                  className="flex-1 py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-sm"
                >
                  Salir y descartar
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // VISTA 2: LISTA DE ÓRDENES ASIGNADAS A LA CUADRILLA
  return (
    <div className="min-h-screen bg-slate-200 flex justify-center py-4 px-2 sm:px-4">
      <div className="max-w-md w-full bg-white rounded-3xl shadow-xl overflow-hidden flex flex-col border border-slate-300">
        <div className="bg-orange-600 text-white px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <HardHat className="w-6 h-6" />
            <div>
              <h1 className="font-extrabold text-base leading-tight">{nombreCuadrilla}</h1>
              <span className="text-xs text-orange-100">Órdenes de trabajo asignadas</span>
            </div>
          </div>
          <button
            type="button"
            onClick={manejarCerrarSesion}
            className="px-3 py-2 rounded-xl bg-orange-700 hover:bg-orange-800 text-xs font-bold flex items-center gap-1.5"
          >
            <LogOut className="w-4 h-4" /> Salir
          </button>
        </div>

        <div className="p-5 space-y-3 flex-1">
          {misOrdenes.length === 0 ? (
            <div className="text-center py-12 text-slate-500 text-sm">
              No tienes órdenes de trabajo asignadas por el momento.
            </div>
          ) : (
            misOrdenes.map((orden) => (
              <button
                key={orden.id}
                type="button"
                onClick={() => setOrdenIdSeleccionada(orden.id)}
                className="w-full text-left bg-slate-50 hover:bg-orange-50/60 border border-slate-200 rounded-2xl p-4 flex items-center justify-between gap-3 transition-colors"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-extrabold text-blue-700 text-xs">
                      {orden.folio}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold ${
                        orden.estatus === 'Atendido'
                          ? 'bg-emerald-100 text-emerald-800'
                          : orden.estatus === 'En proceso'
                          ? 'bg-orange-100 text-orange-800'
                          : 'bg-blue-100 text-blue-800'
                      }`}
                    >
                      {orden.estatus}
                    </span>
                  </div>
                  <p className="font-extrabold text-slate-900 text-sm">{orden.categoria}</p>
                  <p className="text-xs text-slate-700 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-red-500 shrink-0" /> {orden.ubicacion}
                  </p>
                </div>
                <ChevronRight className="w-5 h-5 text-slate-400 shrink-0" />
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}