import { Suspense } from "react";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import {
  generarCuotaMensualMasiva,
  registrarMovimientoFamiliar,
} from "@/actions/tesoreria";
import { NavbarStaff } from "@/components/NavbarStaff";

function formatearPesos(valor: number) {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(valor);
}

async function ContenidoTesoreria() {
  const familias = await prisma.familia.findMany({
    orderBy: { apellidoPrincipal: "asc" },
    include: {
      tutores: { take: 1 },
      beneficiarios: {
        where: { estado: "ACTIVO" },
        include: { rama: true },
      },
      movimientos: {
        orderBy: { fecha: "desc" },
      },
    },
  });

  let totalRecaudado = 0;
  let totalPendienteCobro = 0;

  const resumenFamilias = familias.map((fam) => {
    let cargos = 0;
    let pagos = 0;

    for (const mov of fam.movimientos) {
      const monto = Number(mov.monto);
      if (mov.tipo === "CARGO_CUOTA") cargos += monto;
      if (mov.tipo === "PAGO_FAMILIA") pagos += monto;
    }

    const saldoDeudor = cargos - pagos;
    totalRecaudado += pagos;
    if (saldoDeudor > 0) totalPendienteCobro += saldoDeudor;

    return {
      ...fam,
      cargos,
      pagos,
      saldoDeudor,
    };
  });

  return (
    <div className="space-y-6">
      {/* Indicadores Generales */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-xs font-medium text-slate-500">Total Recaudado (Pagos)</p>
          <p className="text-2xl font-extrabold text-emerald-700 mt-1">
            {formatearPesos(totalRecaudado)}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-xs font-medium text-slate-500">Saldo Pendiente de Cobro</p>
          <p className="text-2xl font-extrabold text-amber-600 mt-1">
            {formatearPesos(totalPendienteCobro)}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-xs font-medium text-slate-500">Familias Activas</p>
          <p className="text-2xl font-extrabold text-slate-900 mt-1">{familias.length}</p>
        </div>
      </div>

      <div className="mb-4 flex items-center gap-2">
  <span className="rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white">
    Cuotas Familiares
  </span>
  <a
    href="/tesoreria/caja"
    className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
  >
    Caja y Recaudaciones →
  </a>
</div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Columna izquierda: Formularios de Carga */}
        <div className="lg:col-span-5 space-y-5">
          {/* Registrar Pago o Cargo Individual */}
          <form
            action={registrarMovimientoFamiliar}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3"
          >
            <h2 className="text-base font-bold text-slate-900">
              Registrar Pago o Cargo Individual
            </h2>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Familia *</label>
              <select
                name="familiaId"
                required
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 bg-white"
              >
                {familias.map((f) => (
                  <option key={f.id} value={f.id}>
                    Familia {f.apellidoPrincipal} ({f.beneficiarios.length} hijos)
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Movimiento</label>
                <select
                  name="tipo"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 bg-white"
                >
                  <option value="PAGO_FAMILIA">Pago recibido (+)</option>
                  <option value="CARGO_CUOTA">Cargo / Cuota (-)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Monto ($) *</label>
                <input
                  type="number"
                  name="monto"
                  min="1"
                  step="any"
                  required
                  placeholder="Ej: 15000"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Concepto *</label>
                <input
                  name="concepto"
                  required
                  placeholder="Ej: Cuota Diciembre"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Medio</label>
                <select
                  name="metodoPago"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 bg-white"
                >
                  <option value="Transferencia">Transferencia</option>
                  <option value="Efectivo">Efectivo</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 transition cursor-pointer"
            >
              Guardar Movimiento
            </button>
          </form>

          {/* Generación Masiva de Cuota Mensual */}
          <form
            action={generarCuotaMensualMasiva}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3"
          >
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Facturar Cuota Mensual a Todo el Grupo
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Calcula automáticamente el descuento por segundo hermano en adelante.
              </p>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Concepto *</label>
              <input
                name="concepto"
                required
                placeholder="Ej: Cuota Grupo Diciembre 2026"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Valor 1° Hijo ($) *
                </label>
                <input
                  type="number"
                  name="montoPorBeneficiario"
                  min="1"
                  required
                  placeholder="Ej: 10000"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Desc. Hermanos (%)
                </label>
                <input
                  type="number"
                  name="descuentoHermanoPct"
                  min="0"
                  max="100"
                  defaultValue="20"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 transition cursor-pointer"
            >
              Generar Cargo a Todas las Familias
            </button>
          </form>
        </div>

        {/* Columna derecha: Cuentas Corrientes por Familia */}
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
          <h2 className="text-lg font-bold text-slate-900">Estado de Cuenta por Familia</h2>

          {resumenFamilias.length === 0 ? (
            <p className="text-sm text-slate-500">No hay familias registradas aún.</p>
          ) : (
            <div className="space-y-3">
              {resumenFamilias.map((fam) => {
                const alDia = fam.saldoDeudor <= 0;
                return (
                  <div
                    key={fam.id}
                    className="rounded-xl border border-slate-200 p-4 space-y-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <h3 className="font-bold text-slate-900">
                          Familia {fam.apellidoPrincipal}
                        </h3>
                        <p className="text-xs text-slate-500">
                          {fam.beneficiarios.map((b) => `${b.nombre} (${b.rama.nombre})`).join(" · ")}
                        </p>
                      </div>

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-bold ${
                          alDia
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {alDia
                          ? fam.saldoDeudor < 0
                            ? `A favor: ${formatearPesos(Math.abs(fam.saldoDeudor))}`
                            : "✓ Al día"
                          : `Saldo pendiente: ${formatearPesos(fam.saldoDeudor)}`}
                      </span>
                    </div>

                    {fam.movimientos.length > 0 && (
                      <div className="border-t border-slate-100 pt-2 space-y-1">
                        {fam.movimientos.slice(0, 4).map((mov) => (
                          <div
                            key={mov.id}
                            className="flex items-center justify-between text-xs text-slate-600"
                          >
                            <span>
                              {new Date(mov.fecha).toLocaleDateString("es-AR")} — {mov.concepto}
                              {mov.metodoPago ? ` (${mov.metodoPago})` : ""}
                            </span>
                            <span
                              className={`font-semibold ${
                                mov.tipo === "PAGO_FAMILIA"
                                  ? "text-emerald-700"
                                  : "text-slate-800"
                              }`}
                            >
                              {mov.tipo === "PAGO_FAMILIA" ? "+ " : "- "}
                              {formatearPesos(Number(mov.monto))}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function TesoreriaPage() {
  return (
    <main className="min-h-screen bg-slate-50">
      <NavbarStaff
        titulo="Tesorería y Cuentas Familiares"
        subtitulo="Cuotas mensuales, becas y pagos por grupo familiar"
        activa="TESORERIA"
        />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-6">
        <Suspense
          fallback={
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
              Cargando cuentas corrientes...
            </div>
          }
        >
          <ContenidoTesoreria />
        </Suspense>
      </div>
    </main>
  );
}