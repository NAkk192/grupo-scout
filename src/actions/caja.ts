"use server";

import { prisma } from "@/lib/prisma";
import {
  TipoEventoRecaudacion,
  TipoMovimientoCaja,
} from "@/generated/prisma/client";
import { obtenerSesion } from "@/lib/session";
import { revalidatePath } from "next/cache";

export async function crearEventoRecaudacion(formData: FormData) {
  const titulo = String(formData.get("titulo") ?? "").trim();
  const tipo = String(
    formData.get("tipo") ?? "OTRO"
  ) as TipoEventoRecaudacion;
  const fechaStr = String(formData.get("fecha") ?? "").trim();
  const metaRaw = String(formData.get("metaMonto") ?? "").trim();
  const descripcion = String(formData.get("descripcion") ?? "").trim() || null;

  if (!titulo) return;

  const metaMonto =
    metaRaw && !Number.isNaN(Number(metaRaw)) ? Number(metaRaw) : null;

  await prisma.eventoRecaudacion.create({
    data: {
      titulo,
      tipo,
      fecha: fechaStr ? new Date(`${fechaStr}T12:00:00Z`) : new Date(),
      metaMonto,
      descripcion,
    },
  });

  revalidatePath("/tesoreria/caja");
  revalidatePath("/tesoreria");
}

export async function alternarEstadoEvento(eventoId: string, cerrado: boolean) {
  await prisma.eventoRecaudacion.update({
    where: { id: eventoId },
    data: { cerrado },
  });

  revalidatePath("/tesoreria/caja");
}

export async function registrarMovimientoCaja(formData: FormData) {
  const tipo = String(formData.get("tipo") ?? "INGRESO") as TipoMovimientoCaja;
  const categoria = String(formData.get("categoria") ?? "General").trim();
  const concepto = String(formData.get("concepto") ?? "").trim();
  const montoRaw = String(formData.get("monto") ?? "").trim();
  const monto = Number(montoRaw);
  const metodoPago = String(formData.get("metodoPago") ?? "").trim() || null;
  const comprobanteRef =
    String(formData.get("comprobanteRef") ?? "").trim() || null;
  const eventoId = String(formData.get("eventoId") ?? "").trim() || null;
  const fechaStr = String(formData.get("fecha") ?? "").trim();

  if (!concepto || Number.isNaN(monto) || monto <= 0) return;

  const sesion = await obtenerSesion();

  await prisma.movimientoCaja.create({
    data: {
      tipo,
      categoria,
      concepto,
      monto,
      metodoPago,
      comprobanteRef,
      eventoId,
      registradoPorId: sesion?.usuarioId ?? null,
      fecha: fechaStr ? new Date(`${fechaStr}T12:00:00Z`) : new Date(),
    },
  });

  revalidatePath("/tesoreria/caja");
  revalidatePath("/tesoreria");
}