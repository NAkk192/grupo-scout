-- CreateEnum
CREATE TYPE "RolGlobal" AS ENUM ('JEFATURA', 'DIRIGENTE', 'TESORERIA', 'INTENDENCIA', 'FAMILIA');

-- CreateEnum
CREATE TYPE "TipoRama" AS ENUM ('CASTORES', 'MANADA', 'UNIDAD_SCOUT', 'CAMINANTES', 'ROVERS');

-- CreateEnum
CREATE TYPE "TipoPequenoGrupo" AS ENUM ('COLONIA', 'SEISENA', 'PATRULLA', 'EQUIPO');

-- CreateEnum
CREATE TYPE "EstadoBeneficiario" AS ENUM ('ACTIVO', 'INACTIVO', 'PASE_PENDIENTE');

-- CreateEnum
CREATE TYPE "TipoActividad" AS ENUM ('REUNION_SABADO', 'SALIDA_DIA', 'CAMPAMENTO', 'EVENTO_GRUPO');

-- CreateEnum
CREATE TYPE "EstadoAsistencia" AS ENUM ('PRESENTE', 'AUSENTE', 'JUSTIFICADO');

-- CreateEnum
CREATE TYPE "EstadoAutorizacion" AS ENUM ('PENDIENTE', 'FIRMADA', 'VENCIDA');

-- CreateEnum
CREATE TYPE "TipoMovimientoTesoreria" AS ENUM ('CARGO_CUOTA', 'PAGO_FAMILIA', 'GASTO_GRUPO', 'INGRESO_RECAUDACION');

-- CreateEnum
CREATE TYPE "EstadoFisicoItem" AS ENUM ('OPTIMO', 'REQUIERE_REPARACION', 'EN_MANTENIMIENTO', 'BAJA');

-- CreateTable
CREATE TABLE "Usuario" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "nombreCompleto" TEXT NOT NULL,
    "telefono" TEXT,
    "rolGlobal" "RolGlobal" NOT NULL DEFAULT 'FAMILIA',
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Usuario_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Familia" (
    "id" TEXT NOT NULL,
    "apellidoPrincipal" TEXT NOT NULL,
    "direccion" TEXT,
    "porcentajeBeca" INTEGER NOT NULL DEFAULT 0,
    "notasAdministrativas" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Familia_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Tutor" (
    "id" TEXT NOT NULL,
    "familiaId" TEXT NOT NULL,
    "usuarioId" TEXT,
    "nombreCompleto" TEXT NOT NULL,
    "dni" TEXT NOT NULL,
    "parentesco" TEXT NOT NULL,
    "telefonoPrincipal" TEXT NOT NULL,
    "esContactoEmergencia" BOOLEAN NOT NULL DEFAULT true,
    "autorizadoRetiro" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "Tutor_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Rama" (
    "id" TEXT NOT NULL,
    "tipo" "TipoRama" NOT NULL,
    "nombre" TEXT NOT NULL,
    "edadMin" INTEGER NOT NULL,
    "edadMax" INTEGER NOT NULL,
    "colorHex" TEXT NOT NULL,

    CONSTRAINT "Rama_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PequenoGrupo" (
    "id" TEXT NOT NULL,
    "ramaId" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "tipo" "TipoPequenoGrupo" NOT NULL,

    CONSTRAINT "PequenoGrupo_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Beneficiario" (
    "id" TEXT NOT NULL,
    "familiaId" TEXT NOT NULL,
    "ramaId" TEXT NOT NULL,
    "pequenoGrupoId" TEXT,
    "nombre" TEXT NOT NULL,
    "apellido" TEXT NOT NULL,
    "dni" TEXT NOT NULL,
    "fechaNacimiento" TIMESTAMP(3) NOT NULL,
    "estado" "EstadoBeneficiario" NOT NULL DEFAULT 'ACTIVO',
    "autorizaImagen" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Beneficiario_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AsignacionDirigente" (
    "id" TEXT NOT NULL,
    "usuarioId" TEXT NOT NULL,
    "ramaId" TEXT NOT NULL,
    "anioCiclo" INTEGER NOT NULL,
    "cargo" TEXT NOT NULL,
    "activa" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "AsignacionDirigente_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FichaMedica" (
    "id" TEXT NOT NULL,
    "beneficiarioId" TEXT NOT NULL,
    "grupoSanguineo" TEXT,
    "alergias" TEXT,
    "dietaEspecial" TEXT,
    "medicacionHabitual" TEXT,
    "observaciones" TEXT,
    "obraSocial" TEXT,
    "nroAfiliado" TEXT,
    "urlCarnetCifrada" TEXT,
    "ultimaRevision" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FichaMedica_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AuditoriaAccesoMedico" (
    "id" TEXT NOT NULL,
    "fichaMedicaId" TEXT NOT NULL,
    "usuarioId" TEXT NOT NULL,
    "motivo" TEXT NOT NULL,
    "fechaAcceso" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AuditoriaAccesoMedico_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Autorizacion" (
    "id" TEXT NOT NULL,
    "beneficiarioId" TEXT NOT NULL,
    "actividadId" TEXT,
    "tipo" TEXT NOT NULL,
    "estado" "EstadoAutorizacion" NOT NULL DEFAULT 'PENDIENTE',
    "urlDocumento" TEXT,
    "fechaVencimiento" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Autorizacion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Actividad" (
    "id" TEXT NOT NULL,
    "ramaId" TEXT,
    "titulo" TEXT NOT NULL,
    "tipo" "TipoActividad" NOT NULL,
    "fechaInicio" TIMESTAMP(3) NOT NULL,
    "fechaFin" TIMESTAMP(3),
    "ubicacion" TEXT,
    "costoEstimado" DECIMAL(10,2),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Actividad_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "InscripcionActividad" (
    "id" TEXT NOT NULL,
    "actividadId" TEXT NOT NULL,
    "beneficiarioId" TEXT NOT NULL,
    "confirmado" BOOLEAN NOT NULL DEFAULT false,
    "notasFamilia" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "InscripcionActividad_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Asistencia" (
    "id" TEXT NOT NULL,
    "actividadId" TEXT NOT NULL,
    "beneficiarioId" TEXT NOT NULL,
    "estado" "EstadoAsistencia" NOT NULL,
    "registradoPorId" TEXT NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Asistencia_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Comunicado" (
    "id" TEXT NOT NULL,
    "ramaId" TEXT,
    "autorId" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "contenido" TEXT NOT NULL,
    "urgente" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Comunicado_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LecturaComunicado" (
    "id" TEXT NOT NULL,
    "comunicadoId" TEXT NOT NULL,
    "usuarioId" TEXT NOT NULL,
    "leidoAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LecturaComunicado_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CatalogoInsignia" (
    "id" TEXT NOT NULL,
    "ramaId" TEXT NOT NULL,
    "categoria" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "stockActual" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "CatalogoInsignia_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProgresionBeneficiario" (
    "id" TEXT NOT NULL,
    "beneficiarioId" TEXT NOT NULL,
    "insigniaId" TEXT NOT NULL,
    "fechaLogro" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "entregadaEnCerem" BOOLEAN NOT NULL DEFAULT false,
    "observaciones" TEXT,

    CONSTRAINT "ProgresionBeneficiario_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MovimientoTesoreria" (
    "id" TEXT NOT NULL,
    "familiaId" TEXT,
    "actividadId" TEXT,
    "tipo" "TipoMovimientoTesoreria" NOT NULL,
    "concepto" TEXT NOT NULL,
    "monto" DECIMAL(10,2) NOT NULL,
    "metodoPago" TEXT,
    "urlComprobante" TEXT,
    "fecha" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MovimientoTesoreria_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "InventarioItem" (
    "id" TEXT NOT NULL,
    "codigo" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "categoria" TEXT NOT NULL,
    "estadoFisico" "EstadoFisicoItem" NOT NULL DEFAULT 'OPTIMO',
    "ubicacionDeposito" TEXT,

    CONSTRAINT "InventarioItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PrestamoEquipo" (
    "id" TEXT NOT NULL,
    "itemId" TEXT NOT NULL,
    "ramaId" TEXT NOT NULL,
    "actividadId" TEXT,
    "responsableId" TEXT NOT NULL,
    "fechaRetiro" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fechaDevolucion" TIMESTAMP(3),
    "notasDevolucion" TEXT,

    CONSTRAINT "PrestamoEquipo_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Usuario_email_key" ON "Usuario"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Tutor_usuarioId_key" ON "Tutor"("usuarioId");

-- CreateIndex
CREATE UNIQUE INDEX "Tutor_dni_key" ON "Tutor"("dni");

-- CreateIndex
CREATE UNIQUE INDEX "Rama_tipo_key" ON "Rama"("tipo");

-- CreateIndex
CREATE UNIQUE INDEX "Beneficiario_dni_key" ON "Beneficiario"("dni");

-- CreateIndex
CREATE UNIQUE INDEX "AsignacionDirigente_usuarioId_ramaId_anioCiclo_key" ON "AsignacionDirigente"("usuarioId", "ramaId", "anioCiclo");

-- CreateIndex
CREATE UNIQUE INDEX "FichaMedica_beneficiarioId_key" ON "FichaMedica"("beneficiarioId");

-- CreateIndex
CREATE UNIQUE INDEX "InscripcionActividad_actividadId_beneficiarioId_key" ON "InscripcionActividad"("actividadId", "beneficiarioId");

-- CreateIndex
CREATE UNIQUE INDEX "Asistencia_actividadId_beneficiarioId_key" ON "Asistencia"("actividadId", "beneficiarioId");

-- CreateIndex
CREATE UNIQUE INDEX "LecturaComunicado_comunicadoId_usuarioId_key" ON "LecturaComunicado"("comunicadoId", "usuarioId");

-- CreateIndex
CREATE UNIQUE INDEX "ProgresionBeneficiario_beneficiarioId_insigniaId_key" ON "ProgresionBeneficiario"("beneficiarioId", "insigniaId");

-- CreateIndex
CREATE UNIQUE INDEX "InventarioItem_codigo_key" ON "InventarioItem"("codigo");

-- AddForeignKey
ALTER TABLE "Tutor" ADD CONSTRAINT "Tutor_familiaId_fkey" FOREIGN KEY ("familiaId") REFERENCES "Familia"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Tutor" ADD CONSTRAINT "Tutor_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PequenoGrupo" ADD CONSTRAINT "PequenoGrupo_ramaId_fkey" FOREIGN KEY ("ramaId") REFERENCES "Rama"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Beneficiario" ADD CONSTRAINT "Beneficiario_familiaId_fkey" FOREIGN KEY ("familiaId") REFERENCES "Familia"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Beneficiario" ADD CONSTRAINT "Beneficiario_ramaId_fkey" FOREIGN KEY ("ramaId") REFERENCES "Rama"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Beneficiario" ADD CONSTRAINT "Beneficiario_pequenoGrupoId_fkey" FOREIGN KEY ("pequenoGrupoId") REFERENCES "PequenoGrupo"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AsignacionDirigente" ADD CONSTRAINT "AsignacionDirigente_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AsignacionDirigente" ADD CONSTRAINT "AsignacionDirigente_ramaId_fkey" FOREIGN KEY ("ramaId") REFERENCES "Rama"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FichaMedica" ADD CONSTRAINT "FichaMedica_beneficiarioId_fkey" FOREIGN KEY ("beneficiarioId") REFERENCES "Beneficiario"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AuditoriaAccesoMedico" ADD CONSTRAINT "AuditoriaAccesoMedico_fichaMedicaId_fkey" FOREIGN KEY ("fichaMedicaId") REFERENCES "FichaMedica"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AuditoriaAccesoMedico" ADD CONSTRAINT "AuditoriaAccesoMedico_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Autorizacion" ADD CONSTRAINT "Autorizacion_beneficiarioId_fkey" FOREIGN KEY ("beneficiarioId") REFERENCES "Beneficiario"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Autorizacion" ADD CONSTRAINT "Autorizacion_actividadId_fkey" FOREIGN KEY ("actividadId") REFERENCES "Actividad"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Actividad" ADD CONSTRAINT "Actividad_ramaId_fkey" FOREIGN KEY ("ramaId") REFERENCES "Rama"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InscripcionActividad" ADD CONSTRAINT "InscripcionActividad_actividadId_fkey" FOREIGN KEY ("actividadId") REFERENCES "Actividad"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InscripcionActividad" ADD CONSTRAINT "InscripcionActividad_beneficiarioId_fkey" FOREIGN KEY ("beneficiarioId") REFERENCES "Beneficiario"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Asistencia" ADD CONSTRAINT "Asistencia_actividadId_fkey" FOREIGN KEY ("actividadId") REFERENCES "Actividad"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Asistencia" ADD CONSTRAINT "Asistencia_beneficiarioId_fkey" FOREIGN KEY ("beneficiarioId") REFERENCES "Beneficiario"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Asistencia" ADD CONSTRAINT "Asistencia_registradoPorId_fkey" FOREIGN KEY ("registradoPorId") REFERENCES "Usuario"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Comunicado" ADD CONSTRAINT "Comunicado_ramaId_fkey" FOREIGN KEY ("ramaId") REFERENCES "Rama"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Comunicado" ADD CONSTRAINT "Comunicado_autorId_fkey" FOREIGN KEY ("autorId") REFERENCES "Usuario"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LecturaComunicado" ADD CONSTRAINT "LecturaComunicado_comunicadoId_fkey" FOREIGN KEY ("comunicadoId") REFERENCES "Comunicado"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LecturaComunicado" ADD CONSTRAINT "LecturaComunicado_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CatalogoInsignia" ADD CONSTRAINT "CatalogoInsignia_ramaId_fkey" FOREIGN KEY ("ramaId") REFERENCES "Rama"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProgresionBeneficiario" ADD CONSTRAINT "ProgresionBeneficiario_beneficiarioId_fkey" FOREIGN KEY ("beneficiarioId") REFERENCES "Beneficiario"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProgresionBeneficiario" ADD CONSTRAINT "ProgresionBeneficiario_insigniaId_fkey" FOREIGN KEY ("insigniaId") REFERENCES "CatalogoInsignia"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MovimientoTesoreria" ADD CONSTRAINT "MovimientoTesoreria_familiaId_fkey" FOREIGN KEY ("familiaId") REFERENCES "Familia"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MovimientoTesoreria" ADD CONSTRAINT "MovimientoTesoreria_actividadId_fkey" FOREIGN KEY ("actividadId") REFERENCES "Actividad"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PrestamoEquipo" ADD CONSTRAINT "PrestamoEquipo_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "InventarioItem"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PrestamoEquipo" ADD CONSTRAINT "PrestamoEquipo_ramaId_fkey" FOREIGN KEY ("ramaId") REFERENCES "Rama"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PrestamoEquipo" ADD CONSTRAINT "PrestamoEquipo_actividadId_fkey" FOREIGN KEY ("actividadId") REFERENCES "Actividad"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PrestamoEquipo" ADD CONSTRAINT "PrestamoEquipo_responsableId_fkey" FOREIGN KEY ("responsableId") REFERENCES "Usuario"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
