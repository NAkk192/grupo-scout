import { Suspense } from "react";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { NavbarStaff } from "@/components/NavbarStaff";
import {
  crearEventoRecaudacion,
  alternarEstadoEvento,
  registrarMovimientoCaja,
} from "@/actions/caja";

const ETIQUETA_TIPO_EVENTO: Record<string, string> = {
  BINGO: "Bingo",
  VENTA_COMIDA: "Venta de comida",
  RIFA: "Rifa / Bono",
  RECOLECCION: "Recolección",
  DONACION: "Donación",
  OTRO: "Otro",
};

function formatearPesos(valor: number) {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(valor);
}

async function ContenidoCaja() {
  const [eventos, movimientos] = await Promise.all([
    prisma.eventoRecaudacion.findMany({
      orderBy: [{ cerrado: "asc" }, { fecha: "desc" }],
      include: { movimientos: true },
    }),
    prisma.movimientoCaja.findMany({
      orderBy: { fecha: "desc" },
      take: 40,
      include: {
        evento: true,
        registradoPor: { select: { nombreCompleto: true } },
      },
    }),
  ]);

  const totalIngresos = movimientos
    .filter((m) => m.tipo === "INGRESO")
    .reduce((acc, m) => acc + Number(m.monto), 0);

  const totalEgresos = movimientos
    .filter((m) => m.tipo === "EGRESO")
    .reduce((acc, m) => acc + Number(m.monto), 0);

  const balanceNeto = totalIngresos - totalEgresos;
  const hoyISO = new Date().toISOString().split("T")[0];

  return (
    <div className="space-y-6">
      {/* Navegación interna de Tesorería */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Link
            href="/tesoreria"
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            ← Cuotas Familiares
          </Link>
          <span className="rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white">
            Caja y Recaudaciones
          </span>
        </div>
      </div>

      {/* Tarjetas de Balance */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-xs font-medium text-slate-500">
            Ingresos Registrados
          </p>
          <p className="text-2xl font-extrabold text-emerald-700 mt-1">
            {formatearPesos(totalIngresos)}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-xs font-medium text-slate-500">
            Egresos / Gastos
          </p>
          <p className="text-2xl font-extrabold text-rose-700 mt-1">
            {formatearPesos(totalEgresos)}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-xs font-medium text-slate-500">Balance Neto</p>
          <p
            className={`text-2xl font-extrabold mt-1 ${
              balanceNeto >= 0 ? "text-slate-900" : "text-rose-700"
            }`}
          >
            {formatearPesos(balanceNeto)}
          </p>
        </div>
      </div>

      {/* Formularios: Crear Evento + Registrar Movimiento */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          action={crearEventoRecaudacion}
          className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3"
        >
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Nueva Acción de Recaudación
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Bingos, ventas de empanadas, rifas, recolecciones o donaciones.
            </p>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Nombre de la Acción *
            </label>
            <input
              name="titulo"
              required
              placeholder="Ej: Venta de empanadas — Diciembre"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Tipo
              </label>
              <select
                name="tipo"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 bg-white"
              >
                <option value="VENTA_COMIDA">Venta de comida</option>
                <option value="BINGO">Bingo</option>
                <option value="RIFA">Rifa / Bono</option>
                <option value="RECOLECCION">Recolección</option>
                <option value="DONACION">Donación</option>
                <option value="OTRO">Otro</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Fecha
              </label>
              <input
                type="date"
                name="fecha"
                defaultValue={hoyISO}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Meta estimada ($) (opcional)
            </label>
            <input
              type="number"
              name="metaMonto"
              min="0"
              placeholder="Ej: 150000"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Notas / Destino del fondo
            </label>
            <input
              name="descripcion"
              placeholder="Ej: Para abaratar el campamento de verano"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 transition cursor-pointer"
          >
            + Crear Acción
          </button>
        </form>

        <form
          action={registrarMovimientoCaja}
          className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3"
        >
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Registrar Ingreso o Egreso
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Podés asociarlo a un evento para saber su ganancia neta real.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Tipo *
              </label>
              <select
                name="tipo"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 bg-white"
              >
                <option value="INGRESO">Ingreso (+)</option>
                <option value="EGRESO">Egreso / Gasto (-)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Monto ($) *
              </label>
              <input
                type="number"
                name="monto"
                required
                min="1"
                step="0.01"
                placeholder="Ej: 25000"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Fecha
              </label>
              <input
                type="date"
                name="fecha"
                defaultValue={hoyISO}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Concepto / Detalle *
              </label>
              <input
                name="concepto"
                required
                placeholder="Ej: Venta de 10 docenas / Compra de tapas"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Categoría
              </label>
              <input
                name="categoria"
                defaultValue="Recaudación"
                placeholder="Ej: Insumos, Donación, Mantenimiento"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Asociar a Acción
              </label>
              <select
                name="eventoId"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 bg-white"
              >
                <option value="">Caja General</option>
                {eventos.map((ev) => (
                  <option key={ev.id} value={ev.id}>
                    {ev.titulo}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Medio de pago
              </label>
              <select
                name="metodoPago"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 bg-white"
              >
                <option value="Efectivo">Efectivo</option>
                <option value="Transferencia">Transferencia</option>
                <option value="Mercado Pago">Mercado Pago</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Nro. Recibo / Ref.
              </label>
              <input
                name="comprobanteRef"
                placeholder="Opcional"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 transition cursor-pointer"
          >
            Guardar Movimiento en Caja
          </button>
        </form>
      </div>

      {/* Rendición por Evento */}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
          Rendición por Acción de Recaudación ({eventos.length})
        </h2>
        {eventos.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center text-xs text-slate-500">
            Todavía no hay acciones de recaudación creadas.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {eventos.map((ev) => {
              const ing = ev.movimientos
                .filter((m) => m.tipo === "INGRESO")
                .reduce((acc, m) => acc + Number(m.monto), 0);
              const egr = ev.movimientos
                .filter((m) => m.tipo === "EGRESO")
                .reduce((acc, m) => acc + Number(m.monto), 0);
              const neto = ing - egr;
              const meta = ev.metaMonto ? Number(ev.metaMonto) : null;
              const progreso = meta && meta > 0 ? Math.min(100, Math.round((neto / meta) * 100)) : null;

              return (
                <div
                  key={ev.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="inline-block rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-700">
                        {ETIQUETA_TIPO_EVENTO[ev.tipo] ?? ev.tipo}
                      </span>
                      <h3 className="font-bold text-slate-900 text-base mt-1">
                        {ev.titulo}
                      </h3>
                      <p className="text-xs text-slate-500">
                        {new Date(ev.fecha).toLocaleDateString("es-AR")}
                        {ev.descripcion ? ` · ${ev.descripcion}` : ""}
                      </p>
                    </div>
                    <form
                      action={async () => {
                        "use server";
                        await alternarEstadoEvento(ev.id, !ev.cerrado);
                      }}
                    >
                      <button
                        type="submit"
                        className={`rounded-lg px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                          ev.cerrado
                            ? "bg-slate-200 text-slate-700"
                            : "bg-emerald-100 text-emerald-800"
                        }`}
                      >
                        {ev.cerrado ? "Cerrado (Reabrir)" : "Abierto (Cerrar)"}
                      </button>
                    </form>
                  </div>

                  <div className="grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-3 text-xs">
                    <div>
                      <p className="text-slate-500">Ingresos</p>
                      <p className="font-bold text-emerald-700">
                        {formatearPesos(ing)}
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-500">Gastos</p>
                      <p className="font-bold text-rose-700">
                        {formatearPesos(egr)}
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-500">Ganancia Neta</p>
                      <p className="font-extrabold text-slate-900">
                        {formatearPesos(neto)}
                      </p>
                    </div>
                  </div>

                  {progreso !== null && meta !== null && (
                    <div className="space-y-1">
                      <div className="flex justify-between text-[11px] text-slate-500">
                        <span>Meta: {formatearPesos(meta)}</span>
                        <span>{progreso}%</span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full bg-emerald-600 rounded-full"
                          style={{ width: `${Math.max(0, progreso)}%` }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Historial Transparente de Movimientos */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
        <h2 className="text-base font-bold text-slate-900">
          Libro de Caja — Últimos Movimientos
        </h2>
        {movimientos.length === 0 ? (
          <p className="text-xs text-slate-500">
            Aún no hay movimientos registrados en caja.
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {movimientos.map((m) => (
              <div
                key={m.id}
                className="py-3 flex flex-wrap items-center justify-between gap-2 text-xs"
              >
                <div>
                  <p className="font-bold text-slate-900">{m.concepto}</p>
                  <p className="text-slate-500">
                    {new Date(m.fecha).toLocaleDateString("es-AR")} ·{" "}
                    {m.categoria}
                    {m.evento ? ` · Evento: ${m.evento.titulo}` : " · Caja General"}
                    {m.metodoPago ? ` · ${m.metodoPago}` : ""}
                    {m.comprobanteRef ? ` · Ref: ${m.comprobanteRef}` : ""}
                    {m.registradoPor
                      ? ` · Cargó: ${m.registradoPor.nombreCompleto}`
                      : ""}
                  </p>
                </div>
                <span
                  className={`font-extrabold ${
                    m.tipo === "INGRESO" ? "text-emerald-700" : "text-rose-700"
                  }`}
                >
                  {m.tipo === "INGRESO" ? "+ " : "- "}
                  {formatearPesos(Number(m.monto))}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default function CajaPage() {
  return (
    <main className="min-h-screen bg-slate-50">
      <NavbarStaff
        titulo="Tesorería — Caja y Recaudaciones"
        subtitulo="Control transparente de ingresos, egresos y eventos del grupo"
        activa="TESORERIA"
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-6">
        <Suspense
          fallback={
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
              Cargando caja y recaudaciones...
            </div>
          }
        >
          <ContenidoCaja />
        </Suspense>
      </div>
    </main>
  );
}