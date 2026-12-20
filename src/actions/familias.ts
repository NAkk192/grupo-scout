"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { z } from "zod";

const AltaFamiliaSchema = z.object({
  // Datos de Familia y Tutor
  apellidoFamilia: z.string().min(2, "Ingresá el apellido de la familia"),
  direccion: z.string().optional(),
  tutorNombre: z.string().min(3, "Ingresá el nombre completo del tutor"),
  tutorDni: z.string().min(6, "DNI del tutor inválido"),
  tutorParentesco: z.string().min(2, "Indicá el parentesco"),
  tutorTelefono: z.string().min(6, "Ingresá un teléfono de emergencia"),

  // Datos del Beneficiario
  beneficiarioNombre: z.string().min(2, "Ingresá el nombre del beneficiario"),
  beneficiarioApellido: z.string().min(2, "Ingresá el apellido del beneficiario"),
  beneficiarioDni: z.string().min(6, "DNI del beneficiario inválido"),
  fechaNacimiento: z.string().min(1, "Seleccioná la fecha de nacimiento"),
  ramaId: z.string().min(1, "Seleccioná una rama"),
  pequenoGrupoId: z.string().optional(),
  autorizaImagen: z.boolean().default(false),

  // Ficha Médica inicial
  grupoSanguineo: z.string().optional(),
  obraSocial: z.string().optional(),
  nroAfiliado: z.string().optional(),
  alergias: z.string().optional(),
  dietaEspecial: z.string().optional(),
  medicacionHabitual: z.string().optional(),
});

export type EstadoFormulario = {
  ok: boolean;
  mensaje: string;
};

export async function registrarFamiliaYBeneficiario(
  _prevState: EstadoFormulario,
  formData: FormData
): Promise<EstadoFormulario> {
  const rawData = {
    apellidoFamilia: String(formData.get("apellidoFamilia") ?? "").trim(),
    direccion: String(formData.get("direccion") ?? "").trim() || undefined,
    tutorNombre: String(formData.get("tutorNombre") ?? "").trim(),
    tutorDni: String(formData.get("tutorDni") ?? "").trim(),
    tutorParentesco: String(formData.get("tutorParentesco") ?? "Madre / Padre").trim(),
    tutorTelefono: String(formData.get("tutorTelefono") ?? "").trim(),

    beneficiarioNombre: String(formData.get("beneficiarioNombre") ?? "").trim(),
    beneficiarioApellido: String(formData.get("beneficiarioApellido") ?? "").trim(),
    beneficiarioDni: String(formData.get("beneficiarioDni") ?? "").trim(),
    fechaNacimiento: String(formData.get("fechaNacimiento") ?? ""),
    ramaId: String(formData.get("ramaId") ?? ""),
    pequenoGrupoId: String(formData.get("pequenoGrupoId") ?? "") || undefined,
    autorizaImagen: formData.get("autorizaImagen") === "on",

    grupoSanguineo: String(formData.get("grupoSanguineo") ?? "").trim() || undefined,
    obraSocial: String(formData.get("obraSocial") ?? "").trim() || undefined,
    nroAfiliado: String(formData.get("nroAfiliado") ?? "").trim() || undefined,
    alergias: String(formData.get("alergias") ?? "").trim() || undefined,
    dietaEspecial: String(formData.get("dietaEspecial") ?? "").trim() || undefined,
    medicacionHabitual: String(formData.get("medicacionHabitual") ?? "").trim() || undefined,
  };

  const validacion = AltaFamiliaSchema.safeParse(rawData);
  if (!validacion.success) {
    return {
      ok: false,
      mensaje: validacion.error.issues[0]?.message ?? "Revisá los campos obligatorios.",
    };
  }

  const datos = validacion.data;

  try {
    await prisma.$transaction(async (tx) => {
      // Buscar si el tutor ya existe (por ejemplo, si inscriben a un segundo hermano)
      const tutorExistente = await tx.tutor.findUnique({
        where: { dni: datos.tutorDni },
      });

      let familiaId: string;

      if (tutorExistente) {
        familiaId = tutorExistente.familiaId;
      } else {
        const nuevaFamilia = await tx.familia.create({
          data: {
            apellidoPrincipal: datos.apellidoFamilia,
            direccion: datos.direccion,
            tutores: {
              create: {
                nombreCompleto: datos.tutorNombre,
                dni: datos.tutorDni,
                parentesco: datos.tutorParentesco,
                telefonoPrincipal: datos.tutorTelefono,
                esContactoEmergencia: true,
                autorizadoRetiro: true,
              },
            },
          },
        });
        familiaId = nuevaFamilia.id;
      }

      // Crear el beneficiario junto con su ficha médica y autorización anual pendiente
      await tx.beneficiario.create({
        data: {
          familiaId,
          ramaId: datos.ramaId,
          pequenoGrupoId: datos.pequenoGrupoId || null,
          nombre: datos.beneficiarioNombre,
          apellido: datos.beneficiarioApellido,
          dni: datos.beneficiarioDni,
          fechaNacimiento: new Date(`${datos.fechaNacimiento}T12:00:00Z`),
          autorizaImagen: datos.autorizaImagen,
          fichaMedica: {
            create: {
              grupoSanguineo: datos.grupoSanguineo,
              obraSocial: datos.obraSocial,
              nroAfiliado: datos.nroAfiliado,
              alergias: datos.alergias,
              dietaEspecial: datos.dietaEspecial,
              medicacionHabitual: datos.medicacionHabitual,
            },
          },
          autorizaciones: {
            create: {
              tipo: "ANUAL_INGRESO",
              estado: "PENDIENTE",
            },
          },
        },
      });
    });

    revalidatePath("/");
    return {
      ok: true,
      mensaje: `Se registró a ${datos.beneficiarioNombre} ${datos.beneficiarioApellido} correctamente.`,
    };
  } catch (error) {
    if ((error as { code?: string })?.code === "P2002") {
      return {
        ok: false,
        mensaje: "Ya existe un beneficiario registrado con ese DNI.",
      };
    }
    console.error("Error al registrar familia/beneficiario:", error);
    return {
      ok: false,
      mensaje: "Ocurrió un error al guardar en la base de datos.",
    };
  }
}

export async function cambiarEstadoAutorizacion(autorizacionId: string, firmar: boolean) {
  await prisma.autorizacion.update({
    where: { id: autorizacionId },
    data: { estado: firmar ? "FIRMADA" : "PENDIENTE" },
  });
  revalidatePath("/");
}