"use server";

import { prisma } from "@/lib/prisma";
import { RolGlobal } from "@/generated/prisma/client";
import { revalidatePath } from "next/cache";

export async function crearUsuarioEquipo(formData: FormData) {
  const nombreCompleto = String(formData.get("nombreCompleto") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const telefono = String(formData.get("telefono") ?? "").trim() || null;
  const rolGlobal = String(formData.get("rolGlobal") ?? "DIRIGENTE") as RolGlobal;
  const ramaId = String(formData.get("ramaId") ?? "").trim();
  const cargo = String(formData.get("cargo") ?? "Educador").trim();

  if (!nombreCompleto || !email) return;

  const anioCiclo = new Date().getFullYear();

  const usuario = await prisma.usuario.upsert({
    where: { email },
    update: {
      nombreCompleto,
      telefono,
      rolGlobal,
      activo: true,
    },
    create: {
      email,
      nombreCompleto,
      telefono,
      rolGlobal,
      activo: true,
    },
  });

  // Si es dirigente y se seleccionó una rama, lo asignamos al ciclo actual
  if (rolGlobal === "DIRIGENTE" && ramaId) {
    await prisma.asignacionDirigente.upsert({
      where: {
        usuarioId_ramaId_anioCiclo: {
          usuarioId: usuario.id,
          ramaId,
          anioCiclo,
        },
      },
      update: { cargo, activa: true },
      create: {
        usuarioId: usuario.id,
        ramaId,
        anioCiclo,
        cargo,
        activa: true,
      },
    });
  }

  revalidatePath("/usuarios");
}

export async function cambiarEstadoUsuario(usuarioId: string, activo: boolean) {
  await prisma.usuario.update({
    where: { id: usuarioId },
    data: { activo },
  });
  revalidatePath("/usuarios");
}

export async function quitarAsignacionRama(asignacionId: string) {
  await prisma.asignacionDirigente.delete({
    where: { id: asignacionId },
  });
  revalidatePath("/usuarios");
}