import { Link } from 'react-router-dom';
import { Smartphone, Monitor, HardHat, ShieldCheck } from 'lucide-react';

export default function HomeSelector() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-slate-900 text-white">
      <div className="max-w-3xl w-full text-center mb-10">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-600/20 text-blue-400 text-sm font-medium mb-4 border border-blue-500/30">
          <ShieldCheck className="w-4 h-4" />
          <span>Prototipo Funcional • Control de Acceso por Roles</span>
        </div>
        <h1 className="text-4xl font-bold tracking-tight mb-3">MuniReport</h1>
        <p className="text-slate-400 text-lg">
          Sistema Municipal de Gestión y Seguimiento de Incidencias Urbanas. 
          Selecciona un perfil operativo para interactuar con su interfaz dedicada:
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl w-full">
        {/* Rol 1: Ciudadano */}
        <Link
          to="/ciudadano"
          className="group bg-slate-800 hover:bg-slate-800/80 border border-slate-700 hover:border-blue-500 rounded-2xl p-6 transition-all flex flex-col items-center text-center shadow-lg"
        >
          <div className="w-14 h-14 rounded-xl bg-blue-600/20 text-blue-400 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
            <Smartphone className="w-7 h-7" />
          </div>
          <h2 className="text-xl font-semibold mb-2">Ciudadano</h2>
          <p className="text-sm text-slate-400 mb-4">
            Vista móvil en vía pública para levantar reportes con GPS y foto obligatoria.
          </p>
          <span className="mt-auto text-sm font-medium text-blue-400 group-hover:underline">
            Abrir vista móvil →
          </span>
        </Link>

        {/* Rol 2: Supervisor */}
        <Link
          to="/supervisor"
          className="group bg-slate-800 hover:bg-slate-800/80 border border-slate-700 hover:border-emerald-500 rounded-2xl p-6 transition-all flex flex-col items-center text-center shadow-lg"
        >
          <div className="w-14 h-14 rounded-xl bg-emerald-600/20 text-emerald-400 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
            <Monitor className="w-7 h-7" />
          </div>
          <h2 className="text-xl font-semibold mb-2">Supervisor de Área</h2>
          <p className="text-sm text-slate-400 mb-4">
            Panel de escritorio para filtrar incidencias, priorizar y asignar cuadrillas.
          </p>
          <span className="mt-auto text-sm font-medium text-emerald-400 group-hover:underline">
            Abrir panel web →
          </span>
        </Link>

        {/* Rol 3: Operador */}
        <Link
          to="/operador"
          className="group bg-slate-800 hover:bg-slate-800/80 border border-slate-700 hover:border-orange-500 rounded-2xl p-6 transition-all flex flex-col items-center text-center shadow-lg"
        >
          <div className="w-14 h-14 rounded-xl bg-orange-600/20 text-orange-400 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
            <HardHat className="w-7 h-7" />
          </div>
          <h2 className="text-xl font-semibold mb-2">Operador de Campo</h2>
          <p className="text-sm text-slate-400 mb-4">
            Interfaz táctil de alto contraste para cuadrillas y cierre de obra con foto.
          </p>
          <span className="mt-auto text-sm font-medium text-orange-400 group-hover:underline">
            Abrir orden táctil →
          </span>
        </Link>
      </div>
    </div>
  );
}