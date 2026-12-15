const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('Iniciando carga de datos sintéticos en MuniReport...');

  const passSuper = await bcrypt.hash('Super2026*', 10);
  const passNorte = await bcrypt.hash('Norte2026*', 10);
  const passSur = await bcrypt.hash('Sur2026*', 10);

  // 1. Usuarios Institucionales
  const supervisor = await prisma.usuario.upsert({
    where: { email: 'supervisor@munireport.gob.mx' },
    update: {},
    create: {
      nombreCompleto: 'Ing. Roberto Soto',
      email: 'supervisor@munireport.gob.mx',
      passwordHash: passSuper,
      rol: 'SUPERVISOR',
    },
  });

  await prisma.usuario.upsert({
    where: { email: 'admin@munireport.gob.mx' },
    update: {},
    create: {
      nombreCompleto: 'Administración General',
      email: 'admin@munireport.gob.mx',
      passwordHash: passSuper,
      rol: 'SUPERVISOR',
    },
  });

  const cuadrillaNorte = await prisma.usuario.upsert({
    where: { email: 'norte@munireport.gob.mx' },
    update: {},
    create: {
      nombreCompleto: 'Cuadrilla Norte',
      email: 'norte@munireport.gob.mx',
      passwordHash: passNorte,
      rol: 'OPERADOR',
      cuadrillaNombre: 'Cuadrilla Norte',
    },
  });

  const cuadrillaSur = await prisma.usuario.upsert({
    where: { email: 'sur@munireport.gob.mx' },
    update: {},
    create: {
      nombreCompleto: 'Cuadrilla Sur',
      email: 'sur@munireport.gob.mx',
      passwordHash: passSur,
      rol: 'OPERADOR',
      cuadrillaNombre: 'Cuadrilla Sur',
    },
  });

  // 2. Categorías
  const categoriasData = [
    { nombre: '🕳️ Bache / Asfalto dañado', icono: 'bache' },
    { nombre: '💧 Fuga de agua potable', icono: 'agua' },
    { nombre: '💡 Luminaria pública apagada', icono: 'luz' },
    { nombre: '🗑️ Limpia pública / Contenedor lleno', icono: 'basura' },
  ];

  const cats = {};
  for (const c of categoriasData) {
    const creada = await prisma.categoria.upsert({
      where: { nombre: c.nombre },
      update: {},
      create: c,
    });
    cats[c.icono] = creada.id;
  }

  // 3. Reportes Sintéticos (#INC-1040 al #INC-1055)
  const reportesSinteticos = [
    {
      folio: '#INC-1040',
      categoriaId: cats.bache,
      ubicacion: 'Av. Miguel Hidalgo #412, Centro',
      descripcion: 'Bache profundo en carril derecho frente a farmacia.',
      nombreCiudadano: 'Carlos Mendoza',
      telefonoContacto: '2721045588',
      prioridad: 'ALTA',
      estatus: 'Atendido',
      operadorId: cuadrillaNorte.id,
      infoSupervisor: 'Aplicar mezcla asfáltica en caliente y compactar.',
      fechaAsignacion: new Date(Date.now() - 86400000 * 2),
      avances: [
        { mensaje: 'Cuadrilla en camino al punto del reporte.' },
        { mensaje: 'Personal en sitio iniciando limpieza y bacheo.' },
        { mensaje: 'Trabajo concluido: Carpeta asfáltica nivelada y compactada.' },
      ],
      cierre: {
        notasTecnicas: 'Se rellenó oquedad de 1.2m x 0.8m con mezcla asfáltica.',
        fotoEvidenciaUrl: 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=600',
      },
    },
    {
      folio: '#INC-1041',
      categoriaId: cats.agua,
      ubicacion: 'Calle Morelos esq. Calle 7, Col. Centro',
      descripcion: 'Fuga de agua limpia brotando de toma domiciliaria rota.',
      nombreCiudadano: 'María Elena Ruiz',
      telefonoContacto: '2721189932',
      prioridad: 'ALTA',
      estatus: 'En proceso',
      operadorId: cuadrillaNorte.id,
      infoSupervisor: 'Llevar abrazadera de 1/2 pulgada y llave de banqueta.',
      fechaAsignacion: new Date(Date.now() - 3600000 * 3),
      avances: [
        { mensaje: 'Cuadrilla en camino al punto del reporte.' },
        { mensaje: 'Personal en sitio iniciando excavación para descubrir tubería.' },
      ],
    },
    {
      folio: '#INC-1042',
      categoriaId: cats.luz,
      ubicacion: 'Parque Alameda Central, Andador Sur',
      descripcion: 'Tres luminarias LED parpadeando y una totalmente apagada.',
      nombreCiudadano: 'Jorge Luis Ortega',
      telefonoContacto: '2721456710',
      prioridad: 'MEDIA',
      estatus: 'Asignado',
      operadorId: cuadrillaSur.id,
      infoSupervisor: 'Revisar fotocelda y pastilla térmica del circuito sur.',
      fechaAsignacion: new Date(Date.now() - 3600000),
      avances: [],
    },
    {
      folio: '#INC-1043',
      categoriaId: cats.basura,
      ubicacion: 'Blvd. Nicolás Bravo esq. Calle 12',
      descripcion: 'Contenedor desbordado con bolsas acumuladas en banqueta.',
      nombreCiudadano: 'Reporte Anónimo',
      telefonoContacto: '2721902211',
      prioridad: 'MEDIA',
      estatus: 'Pendiente',
      avances: [],
    },
    {
      folio: '#INC-1044',
      categoriaId: cats.bache,
      ubicacion: 'Calle Francisco I. Madero #210',
      descripcion: 'Hundimiento de adoquín por paso de transporte pesado.',
      nombreCiudadano: 'Ana Sofía Gómez',
      telefonoContacto: '2721334455',
      prioridad: 'ALTA',
      estatus: 'Pendiente',
      avances: [],
    },
    {
      folio: '#INC-1045',
      categoriaId: cats.agua,
      ubicacion: 'Av. Juárez #89, Barrio San José',
      descripcion: 'Registro sin tapa y filtración constante de agua.',
      nombreCiudadano: 'Pedro Vargas',
      telefonoContacto: '2721678890',
      prioridad: 'ALTA',
      estatus: 'Atendido',
      operadorId: cuadrillaSur.id,
      infoSupervisor: 'Colocar tapa de hierro dúctil nueva.',
      fechaAsignacion: new Date(Date.now() - 86400000),
      avances: [
        { mensaje: 'Personal en sitio iniciando evaluación y reparación.' },
        { mensaje: 'Trabajo concluido: Fuga sellada y registro asegurado.' },
      ],
      cierre: {
        notasTecnicas: 'Cambio de empaque en válvula de paso y colocación de tapa.',
        fotoEvidenciaUrl: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=600',
      },
    },
    {
      folio: '#INC-1046',
      categoriaId: cats.luz,
      ubicacion: 'Calle 4 entre Av. 1 y Av. 3',
      descripcion: 'Poste de alumbrado sin energía desde ayer por la noche.',
      nombreCiudadano: 'Lucía Fernández',
      telefonoContacto: '2721223344',
      prioridad: 'BAJA',
      estatus: 'Pendiente',
      avances: [],
    },
    {
      folio: '#INC-1047',
      categoriaId: cats.bache,
      ubicacion: 'Calzada de Guadalupe frente a escuela primaria',
      descripcion: 'Bache ancho peligroso para cruce peatonal y vehículos.',
      nombreCiudadano: 'Roberto Díaz',
      telefonoContacto: '2721778899',
      prioridad: 'ALTA',
      estatus: 'Asignado',
      operadorId: cuadrillaNorte.id,
      infoSupervisor: 'Atender prioritariamente antes de la hora de salida escolar.',
      fechaAsignacion: new Date(Date.now() - 1800000),
      avances: [],
    },
    {
      folio: '#INC-1048',
      categoriaId: cats.basura,
      ubicacion: 'Mercado Municipal, Acceso Poniente',
      descripcion: 'Acumulación de residuos orgánicos tras jornada matutina.',
      nombreCiudadano: 'Locatarios Zona B',
      telefonoContacto: '2721556677',
      prioridad: 'ALTA',
      estatus: 'En proceso',
      operadorId: cuadrillaSur.id,
      infoSupervisor: 'Coordinar camión recolector y lavado con agua a presión.',
      fechaAsignacion: new Date(Date.now() - 5400000),
      avances: [
        { mensaje: 'Cuadrilla en camino con unidad recolectora.' },
        { mensaje: 'Iniciando recolección y limpieza de banqueta.' },
      ],
    },
    {
      folio: '#INC-1049',
      categoriaId: cats.agua,
      ubicacion: 'Calle 9 Sur #145, Col. Obrera',
      descripcion: 'Baja presión y goteo en válvula general de la esquina.',
      nombreCiudadano: 'Fernanda Castillo',
      telefonoContacto: '2721889900',
      prioridad: 'MEDIA',
      estatus: 'Pendiente',
      avances: [],
    },
    {
      folio: '#INC-1050',
      categoriaId: cats.luz,
      ubicacion: 'Puente Peatonal Carretera Federal',
      descripcion: 'Reflector superior fundido, poca visibilidad nocturna.',
      nombreCiudadano: 'Miguel Ángel Torres',
      telefonoContacto: '2721990011',
      prioridad: 'ALTA',
      estatus: 'Pendiente',
      avances: [],
    },
    {
      folio: '#INC-1051',
      categoriaId: cats.bache,
      ubicacion: 'Av. 5 de Mayo esq. Calle 2',
      descripcion: 'Zanja abierta tras obra previa sin reencarpetar.',
      nombreCiudadano: 'Patricia Morales',
      telefonoContacto: '2721443322',
      prioridad: 'MEDIA',
      estatus: 'Atendido',
      operadorId: cuadrillaNorte.id,
      infoSupervisor: 'Nivelar con grava y sello asfáltico.',
      fechaAsignacion: new Date(Date.now() - 86400000 * 3),
      avances: [
        { mensaje: 'Trabajo concluido: Zanja cerrada y señalización retirada.' },
      ],
      cierre: {
        notasTecnicas: 'Relleno compactado y aplicación de carpeta asfáltica.',
        fotoEvidenciaUrl: 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=600',
      },
    },
    {
      folio: '#INC-1052',
      categoriaId: cats.agua,
      ubicacion: 'Av. Hidalgo esq. Calle 5',
      descripcion: 'Fuga constante de agua potable saliendo de una fractura en el pavimento.',
      nombreCiudadano: 'Vecino Centro',
      telefonoContacto: '2721004589',
      prioridad: 'ALTA',
      estatus: 'Pendiente',
      avances: [],
    },
  ];

  for (const r of reportesSinteticos) {
    const existe = await prisma.reporte.findUnique({ where: { folio: r.folio } });
    if (!existe) {
      await prisma.reporte.create({
        data: {
          folio: r.folio,
          categoriaId: r.categoriaId,
          ubicacion: r.ubicacion,
          descripcion: r.descripcion,
          nombreCiudadano: r.nombreCiudadano,
          telefonoContacto: r.telefonoContacto,
          prioridad: r.prioridad,
          estatus: r.estatus,
          infoSupervisor: r.infoSupervisor || null,
          fechaAsignacion: r.fechaAsignacion || null,
          operadorId: r.operadorId || null,
          avances: {
            create: r.avances,
          },
          ...(r.cierre
            ? {
                bitacora: {
                  create: {
                    operadorId: r.operadorId,
                    notasTecnicas: r.cierre.notasTecnicas,
                    fotoEvidenciaUrl: r.cierre.fotoEvidenciaUrl,
                  },
                },
              }
            : {}),
        },
      });
    }
  }

  console.log('¡Seed completado! Usuarios y 13 reportes sintéticos cargados en SQLite.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });