"use server";

import { prisma } from "@/lib/prisma";
import { EstadoAsistencia, TipoActividad } from "@/generated/prisma/client";
import { revalidatePath } from "next/cache";

export async function crearActividadRama(formData: FormData) {
  const titulo = String(formData.get("titulo") ?? "").trim();
  const ramaId = String(formData.get("ramaId") ?? "").trim();
  const tipo = (String(formData.get("tipo") ?? "REUNION_SABADO") as TipoActividad);
  const fechaStr = String(formData.get("fecha") ?? "");
  const ubicacion = String(formData.get("ubicacion") ?? "").trim() || null;

  if (!titulo || !ramaId || !fechaStr) return;

  await prisma.actividad.create({
    data: {
      titulo,
      ramaId,
      tipo,
      fechaInicio: new Date(`${fechaStr}T14:00:00Z`),
      ubicacion,
    },
  });

  revalidatePath("/rama");
}

export async function marcarAsistencia(
  actividadId: string,
  beneficiarioId: string,
  estado: EstadoAsistencia
) {
  // Obtenemos el usuario de Jefatura/Dirigente activo para auditar quién tomó lista
  const usuarioRegistrador = await prisma.usuario.findFirst({
    where: { activo: true },
  });

  if (!usuarioRegistrador) {
    throw new Error("No hay un usuario responsable activo en la base de datos.");
  }

  await prisma.asistencia.upsert({
    where: {
      actividadId_beneficiarioId: {
        actividadId,
        beneficiarioId,
      },
    },
    update: {
      estado,
      registradoPorId: usuarioRegistrador.id,
    },
    create: {
      actividadId,
      beneficiarioId,
      estado,
      registradoPorId: usuarioRegistrador.id,
    },
  });

  revalidatePath("/rama");
}