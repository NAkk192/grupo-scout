"use server";

import { prisma } from "@/lib/prisma";
import { TipoActividad } from "@/generated/prisma/client";
import { obtenerSesion } from "@/lib/session";
import { revalidatePath } from "next/cache";

export async function crearCampamento(formData: FormData) {
  const titulo = String(formData.get("titulo") ?? "").trim();
  const ramaId = String(formData.get("ramaId") ?? "").trim() || null; // vacío = todo el grupo
  const fechaInicioStr = String(formData.get("fechaInicio") ?? "");
  const fechaFinStr = String(formData.get("fechaFin") ?? "");
  const ubicacion = String(formData.get("ubicacion") ?? "").trim() || null;
  const costoRaw = String(formData.get("costoEstimado") ?? "").trim();
  const costoEstimado = costoRaw ? Number(costoRaw) : null;

  if (!titulo || !fechaInicioStr) return;

  await prisma.actividad.create({
    data: {
      titulo,
      ramaId,
      tipo: TipoActividad.CAMPAMENTO,
      fechaInicio: new Date(`${fechaInicioStr}T09:00:00Z`),
      fechaFin: fechaFinStr ? new Date(`${fechaFinStr}T18:00:00Z`) : null,
      ubicacion,
      costoEstimado: costoEstimado && !Number.isNaN(costoEstimado) ? costoEstimado : null,
    },
  });

  revalidatePath("/campamentos");
}

export async function alternarInscripcionCampamento(
  actividadId: string,
  beneficiarioId: string,
  confirmado: boolean
) {
  await prisma.inscripcionActividad.upsert({
    where: {
      actividadId_beneficiarioId: {
        actividadId,
        beneficiarioId,
      },
    },
    update: { confirmado },
    create: {
      actividadId,
      beneficiarioId,
      confirmado,
    },
  });

  revalidatePath("/campamentos");
  revalidatePath("/familia");
}

export async function publicarComunicado(formData: FormData) {
  const titulo = String(formData.get("titulo") ?? "").trim();
  const contenido = String(formData.get("contenido") ?? "").trim();
  const ramaId = String(formData.get("ramaId") ?? "").trim() || null;
  const urgente = formData.get("urgente") === "on";

  if (!titulo || !contenido) return;

  const sesion = await obtenerSesion();
  let autorId = sesion?.usuarioId;

  if (!autorId) {
    const admin = await prisma.usuario.findFirst({ where: { activo: true } });
    autorId = admin?.id;
  }

  if (!autorId) return;

  await prisma.comunicado.create({
    data: {
      titulo,
      contenido,
      ramaId,
      urgente,
      autorId,
    },
  });

  revalidatePath("/campamentos");
  revalidatePath("/familia");
}