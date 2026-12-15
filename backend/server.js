const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();
const app = express();
const PORT = process.env.PORT || 4000;
const JWT_SECRET = process.env.JWT_SECRET || 'munireport_secret_key_2026';

// Crear carpeta uploads si no existe
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

app.use(cors());
app.use(express.json());
// Servir imágenes subidas como archivos estáticos
app.use('/uploads', express.static(uploadsDir));

// Configuración de Multer para guardar evidencias fotográficas
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});
const upload = multer({ storage });

// Middleware de autenticación JWT
function verificarToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Acceso denegado. Token requerido.' });

  jwt.verify(token, JWT_SECRET, (err, usuario) => {
    if (err) return res.status(403).json({ error: 'Token inválido o expirado.' });
    req.usuario = usuario;
    next();
  });
}

// Helper para formatear un reporte de Prisma al formato exacto que espera el Frontend
function formatearReporte(r, baseUrl) {
  const formatearHora = (fecha) =>
    fecha
      ? new Date(fecha).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })
      : null;

  const resolverUrlImagen = (url) => {
    if (!url) return null;
    if (url.startsWith('http')) return url;
    return `${baseUrl}${url}`;
  };

  return {
    id: r.id,
    folio: r.folio,
    nombreCiudadano: r.nombreCiudadano || 'Reporte Anónimo',
    telefonoCiudadano: r.telefonoContacto || 'No proporcionado',
    categoria: r.categoria ? r.categoria.nombre : 'Incidencia General',
    ubicacion: r.ubicacion,
    descripcion: r.descripcion,
    prioridad: r.prioridad,
    estatus: r.estatus,
    cuadrilla: r.operador ? r.operador.cuadrillaNombre || r.operador.nombreCompleto : null,
    horaCreacion: formatearHora(r.fechaCreacion),
    horaAsignacion: formatearHora(r.fechaAsignacion),
    infoSupervisor: r.infoSupervisor || '',
    avancesCuadrilla: (r.avances || []).map((av) => ({
      hora: formatearHora(av.fechaHora),
      mensaje: av.mensaje,
    })),
    fotoIncidencia: resolverUrlImagen(r.fotoIncidenciaUrl),
    fotoCierre: r.bitacora ? resolverUrlImagen(r.bitacora.fotoEvidenciaUrl) : null,
  };
}

// ==========================================
// 1. AUTENTICACIÓN INSTITUCIONAL (RBAC)
// ==========================================
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const usuario = await prisma.usuario.findUnique({
      where: { email: (email || '').trim().toLowerCase() },
    });

    if (!usuario || !(await bcrypt.compare(password || '', usuario.passwordHash))) {
      return res.status(401).json({ error: 'Usuario o contraseña incorrectos.' });
    }

    const payload = {
      id: usuario.id,
      nombre: usuario.cuadrillaNombre || usuario.nombreCompleto,
      email: usuario.email,
      rol: usuario.rol,
    };

    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '12h' });
    res.json({ ok: true, token, usuario: payload });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error interno al iniciar sesión.' });
  }
});

// ==========================================
// 2. ENDPOINTS PÚBLICOS (CIUDADANO)
// ==========================================

// Listar todos los reportes (para sincronización general y buscador)
app.get('/api/reportes', async (req, res) => {
  try {
    const baseUrl = `${req.protocol}://${req.get('host')}`;
    const lista = await prisma.reporte.findMany({
      include: {
        categoria: true,
        operador: true,
        avances: { orderBy: { fechaHora: 'asc' } },
        bitacora: true,
      },
      orderBy: { id: 'desc' },
    });
    res.json(lista.map((r) => formatearReporte(r, baseUrl)));
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al obtener los reportes.' });
  }
});

// Crear nuevo reporte ciudadano con foto real (Multipart FormData)
app.post('/api/reportes', upload.single('fotoIncidencia'), async (req, res) => {
  try {
    const baseUrl = `${req.protocol}://${req.get('host')}`;
    const { nombreCiudadano, telefonoCiudadano, categoria, ubicacion, descripcion } = req.body;

    // Buscar o crear categoría
    let catRecord = await prisma.categoria.findFirst({
      where: { nombre: categoria },
    });
    if (!catRecord) {
      catRecord = await prisma.categoria.create({
        data: { nombre: categoria || 'Incidencia Urbana', icono: 'general' },
      });
    }

    // Calcular siguiente folio (#INC-XXXX)
    const ultimo = await prisma.reporte.findFirst({ orderBy: { id: 'desc' } });
    const siguienteNumero = ultimo ? 1000 + ultimo.id + 1 : 1053;
    const folio = `#INC-${siguienteNumero}`;

    const fotoUrl = req.file ? `/uploads/${req.file.filename}` : null;

    const creado = await prisma.reporte.create({
      data: {
        folio,
        categoriaId: catRecord.id,
        ubicacion,
        descripcion,
        nombreCiudadano: (nombreCiudadano || '').trim() || 'Reporte Anónimo',
        telefonoContacto: (telefonoCiudadano || '').trim() || null,
        fotoIncidenciaUrl: fotoUrl,
      },
      include: {
        categoria: true,
        operador: true,
        avances: true,
        bitacora: true,
      },
    });

    res.status(201).json(formatearReporte(creado, baseUrl));
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al registrar el reporte ciudadano.' });
  }
});

