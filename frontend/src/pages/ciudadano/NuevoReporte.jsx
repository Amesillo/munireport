import { useState } from 'react';
import { useMuni } from '../../context/MuniContext';
import {
  MapPin,
  Camera,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  Clock,
  HardHat,
  Info,
  PlusCircle,
  Search,
  User,
  Phone,
  ChevronRight,
} from 'lucide-react';

export default function NuevoReporte() {
  const { reportes, crearReporte } = useMuni();

  const [folioActivo, setFolioActivo] = useState(null);
  const [busqueda, setBusqueda] = useState('');
  const [resultadosTelefono, setResultadosTelefono] = useState([]);
  const [errorBusqueda, setErrorBusqueda] = useState('');

  // Campos del formulario
  const [nombreCiudadano, setNombreCiudadano] = useState('');
  const [telefonoCiudadano, setTelefonoCiudadano] = useState('');
  const [categoria, setCategoria] = useState('🕳️ Bache / Asfalto dañado');
  const [ubicacion, setUbicacion] = useState('');
  const [gpsCoords, setGpsCoords] = useState('');
  const [direccionGpsDetectada, setDireccionGpsDetectada] = useState('');
  const [errorGps, setErrorGps] = useState('');
  const [descripcion, setDescripcion] = useState('');

  // Modal de advertencia cuando ubicación escrita != GPS
  const [mostrarAlertaUbicacion, setMostrarAlertaUbicacion] = useState(false);

  const [fotoPreview, setFotoPreview] = useState(null);
  const [fotoArchivo, setFotoArchivo] = useState(null);
  const [subiendoFoto, setSubiendoFoto] = useState(false);
  const [progresoFoto, setProgresoFoto] = useState(0);
  const [obteniendoGps, setObteniendoGps] = useState(false);
  const [enviandoReporte, setEnviandoReporte] = useState(false);

  const reporteSeguimiento = reportes.find((r) => r.folio === folioActivo);

  const formularioValido =
    ubicacion.trim().length > 4 &&
    descripcion.trim().length > 5 &&
    fotoArchivo !== null &&
    !subiendoFoto &&
    !enviandoReporte;

  // Normaliza texto para comparar calle/colonia entre lo escrito y el GPS
  const ubicacionesCoinciden = (escrita, gpsTexto) => {
    if (!gpsTexto || gpsTexto.startsWith('Coordenadas GPS:')) return true;

    const limpiar = (str) =>
      str
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9\s]/g, ' ')
        .split(/\s+/)
        .filter(
          (w) =>
            w.length > 2 &&
            !['calle', 'avenida', 'esq', 'esquina', 'col', 'colonia', 'entre', 'del', 'las', 'los', 'centro'].includes(w)
        );

    const palabrasEscrita = limpiar(escrita);
    const palabrasGps = limpiar(gpsTexto);

    if (palabrasEscrita.length === 0 || palabrasGps.length === 0) return true;

    // Si comparten al menos una palabra clave de calle, número o colonia, coinciden
    return palabrasEscrita.some((palabra) => palabrasGps.includes(palabra));
  };

  // Geolocalización real del navegador + Geocodificación inversa (OpenStreetMap)
  const detectarGps = () => {
    setErrorGps('');

    if (!('geolocation' in navigator)) {
      setErrorGps('Tu navegador no soporta geolocalización GPS.');
      return;
    }

    setObteniendoGps(true);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = position.coords.latitude;
        const lon = position.coords.longitude;
        const coordsTexto = `${lat.toFixed(5)}°, ${lon.toFixed(5)}°`;
        setGpsCoords(coordsTexto);

        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lon}&accept-language=es`
          );

          if (response.ok) {
            const data = await response.json();
            const addr = data.address || {};

            const calle = addr.road || addr.pedestrian || addr.street || '';
            const numero = addr.house_number ? `#${addr.house_number}` : '';
            const colonia = addr.neighbourhood || addr.suburb || addr.quarter || '';
            const ciudad = addr.city || addr.town || addr.village || addr.municipality || '';

            const partes = [
              calle ? `${calle} ${numero}`.trim() : '',
              colonia,
              ciudad,
            ].filter(Boolean);

            const direccionLegible =
              partes.length > 0 ? partes.join(', ') : `Coordenadas GPS: ${coordsTexto}`;

            setDireccionGpsDetectada(direccionLegible);
            // Si el usuario aún no había escrito nada, rellena automáticamente
            if (!ubicacion.trim()) {
              setUbicacion(direccionLegible);
            }
          } else {
            const fallback = `Coordenadas GPS: ${coordsTexto}`;
            setDireccionGpsDetectada(fallback);
            if (!ubicacion.trim()) setUbicacion(fallback);
          }
        } catch {
          const fallback = `Coordenadas GPS: ${coordsTexto}`;
          setDireccionGpsDetectada(fallback);
          if (!ubicacion.trim()) setUbicacion(fallback);
        } finally {
          setObteniendoGps(false);
        }
      },
      (error) => {
        setObteniendoGps(false);
        switch (error.code) {
          case error.PERMISSION_DENIED:
            setErrorGps(
              'Permiso de ubicación denegado. Actívalo en el candado de la barra del navegador o escribe la dirección manualmente.'
            );
            break;
          case error.POSITION_UNAVAILABLE:
            setErrorGps('No se pudo determinar tu ubicación actual. Verifica que el GPS esté encendido.');
            break;
          case error.TIMEOUT:
            setErrorGps('Se agotó el tiempo de espera del GPS. Intenta de nuevo.');
            break;
          default:
            setErrorGps('Error al obtener ubicación GPS.');
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  };

  const manejarSubidaFoto = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setFotoArchivo(file);
    setSubiendoFoto(true);
    setProgresoFoto(20);
    const interval = setInterval(() => {
      setProgresoFoto((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setSubiendoFoto(false);
          setFotoPreview(URL.createObjectURL(file));
          return 100;
        }
        return prev + 40;
      });
    }, 150);
  };

  const buscarReporte = (e) => {
    e.preventDefault();
    setErrorBusqueda('');
    setResultadosTelefono([]);

    const entrada = busqueda.trim();
    if (!entrada) return;

    const soloDigitos = entrada.replace(/\D/g, '');

    if (soloDigitos.length >= 7) {
      const coincidencias = reportes.filter((r) => {
        const telGuardado = (r.telefonoCiudadano || '').replace(/\D/g, '');
        return telGuardado.length >= 7 && telGuardado.endsWith(soloDigitos.slice(-10));
      });

      if (coincidencias.length === 1) {
        setFolioActivo(coincidencias[0].folio);
      } else if (coincidencias.length > 1) {
        setResultadosTelefono(coincidencias);
      } else {
        setErrorBusqueda('No encontramos reportes asociados a ese número de teléfono.');
      }
      return;
    }

    const folioFormateado = entrada.toUpperCase().startsWith('#')
      ? entrada.toUpperCase()
      : `#INC-${soloDigitos}`;

    const encontrado = reportes.find((r) => r.folio === folioFormateado);
    if (encontrado) {
      setFolioActivo(encontrado.folio);
    } else {
      setErrorBusqueda('No se encontró ese folio ni teléfono. Verifica los datos.');
    }
  };

  // Ejecuta el envío final al backend
  const procesarEnvioFinal = async (ubicacionElegida) => {
    try {
      setMostrarAlertaUbicacion(false);
      setEnviandoReporte(true);

      const ubicacionFinal =
        gpsCoords && !ubicacionElegida.includes(gpsCoords)
          ? `${ubicacionElegida.trim()} (GPS: ${gpsCoords})`
          : ubicacionElegida.trim();

      const creado = await crearReporte({
        nombreCiudadano,
        telefonoCiudadano,
        categoria,
        ubicacion: ubicacionFinal,
        descripcion,
        fotoArchivo,
      });

      setNombreCiudadano('');
      setTelefonoCiudadano('');
      setUbicacion('');
      setGpsCoords('');
      setDireccionGpsDetectada('');
      setDescripcion('');
      setFotoPreview(null);
      setFotoArchivo(null);
      setResultadosTelefono([]);
      setFolioActivo(creado.folio);
    } catch {
      alert('No se pudo enviar el reporte. Verifica que el servidor backend esté encendido.');
    } finally {
      setEnviandoReporte(false);
    }
  };

  const enviarReporte = async (e) => {
    e.preventDefault();
    if (!formularioValido) return;

    // Verificar si el usuario usó GPS y además escribió una dirección distinta
    if (direccionGpsDetectada && !ubicacionesCoinciden(ubicacion, direccionGpsDetectada)) {
      setMostrarAlertaUbicacion(true);
      return;
    }

    await procesarEnvioFinal(ubicacion);
  };

  const obtenerProgresoEtapa = (estatus) => {
    switch (estatus) {
      case 'Pendiente':
        return { porcentaje: 25, paso: 1, colorBarra: 'bg-blue-600' };
      case 'Asignado':
        return { porcentaje: 50, paso: 2, colorBarra: 'bg-blue-600' };
      case 'En proceso':
        return { porcentaje: 75, paso: 3, colorBarra: 'bg-orange-500' };
      case 'Atendido':
        return { porcentaje: 100, paso: 4, colorBarra: 'bg-emerald-600' };
      default:
        return { porcentaje: 25, paso: 1, colorBarra: 'bg-blue-600' };
    }
  };

  // VISTA 1: SEGUIMIENTO EN VIVO DEL REPORTE
  if (reporteSeguimiento) {
    const esAtendido = reporteSeguimiento.estatus === 'Atendido';
    const { porcentaje, paso, colorBarra } = obtenerProgresoEtapa(reporteSeguimiento.estatus);

    const etapas = [
      { num: 1, etiqueta: 'Recibido' },
      { num: 2, etiqueta: 'Asignado' },
      { num: 3, etiqueta: 'En sitio' },
      { num: 4, etiqueta: 'Atendido' },
    ];

    return (
      <div className="min-h-screen bg-slate-200 flex justify-center py-4 px-2 sm:px-4">
        <div className="max-w-md w-full bg-white rounded-3xl shadow-xl overflow-hidden flex flex-col border border-slate-300">
          <div className="bg-slate-900 text-white px-5 py-4 flex items-center justify-between">
            <span className="font-bold text-base">Seguimiento Ciudadano</span>
            <span className="text-xs text-slate-400">Atención Municipal</span>
          </div>

          <div className="p-5 space-y-5 flex-1">
            <div
              className={`rounded-2xl p-4 border-2 text-center ${
                esAtendido
                  ? 'bg-emerald-50 border-emerald-400 text-emerald-900'
                  : 'bg-blue-50 border-blue-300 text-blue-900'
              }`}
            >
              <div className="flex justify-center mb-2">
                {esAtendido ? (
                  <CheckCircle2 className="w-10 h-10 text-emerald-600" />
                ) : (
                  <Clock className="w-10 h-10 text-blue-600" />
                )}
              </div>
              <span className="text-xs font-mono font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-white border border-slate-200">
                Folio: {reporteSeguimiento.folio}
              </span>
              <h2 className="text-xl font-extrabold mt-2">
                {esAtendido ? '¡Reporte Atendido!' : 'Reporte Enviado con Éxito'}
              </h2>
              <p className="text-xs mt-1 opacity-80">
                Recibido a las <strong>{reporteSeguimiento.horaCreacion}</strong>
              </p>
            </div>

            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200">
              <div className="flex justify-between items-center text-xs font-bold text-slate-700 mb-2">
                <span>Progreso de atención</span>
                <span className={esAtendido ? 'text-emerald-700' : 'text-blue-700'}>{porcentaje}%</span>
              </div>

              <div className="w-full bg-slate-200 rounded-full h-2.5 mb-3 overflow-hidden">
                <div
                  className={`${colorBarra} h-2.5 rounded-full transition-all duration-500`}
                  style={{ width: `${porcentaje}%` }}
                ></div>
              </div>

              <div className="grid grid-cols-4 gap-1 text-center">
                {etapas.map((et) => {
                  const completado = paso >= et.num;
                  return (
                    <div key={et.num} className="flex flex-col items-center">
                      <span
                        className={`w-6 h-6 rounded-full text-[11px] font-bold flex items-center justify-center mb-1 transition-colors ${
                          completado
                            ? esAtendido
                              ? 'bg-emerald-600 text-white'
                              : 'bg-blue-600 text-white'
                            : 'bg-slate-200 text-slate-500'
                        }`}
                      >
                        {completado && et.num < paso ? '✓' : et.num}
                      </span>
                      <span
                        className={`text-[11px] font-semibold ${
                          completado ? 'text-slate-900' : 'text-slate-400'
                        }`}
                      >
                        {et.etiqueta}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 space-y-2.5 text-sm">
              <div className="flex justify-between items-center border-b border-slate-200 pb-2">
                <span className="text-slate-500 font-medium">Estatus actual:</span>
                <span className="font-bold text-slate-900">{reporteSeguimiento.estatus}</span>
              </div>

              <div className="flex justify-between items-center border-b border-slate-200 pb-2">
                <span className="text-slate-500 font-medium">Cuadrilla asignada:</span>
                <span className="font-bold text-slate-900 flex items-center gap-1">
                  {reporteSeguimiento.cuadrilla ? (
                    <>
                      <HardHat className="w-4 h-4 text-orange-600" /> {reporteSeguimiento.cuadrilla}
                    </>
                  ) : (
                    <span className="text-amber-600 italic">Pendiente de asignación</span>
                  )}
                </span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-slate-500 font-medium">Hora de asignación:</span>
                <span className="font-bold text-slate-900">
                  {reporteSeguimiento.horaAsignacion || 'En espera del supervisor'}
                </span>
              </div>
            </div>

            {reporteSeguimiento.infoSupervisor && (
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3.5 text-xs text-amber-900">
                <p className="font-bold flex items-center gap-1.5 mb-1">
                  <Info className="w-4 h-4 text-amber-600" /> Nota de Coordinación:
                </p>
                <p>{reporteSeguimiento.infoSupervisor}</p>
              </div>
            )}

            <div>
              <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wide mb-2.5">
                Notificaciones de avance de la cuadrilla
              </h3>
              {reporteSeguimiento.avancesCuadrilla.length === 0 ? (
                <p className="text-xs text-slate-500 italic bg-slate-50 p-3 rounded-xl border border-slate-200">
                  Aún no hay actualizaciones en sitio. Recibirás notificaciones en cuanto la cuadrilla inicie labores.
                </p>
              ) : (
                <div className="space-y-2.5 border-l-2 border-blue-500 ml-2 pl-3.5">
                  {reporteSeguimiento.avancesCuadrilla.map((av, index) => (
                    <div key={index} className="bg-slate-50 p-2.5 rounded-xl border border-slate-200 text-xs">
                      <span className="font-mono font-bold text-blue-600 block mb-0.5">{av.hora}</span>
                      <p className="text-slate-800 font-medium">{av.mensaje}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {reporteSeguimiento.fotoCierre && (
              <div>
                <h3 className="text-xs font-bold text-emerald-700 uppercase tracking-wide mb-1.5">
                  Evidencia fotográfica del trabajo terminado
                </h3>
                <img
                  src={reporteSeguimiento.fotoCierre}
                  alt="Trabajo terminado"
                  className="w-full h-36 object-cover rounded-2xl border-2 border-emerald-400"
                />
              </div>
            )}

            <button
              onClick={() => setFolioActivo(null)}
              className="w-full py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-sm flex items-center justify-center gap-2"
            >
              <PlusCircle className="w-4 h-4" /> Hacer otro reporte
            </button>
          </div>
        </div>
      </div>
    );
  }

  // VISTA 2: FORMULARIO PÚBLICO CIUDADANO
  return (
    <div className="min-h-screen bg-slate-200 flex justify-center py-4 px-2 sm:px-4">
      <div className="max-w-md w-full bg-white rounded-3xl shadow-xl overflow-hidden flex flex-col border border-slate-300">
        <div className="bg-slate-900 text-white px-5 py-4">
          <span className="font-bold text-lg block leading-tight">MuniReport</span>
          <span className="text-xs text-slate-300">Portal de Atención y Reportes Ciudadanos</span>
        </div>

        <div className="bg-slate-50 px-5 py-3 border-b border-slate-200">
          <form onSubmit={buscarReporte} className="flex gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Consulta por folio (1052) o tu teléfono"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 bg-white text-xs text-slate-900"
              />
            </div>
            <button
              type="submit"
              className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold"
            >
              Consultar
            </button>
          </form>

          {errorBusqueda && <p className="text-xs text-red-600 font-semibold mt-1.5">{errorBusqueda}</p>}

          {resultadosTelefono.length > 1 && (
            <div className="mt-2.5 bg-white border border-slate-300 rounded-xl p-2 space-y-1.5">
              <span className="text-[11px] font-bold text-slate-600 block px-1">
                Encontramos {resultadosTelefono.length} reportes con este número:
              </span>
              {resultadosTelefono.map((rep) => (
                <button
                  key={rep.id}
                  type="button"
                  onClick={() => {
                    setFolioActivo(rep.folio);
                    setResultadosTelefono([]);
                  }}
                  className="w-full flex items-center justify-between p-2 rounded-lg hover:bg-blue-50 text-left border border-slate-100 text-xs"
                >
                  <div>
                    <strong className="font-mono text-blue-700">{rep.folio}</strong> •{' '}
                    <span className="text-slate-800 font-medium">{rep.categoria}</span>
                    <span className="block text-[11px] text-slate-500">{rep.ubicacion}</span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                </button>
              ))}
            </div>
          )}
        </div>

        <form onSubmit={enviarReporte} className="p-5 space-y-4 flex-1">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
              ¿Qué problema deseas reportar? *
            </label>
            <select
              value={categoria}
              onChange={(e) => setCategoria(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-3 text-sm text-slate-900 font-semibold"
            >
              <option>🕳️ Bache / Asfalto dañado</option>
              <option>💧 Fuga de agua potable</option>
              <option>💡 Luminaria pública apagada</option>
              <option>🗑️ Limpia pública / Contenedor lleno</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
              ¿Dónde está el problema? *
            </label>
            <input
              type="text"
              placeholder="Ej. Calle 3 entre Av. 1 y 2"
              value={ubicacion}
              onChange={(e) => setUbicacion(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 mb-2"
            />
            <button
              type="button"
              onClick={detectarGps}
              disabled={obteniendoGps}
              className="w-full py-2.5 px-3 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 font-semibold text-xs flex items-center justify-center gap-1.5 border border-blue-200 cursor-pointer"
            >
              {obteniendoGps ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" /> Obteniendo ubicación GPS real...
                </>
              ) : (
                <>
                  <MapPin className="w-4 h-4 text-red-500" />{' '}
                  {gpsCoords ? `GPS fijado (${gpsCoords})` : 'Usar mi ubicación actual (GPS)'}
                </>
              )}
            </button>
            {errorGps && <p className="text-xs text-red-600 font-medium mt-1.5">{errorGps}</p>}
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
              Cuéntanos brevemente qué pasa *
            </label>
            <textarea
              rows="2"
              placeholder="Ej. Hay un bache muy hondo frente a la tienda..."
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
              Foto del Desperfecto *
            </label>
            {!fotoPreview && !subiendoFoto && (
              <div className="border-2 border-dashed border-red-300 bg-red-50/50 rounded-2xl p-4 text-center">
                <p className="text-xs font-bold text-red-600 flex items-center justify-center gap-1 mb-2">
                  <AlertTriangle className="w-4 h-4" /> Toma o sube una foto para comprobar
                </p>
                <label className="inline-flex items-center gap-2 bg-white border border-slate-300 text-slate-800 font-bold text-xs px-4 py-2.5 rounded-xl cursor-pointer shadow-xs">
                  <Camera className="w-4 h-4" />
                  <span>Abrir cámara o galería</span>
                  <input type="file" accept="image/*" onChange={manejarSubidaFoto} className="hidden" />
                </label>
              </div>
            )}

            {subiendoFoto && (
              <div className="border border-blue-200 bg-blue-50 rounded-2xl p-3">
                <div className="flex justify-between text-xs font-semibold text-blue-800 mb-1">
                  <span>Cargando foto...</span>
                  <span>{progresoFoto}%</span>
                </div>
                <div className="w-full bg-blue-200 rounded-full h-2">
                  <div className="bg-blue-600 h-2 rounded-full" style={{ width: `${progresoFoto}%` }}></div>
                </div>
              </div>
            )}

            {fotoPreview && !subiendoFoto && (
              <div className="rounded-2xl border border-emerald-300 bg-emerald-50 p-2">
                <img src={fotoPreview} alt="Preview" className="w-full h-32 object-cover rounded-xl" />
                <div className="flex justify-between items-center mt-1.5 px-1 text-xs">
                  <span className="text-emerald-700 font-semibold">✓ Foto lista</span>
                  <button
                    type="button"
                    onClick={() => {
                      setFotoPreview(null);
                      setFotoArchivo(null);
                    }}
                    className="text-red-600 font-semibold"
                  >
                    Cambiar
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 space-y-2.5">
            <span className="text-[11px] font-bold text-slate-500 uppercase block">
              Datos de contacto (Para consultar por teléfono sin folio)
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div className="relative">
                <User className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Tu nombre (Opcional)"
                  value={nombreCiudadano}
                  onChange={(e) => setNombreCiudadano(e.target.value)}
                  className="w-full pl-8 pr-2.5 py-2 rounded-xl border border-slate-300 bg-white text-xs text-slate-900"
                />
              </div>
              <div className="relative">
                <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="tel"
                  placeholder="Teléfono (10 dígitos)"
                  value={telefonoCiudadano}
                  onChange={(e) => setTelefonoCiudadano(e.target.value)}
                  className="w-full pl-8 pr-2.5 py-2 rounded-xl border border-slate-300 bg-white text-xs text-slate-900"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={!formularioValido}
            className={`w-full py-3.5 rounded-xl font-bold text-base transition-all ${
              formularioValido
                ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-md cursor-pointer'
                : 'bg-slate-300 text-slate-500 cursor-not-allowed'
            }`}
          >
            {enviandoReporte ? 'Enviando reporte...' : 'Enviar Reporte'}
          </button>
        </form>
      </div>

      {/* Modal de Confirmación por Discrepancia de Ubicación */}
      {mostrarAlertaUbicacion && (
        <div className="fixed inset-0 bg-slate-900/75 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 space-y-4 shadow-2xl border border-slate-200">
            <div className="flex items-center gap-3 text-amber-600">
              <AlertTriangle className="w-7 h-7 shrink-0" />
              <h3 className="font-extrabold text-lg text-slate-900 leading-tight">
                Las ubicaciones no coinciden
              </h3>
            </div>

            <p className="text-xs text-slate-700 leading-relaxed">
              La dirección que escribiste no coincide con la ubicación detectada por tu GPS. Si estás reportando una falla desde otro lugar, puedes continuar sin problema.
            </p>

            <div className="bg-slate-50 rounded-2xl p-3 border border-slate-200 space-y-2 text-xs">
              <div>
                <span className="font-bold text-slate-500 uppercase block text-[10px]">
                  Dirección escrita:
                </span>
                <p className="font-semibold text-slate-900">{ubicacion}</p>
              </div>
              <div className="border-t border-slate-200 pt-2">
                <span className="font-bold text-blue-600 uppercase block text-[10px]">
                  Ubicación detectada por GPS:
                </span>
                <p className="font-semibold text-slate-900">{direccionGpsDetectada}</p>
              </div>
            </div>

            <div className="flex flex-col gap-2 pt-1">
              <button
                type="button"
                onClick={() => procesarEnvioFinal(direccionGpsDetectada)}
                className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs cursor-pointer"
              >
                Usar la ubicación del GPS y enviar
              </button>
              <button
                type="button"
                onClick={() => procesarEnvioFinal(ubicacion)}
                className="w-full py-3 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-900 font-bold text-xs cursor-pointer"
              >
                Continuar con la dirección que escribí
              </button>
              <button
                type="button"
                onClick={() => setMostrarAlertaUbicacion(false)}
                className="w-full py-2 text-slate-500 hover:text-slate-800 font-semibold text-xs cursor-pointer"
              >
                Cancelar y editar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}