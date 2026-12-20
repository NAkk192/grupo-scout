"use server";

import { prisma } from "@/lib/prisma";
import { TipoMovimientoTesoreria } from "@/generated/prisma/client";
import { revalidatePath } from "next/cache";

export async function registrarMovimientoFamiliar(formData: FormData) {
  const familiaId = String(formData.get("familiaId") ?? "").trim();
  const tipo = String(formData.get("tipo") ?? "PAGO_FAMILIA") as TipoMovimientoTesoreria;
  const concepto = String(formData.get("concepto") ?? "").trim();
  const montoRaw = Number(formData.get("monto") ?? 0);
  const metodoPago = String(formData.get("metodoPago") ?? "").trim() || null;

  if (!familiaId || !concepto || Number.isNaN(montoRaw) || montoRaw <= 0) {
    return;
  }

  await prisma.movimientoTesoreria.create({
    data: {
      familiaId,
      tipo,
      concepto,
      monto: montoRaw,
      metodoPago: tipo === "PAGO_FAMILIA" ? metodoPago : null,
    },
  });

  revalidatePath("/tesoreria");
}

export async function generarCuotaMensualMasiva(formData: FormData) {
  const concepto = String(formData.get("concepto") ?? "").trim();
  const montoPorBeneficiario = Number(formData.get("montoPorBeneficiario") ?? 0);
  const descuentoHermanoPct = Number(formData.get("descuentoHermanoPct") ?? 0);

  if (!concepto || Number.isNaN(montoPorBeneficiario) || montoPorBeneficiario <= 0) {
    return;
  }

  const familias = await prisma.familia.findMany({
    include: {
      beneficiarios: { where: { estado: "ACTIVO" } },
    },
  });

  const movimientosAInsertar = [];

  for (const fam of familias) {
    const cantHijos = fam.beneficiarios.length;
    if (cantHijos === 0) continue;

    // Primer hijo paga 100%, hermanos adicionales aplican el descuento configurado
    const montoSegundoEnAdelante =
      montoPorBeneficiario * (1 - Math.max(0, Math.min(100, descuentoHermanoPct)) / 100);
    let totalBruto = montoPorBeneficiario + (cantHijos - 1) * montoSegundoEnAdelante;

    // Aplicar beca familiar si existe
    if (fam.porcentajeBeca > 0) {
      totalBruto = totalBruto * (1 - fam.porcentajeBeca / 100);
    }

    const montoFinal = Math.round(totalBruto * 100) / 100;
    if (montoFinal <= 0) continue;

    movimientosAInsertar.push({
      familiaId: fam.id,
      tipo: TipoMovimientoTesoreria.CARGO_CUOTA,
      concepto: `${concepto} (${cantHijos} ${cantHijos === 1 ? "beneficiario" : "beneficiarios"})`,
      monto: montoFinal,
    });
  }

  if (movimientosAInsertar.length > 0) {
    await prisma.movimientoTesoreria.createMany({
      data: movimientosAInsertar,
    });
  }

  revalidatePath("/tesoreria");
}