"use server";

import { prisma } from "@/lib/prisma";
import { EstadoFisicoItem } from "@/generated/prisma/client";
import { obtenerSesion } from "@/lib/session";
import { revalidatePath } from "next/cache";

export async function crearItemInventario(formData: FormData) {
  const codigo = String(formData.get("codigo") ?? "").trim().toUpperCase();
  const nombre = String(formData.get("nombre") ?? "").trim();
  const categoria = String(formData.get("categoria") ?? "Carpas").trim();
  const ubicacionDeposito = String(formData.get("ubicacionDeposito") ?? "").trim() || null;
  const estadoFisico = String(formData.get("estadoFisico") ?? "OPTIMO") as EstadoFisicoItem;

  if (!codigo || !nombre) return;

  await prisma.inventarioItem.upsert({
    where: { codigo },
    update: { nombre, categoria, ubicacionDeposito, estadoFisico },
    create: { codigo, nombre, categoria, ubicacionDeposito, estadoFisico },
  });

  revalidatePath("/intendencia");
}

export async function registrarPrestamoItem(formData: FormData) {
  const itemId = String(formData.get("itemId") ?? "").trim();
  const ramaId = String(formData.get("ramaId") ?? "").trim();
  if (!itemId || !ramaId) return;

  const sesion = await obtenerSesion();
  let responsableId = sesion?.usuarioId;

  if (!responsableId) {
    const admin = await prisma.usuario.findFirst({ where: { activo: true } });
    responsableId = admin?.id;
  }

  if (!responsableId) return;

  await prisma.prestamoEquipo.create({
    data: {
      itemId,
      ramaId,
      responsableId,
    },
  });

  revalidatePath("/intendencia");
}

export async function registrarDevolucionItem(
  prestamoId: string,
  itemId: string,
  nuevoEstado: EstadoFisicoItem,
  notas?: string
) {
  await prisma.$transaction([
    prisma.prestamoEquipo.update({
      where: { id: prestamoId },
      data: {
        fechaDevolucion: new Date(),
        notasDevolucion: notas || null,
      },
    }),
    prisma.inventarioItem.update({
      where: { id: itemId },
      data: { estadoFisico: nuevoEstado },
    }),
  ]);

  revalidatePath("/intendencia");
}

export async function cambiarEstadoFisicoItem(itemId: string, estadoFisico: EstadoFisicoItem) {
  await prisma.inventarioItem.update({
    where: { id: itemId },
    data: { estadoFisico },
  });
  revalidatePath("/intendencia");
}