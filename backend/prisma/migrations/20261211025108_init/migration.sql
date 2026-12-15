-- CreateTable
CREATE TABLE "Usuario" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nombreCompleto" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "rol" TEXT NOT NULL,
    "cuadrillaNombre" TEXT,
    "creadoEn" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "Categoria" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nombre" TEXT NOT NULL,
    "icono" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "Reporte" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "folio" TEXT NOT NULL,
    "categoriaId" INTEGER NOT NULL,
    "ubicacion" TEXT NOT NULL,
    "descripcion" TEXT NOT NULL,
    "nombreCiudadano" TEXT,
    "telefonoContacto" TEXT,
    "prioridad" TEXT NOT NULL DEFAULT 'MEDIA',
    "estatus" TEXT NOT NULL DEFAULT 'Pendiente',
    "fotoIncidenciaUrl" TEXT,
    "infoSupervisor" TEXT,
    "fechaCreacion" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fechaAsignacion" DATETIME,
    "operadorId" INTEGER,
    CONSTRAINT "Reporte_operadorId_fkey" FOREIGN KEY ("operadorId") REFERENCES "Usuario" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Reporte_categoriaId_fkey" FOREIGN KEY ("categoriaId") REFERENCES "Categoria" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "AvanceCuadrilla" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "reporteId" INTEGER NOT NULL,
    "mensaje" TEXT NOT NULL,
    "fechaHora" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "AvanceCuadrilla_reporteId_fkey" FOREIGN KEY ("reporteId") REFERENCES "Reporte" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "BitacoraResolucion" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "reporteId" INTEGER NOT NULL,
    "operadorId" INTEGER NOT NULL,
    "notasTecnicas" TEXT NOT NULL,
    "fotoEvidenciaUrl" TEXT NOT NULL,
    "fechaCierre" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "BitacoraResolucion_reporteId_fkey" FOREIGN KEY ("reporteId") REFERENCES "Reporte" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "BitacoraResolucion_operadorId_fkey" FOREIGN KEY ("operadorId") REFERENCES "Usuario" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "Usuario_email_key" ON "Usuario"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Categoria_nombre_key" ON "Categoria"("nombre");

-- CreateIndex
CREATE UNIQUE INDEX "Reporte_folio_key" ON "Reporte"("folio");

-- CreateIndex
CREATE UNIQUE INDEX "BitacoraResolucion_reporteId_key" ON "BitacoraResolucion"("reporteId");
