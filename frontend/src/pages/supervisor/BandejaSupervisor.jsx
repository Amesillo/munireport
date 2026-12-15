import { useState } from 'react';
import { useMuni } from '../../context/MuniContext';
import { Search, LogOut, CheckCircle2, UserPlus, Eye, Clock, MessageSquarePlus } from 'lucide-react';

export default function BandejaSupervisor() {
  const { usuario, reportes, asignarReporte, cerrarSesion } = useMuni();

  const [busqueda, setBusqueda] = useState('');
  const [filtroEstatus, setFiltroEstatus] = useState('Todos');
  const [reporteModal, setReporteModal] = useState(null);

  const [cuadrillaElegida, setCuadrillaElegida] = useState('Cuadrilla Norte');
  const [prioridadElegida, setPrioridadElegida] = useState('ALTA');
  const [infoExtra, setInfoExtra] = useState('');
  const [toast, setToast] = useState('');

  const filtrados = reportes.filter((r) => {
    const matchText =
      r.folio.toLowerCase().includes(busqueda.toLowerCase()) ||
      r.ubicacion.toLowerCase().includes(busqueda.toLowerCase());
    const matchStatus = filtroEstatus === 'Todos' || r.estatus === filtroEstatus;
    return matchText && matchStatus;
  });

  const abrirModal = (rep) => {
    setReporteModal(rep);
    setPrioridadElegida(rep.prioridad);
    setCuadrillaElegida(rep.cuadrilla || 'Cuadrilla Norte');
    setInfoExtra(rep.infoSupervisor || '');
  };

  const guardarAsignacion = () => {
    asignarReporte(reporteModal.id, {
      cuadrilla: cuadrillaElegida,
      prioridad: prioridadElegida,
      infoSupervisor: infoExtra,
    });
    setToast(`Folio ${reporteModal.folio} asignado a ${cuadrillaElegida} con instrucciones enviadas.`);
    setReporteModal(null);
    setTimeout(() => setToast(''), 4000);
  };

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="bg-slate-900 text-white px-6 py-4 shadow-md">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="w-3 h-3 rounded-full bg-emerald-400"></span>
            <h1 className="text-lg font-bold">
              MuniReport <span className="text-slate-400 font-normal">| Panel de Coordinación</span>
            </h1>
          </div>
          <div className="flex items-center gap-4 text-sm">
            <span className="text-slate-300">
              Supervisor: <strong className="text-white">{usuario?.nombre}</strong>
            </span>
            <button
              onClick={cerrarSesion}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold"
            >
              <LogOut className="w-4 h-4" /> Salir
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto p-6">
        {toast && (
          <div className="mb-4 p-3.5 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-800 text-sm font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            <span>{toast}</span>
          </div>
        )}

        <div className="bg-white rounded-2xl border border-slate-200 p-4 mb-6 flex flex-col sm:flex-row justify-between gap-4">
          <div className="flex gap-3 flex-1">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Buscar por folio o calle..."
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <select
              value={filtroEstatus}
              onChange={(e) => setFiltroEstatus(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-300 text-sm font-medium bg-white"
            >
              <option value="Todos">Todos los estatus</option>
              <option value="Pendiente">Pendiente</option>
              <option value="Asignado">Asignado</option>
              <option value="En proceso">En proceso</option>
              <option value="Atendido">Atendido</option>
            </select>
          </div>
          <span className="text-sm text-slate-600 self-center">
            Total: <strong>{filtrados.length}</strong> reportes
          </span>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-600 uppercase">
                <th className="py-3.5 px-5">Folio</th>
                <th className="py-3.5 px-5">Categoría</th>
                <th className="py-3.5 px-5">Ubicación</th>
                <th className="py-3.5 px-5">Estatus</th>
                <th className="py-3.5 px-5">Cuadrilla / Hora</th>
                <th className="py-3.5 px-5 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {filtrados.map((rep) => (
                <tr key={rep.id} className="hover:bg-slate-50">
                  <td className="py-4 px-5 font-mono font-bold text-blue-600">{rep.folio}</td>
                  <td className="py-4 px-5 font-medium text-slate-900">{rep.categoria}</td>
                  <td className="py-4 px-5 text-slate-700">{rep.ubicacion}</td>
                  <td className="py-4 px-5">
                    <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-800 border border-slate-300">
                      {rep.estatus}
                    </span>
                  </td>
                  <td className="py-4 px-5 text-xs">
                    {rep.cuadrilla ? (
                      <div>
                        <strong className="text-slate-900 block">{rep.cuadrilla}</strong>
                        <span className="text-slate-500 flex items-center gap-1">
                          <Clock className="w-3 h-3" /> Asignado: {rep.horaAsignacion}
                        </span>
                      </div>
                    ) : (
                      <span className="text-slate-400 italic">Sin asignar</span>
                    )}
                  </td>
                  <td className="py-4 px-5 text-right">
                    <button
                      onClick={() => abrirModal(rep)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs"
                    >
                      {rep.estatus === 'Pendiente' ? (
                        <><UserPlus className="w-3.5 h-3.5" /> Asignar y Enviar Info</>
                      ) : (
                        <><Eye className="w-3.5 h-3.5" /> Gestionar / Ver Avances</>
                      )}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>

      {reporteModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-bold text-slate-900 mb-3">
              Gestión de Incidencia <span className="font-mono text-blue-600">{reporteModal.folio}</span>
            </h3>

            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 text-xs space-y-1.5 mb-4">
              <p><strong>Reportante:</strong> {reporteModal.nombreCiudadano} ({reporteModal.telefonoCiudadano})</p>
              <p><strong>Ubicación:</strong> {reporteModal.ubicacion}</p>
              <p><strong>Reporte ciudadano:</strong> {reporteModal.descripcion}</p>
              {reporteModal.fotoIncidencia && (
                <img
                  src={reporteModal.fotoIncidencia}
                  alt="Evidencia ciudadano"
                  className="w-full h-32 object-cover rounded-lg mt-2 border border-slate-300"
                />
              )}
            </div>

            {reporteModal.avancesCuadrilla.length > 0 && (
              <div className="mb-4 bg-blue-50/70 p-3 rounded-xl border border-blue-200">
                <p className="text-xs font-bold text-blue-900 mb-1.5">Bitácora en vivo de la cuadrilla:</p>
                <div className="space-y-1 text-xs">
                  {reporteModal.avancesCuadrilla.map((a, idx) => (
                    <div key={idx} className="text-slate-800">
                      <strong className="font-mono text-blue-700">[{a.hora}]</strong> {a.mensaje}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-4 mb-6">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Cuadrilla</label>
                  <select
                    value={cuadrillaElegida}
                    onChange={(e) => setCuadrillaElegida(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  >
                    <option value="Cuadrilla Norte">Cuadrilla Norte</option>
                    <option value="Cuadrilla Sur">Cuadrilla Sur</option>
                    <option value="Cuadrilla Centro">Cuadrilla Centro</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Prioridad</label>
                  <select
                    value={prioridadElegida}
                    onChange={(e) => setPrioridadElegida(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  >
                    <option value="ALTA">ALTA</option>
                    <option value="MEDIA">MEDIA</option>
                    <option value="BAJA">BAJA</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1 flex items-center gap-1">
                  <MessageSquarePlus className="w-3.5 h-3.5 text-blue-600" />
                  Enviar más información / instrucciones del incidente
                </label>
                <textarea
                  rows="3"
                  placeholder="Ej. Llevar tubería de 2 pulgadas y señalización preventiva..."
                  value={infoExtra}
                  onChange={(e) => setInfoExtra(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900"
                />
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setReporteModal(null)}
                className="flex-1 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-semibold text-sm"
              >
                Cerrar
              </button>
              <button
                onClick={guardarAsignacion}
                className="flex-1 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm"
              >
                Asignar y Notificar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}