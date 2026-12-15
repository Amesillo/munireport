import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useMuni } from '../context/MuniContext';
import { Lock, Mail, Eye, EyeOff, ShieldAlert, AlertCircle, Loader2 } from 'lucide-react';

export default function Login() {
  const { login, usuarioActual } = useMuni();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const esAccesoInstitucional = searchParams.get('institucional') === 'true';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mostrarPassword, setMostrarPassword] = useState(false);
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);
  const [intentosFallidos, setIntentosFallidos] = useState(0);

  // Redirigir si no trae el parámetro ?institucional=true
  useEffect(() => {
    if (!esAccesoInstitucional) {
      navigate('/', { replace: true });
    }
  }, [esAccesoInstitucional, navigate]);

  // Redirigir si ya hay una sesión activa
  useEffect(() => {
    if (usuarioActual) {
      if (usuarioActual.rol === 'SUPERVISOR') {
        navigate('/supervisor', { replace: true });
      } else if (usuarioActual.rol === 'OPERADOR') {
        navigate('/operador', { replace: true });
      }
    }
  }, [usuarioActual, navigate]);

  if (!esAccesoInstitucional) return null;

  const bloqueado = intentosFallidos >= 3;

  const manejarSubmit = async (e) => {
    e.preventDefault();
    if (bloqueado || cargando) return;

    setError('');
    setCargando(true);

    const resultado = await login(email, password);
    setCargando(false);

    if (resultado.ok) {
      setIntentosFallidos(0);
      if (resultado.rol === 'SUPERVISOR') {
        navigate('/supervisor');
      } else {
        navigate('/operador');
      }
    } else {
      const nuevosIntentos = intentosFallidos + 1;
      setIntentosFallidos(nuevosIntentos);
      if (nuevosIntentos >= 3) {
        setError('Acceso bloqueado temporalmente por seguridad tras 3 intentos fallidos.');
      } else {
        setError(`${resultado.error} (Intento ${nuevosIntentos} de 3)`);
      }
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-700">
        <div className="bg-slate-800 text-white px-6 py-5 text-center border-b border-slate-700">
          <div className="w-12 h-12 bg-blue-600/20 border border-blue-500/40 rounded-2xl flex items-center justify-center mx-auto mb-2.5">
            <Lock className="w-6 h-6 text-blue-400" />
          </div>
          <h1 className="text-xl font-extrabold tracking-tight">MuniReport Institucional</h1>
          <p className="text-xs text-slate-300 mt-0.5">
            Acceso exclusivo para Supervisores y Cuadrillas Operativas
          </p>
        </div>

        <form onSubmit={manejarSubmit} className="p-6 space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-300 text-red-800 rounded-2xl p-3.5 text-xs font-semibold flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">
              Correo Institucional
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                disabled={bloqueado || cargando}
                placeholder="usuario@munireport.gob.mx"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-blue-600 disabled:bg-slate-100"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">
              Contraseña
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={mostrarPassword ? 'text' : 'password'}
                required
                disabled={bloqueado || cargando}
                placeholder="••••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-11 py-3 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-blue-600 disabled:bg-slate-100"
              />
              <button
                type="button"
                onClick={() => setMostrarPassword(!mostrarPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-800 p-1"
              >
                {mostrarPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={bloqueado || cargando}
            className={`w-full py-3.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all ${
              bloqueado || cargando
                ? 'bg-slate-300 text-slate-500 cursor-not-allowed'
                : 'bg-blue-600 hover:bg-blue-700 text-white shadow-md cursor-pointer'
            }`}
          >
            {cargando ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" /> Verificando credenciales...
              </>
            ) : bloqueado ? (
              <>
                <ShieldAlert className="w-4 h-4" /> Acceso Bloqueado
              </>
            ) : (
              'Ingresar al Sistema'
            )}
          </button>
        </form>
      </div>
    </div>
  );
}