// ==========================================
// 3. ENDPOINTS SUPERVISOR (PROTEGIDOS)
// ==========================================
app.patch('/api/supervisor/asignar/:id', verificarToken, async (req, res) => {
  try {
    if (req.usuario.rol !== 'SUPERVISOR') {
      return res.status(403).json({ error: 'Acceso exclusivo para supervisores.' });
    }

    const baseUrl = `${req.protocol}://${req.get('host')}`;
    const reporteId = parseInt(req.params.id, 10);
    const { cuadrilla, prioridad, infoSupervisor } = req.body;

    // Buscar usuario operador correspondiente a la cuadrilla seleccionada
    const operador = await prisma.usuario.findFirst({
      where: {
        rol: 'OPERADOR',
        OR: [{ cuadrillaNombre: cuadrilla }, { nombreCompleto: cuadrilla }],
      },
    });

    const actualizado = await prisma.reporte.update({
      where: { id: reporteId },
      data: {
        operadorId: operador ? operador.id : null,
        prioridad: prioridad || 'MEDIA',
        estatus: 'Asignado',
        fechaAsignacion: new Date(),
        infoSupervisor: (infoSupervisor || '').trim(),
      },
      include: {
        categoria: true,
        operador: true,
        avances: { orderBy: { fechaHora: 'asc' } },
        bitacora: true,
      },
    });

    res.json(formatearReporte(actualizado, baseUrl));
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al asignar la cuadrilla.' });
  }
});

// ==========================================
// 4. ENDPOINTS OPERADOR / CUADRILLA (PROTEGIDOS)
// ==========================================
app.post('/api/operador/avance/:id', verificarToken, async (req, res) => {
  try {
    if (req.usuario.rol !== 'OPERADOR') {
      return res.status(403).json({ error: 'Acceso exclusivo para operadores.' });
    }

    const baseUrl = `${req.protocol}://${req.get('host')}`;
    const reporteId = parseInt(req.params.id, 10);
    const { mensaje } = req.body;

    await prisma.avanceCuadrilla.create({
      data: {
        reporteId,
        mensaje: mensaje.trim(),
      },
    });

    const actualizado = await prisma.reporte.update({
      where: { id: reporteId },
      data: { estatus: 'En proceso' },
      include: {
        categoria: true,
        operador: true,
        avances: { orderBy: { fechaHora: 'asc' } },
        bitacora: true,
      },
    });

    res.json(formatearReporte(actualizado, baseUrl));
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al registrar el avance.' });
  }
});

app.post('/api/operador/cerrar/:id', verificarToken, upload.single('fotoCierre'), async (req, res) => {
  try {
    if (req.usuario.rol !== 'OPERADOR') {
      return res.status(403).json({ error: 'Acceso exclusivo para operadores.' });
    }

    const baseUrl = `${req.protocol}://${req.get('host')}`;
    const reporteId = parseInt(req.params.id, 10);
    const { notasCierre } = req.body;

    if (!req.file) {
      return res.status(400).json({ error: 'La fotografía de cierre es obligatoria.' });
    }

    const fotoUrl = `/uploads/${req.file.filename}`;

    await prisma.bitacoraResolucion.upsert({
      where: { reporteId },
      update: {
        operadorId: req.usuario.id,
        notasTecnicas: notasCierre.trim(),
        fotoEvidenciaUrl: fotoUrl,
      },
      create: {
        reporteId,
        operadorId: req.usuario.id,
        notasTecnicas: notasCierre.trim(),
        fotoEvidenciaUrl: fotoUrl,
      },
    });

    await prisma.avanceCuadrilla.create({
      data: {
        reporteId,
        mensaje: `Trabajo concluido: ${notasCierre.trim()}`,
      },
    });

    const actualizado = await prisma.reporte.update({
      where: { id: reporteId },
      data: { estatus: 'Atendido' },
      include: {
        categoria: true,
        operador: true,
        avances: { orderBy: { fechaHora: 'asc' } },
        bitacora: true,
      },
    });

    res.json(formatearReporte(actualizado, baseUrl));
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al cerrar la orden de trabajo.' });
  }
});

app.listen(PORT, () => {
  console.log(`Servidor MuniReport API corriendo en http://localhost:${PORT}`);
});