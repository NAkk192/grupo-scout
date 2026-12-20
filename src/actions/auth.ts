"use server";

import { prisma } from "@/lib/prisma";
import { crearSesion, cerrarSesion } from "@/lib/session";
import { redirect } from "next/navigation";

export type EstadoLogin = {
  error?: string;
};

export async function iniciarSesionPorEmail(
  _prevState: EstadoLogin,
  formData: FormData
): Promise<EstadoLogin> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  if (!email) {
    return { error: "Ingresá tu correo electrónico." };
  }

  const usuario = await prisma.usuario.findUnique({
    where: { email },
    include: {
      tutor: true,
      asignacionesDirigente: { where: { activa: true } },
    },
  });

  if (!usuario || !usuario.activo) {
    return { error: "No encontramos un usuario activo con ese correo." };
  }

  await crearSesion({
    usuarioId: usuario.id,
    email: usuario.email,
    nombreCompleto: usuario.nombreCompleto,
    rolGlobal: usuario.rolGlobal,
    familiaId: usuario.tutor?.familiaId ?? null,
    ramasAsignadasIds: usuario.asignacionesDirigente.map((a) => a.ramaId),
  });

  if (usuario.rolGlobal === "FAMILIA") redirect("/familia");
  if (usuario.rolGlobal === "TESORERIA") redirect("/tesoreria");
  if (usuario.rolGlobal === "DIRIGENTE") redirect("/rama");
  redirect("/");
}

export async function iniciarSesionTutorPorDni(
  _prevState: EstadoLogin,
  formData: FormData
): Promise<EstadoLogin> {
  const dni = String(formData.get("dni") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();

  if (!dni || !email) {
    return { error: "Completá tu DNI y tu correo electrónico." };
  }

  const tutor = await prisma.tutor.findUnique({
    where: { dni },
    include: { usuario: true },
  });

  if (!tutor) {
    return {
      error: "No encontramos un tutor registrado con ese DNI. Consultá con Jefatura.",
    };
  }

  let usuarioId = tutor.usuarioId;

  // Si es la primera vez que entra la familia, creamos su cuenta FAMILIA y la vinculamos
  if (!usuarioId) {
    const nuevoUsuario = await prisma.usuario.upsert({
      where: { email },
      update: { rolGlobal: "FAMILIA", activo: true },
      create: {
        email,
        nombreCompleto: tutor.nombreCompleto,
        telefono: tutor.telefonoPrincipal,
        rolGlobal: "FAMILIA",
        activo: true,
      },
    });

    await prisma.tutor.update({
      where: { id: tutor.id },
      data: { usuarioId: nuevoUsuario.id },
    });

    usuarioId = nuevoUsuario.id;
  }

  await crearSesion({
    usuarioId,
    email,
    nombreCompleto: tutor.nombreCompleto,
    rolGlobal: "FAMILIA",
    familiaId: tutor.familiaId,
  });

  redirect("/familia");
}

export async function logoutAction() {
  await cerrarSesion();
  redirect("/login");
}